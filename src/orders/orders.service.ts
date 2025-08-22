import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { User } from 'src/users/entities';
import { CreateOrderDto, GetOrdersDto } from './dto';
import { OrderRepository } from './repositories';
import { DriversService } from 'src/drivers/drivers.service';
import { WalletService } from 'src/wallets/wallet.service';
import { FileUploadService, UtilService } from 'src/common';
import { Order, OrderStatus, PaymentOption } from './entities';
import { Between, FindOptionsWhere, In, IsNull } from 'typeorm';
import { CommitmentStatus, TransactionCategory } from 'src/wallets/entities';
import { LocationService } from 'src/location/location.service';
import { ConfigService } from '@nestjs/config';
import { InsuranceStatus, VehicleStatus } from 'src/drivers/entities';
import { NotificationsService } from 'src/notifications/notifications.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly driversService: DriversService,
    private readonly walletService: WalletService,
    private readonly utilService: UtilService,
    private readonly fileUploadService: FileUploadService,
    private readonly locationService: LocationService,
    private readonly configService: ConfigService,
    private readonly notificationService: NotificationsService,
  ) {}

  async create(
    files: {
      images: Express.Multer.File[];
    },
    user: User,
    createOrderDto: CreateOrderDto,
  ) {
    const {
      pickup_lng,
      pickup_lat,
      pickup_address,
      dropoff_lng,
      dropoff_lat,
      dropoff_address,
      is_receiver,
      receiver_name,
      receiver_phone_number,
      receiver_email,
      load_type_id,
      load_sub_type_ids,
      truck_category_id,
      truck_type_id,
    } = createOrderDto;
    /**
     * Convert to kobo
     */
    const route = await this.locationService.computeRoute({
      origin_lat: pickup_lat,
      origin_lng: pickup_lng,
      destination_lat: dropoff_lat,
      destination_lng: dropoff_lng,
    });

    if (!route) throw new BadRequestException('Unable to compute route');

    const calculateAmount =
      this.configService.get('CHARGE_PER_KM') * (route.distanceMeters / 1000);

    const amount = this.utilService.convertToKobo(calculateAmount);

    /**
     * Valid Load type check
     */
    const loadType = await this.driversService.getLoadType(load_type_id);
    if (!loadType) throw new BadRequestException('Invalid load type id');

    /**
     * Valid  load sub type check
     */
    const uniqueLoadTypes = new Map();
    const loadSubTypes = await Promise.all(
      load_sub_type_ids.map(async (load_sub_type_id) => {
        if (uniqueLoadTypes.has(load_sub_type_id))
          throw new BadRequestException('duplicate load type');
        const loadSubType = await this.driversService.getLoadSubType(
          load_sub_type_id,
          loadType,
        );
        if (!loadSubType)
          throw new BadRequestException(
            `Invalid load subtype id: ${load_sub_type_id}`,
          );
        uniqueLoadTypes.set(load_sub_type_id, loadSubType);
        return loadSubType;
      }),
    );

    /**
     * Validate Truck Category
     */
    const truckCategory =
      await this.driversService.getTruckCategory(truck_category_id);
    if (!truckCategory)
      throw new BadRequestException('Invalid truck category id');

    /**
     * Validate Truck Type
     */

    const truckType = await this.driversService.getTruckType(
      truck_type_id,
      truckCategory,
    );
    if (!truckType) throw new BadRequestException('Invalid truck type id');

    /**
     * Check Balalnce
     */
    const wallet = await this.walletService.checkBalance(user, amount);
    if (!wallet)
      throw new InternalServerErrorException(
        'Oops something went wrong, Try again',
      );

    const images =
      files?.images?.length > 0 &&
      (await Promise.all(
        files.images?.map(async (image) => {
          return await this.fileUploadService.uploadToCloudinary(image);
        }),
      ));

    /**
     * Create Order
     */
    const newOrder = new Order({
      pick_up: {
        lng: pickup_lng,
        lat: pickup_lat,
        address: pickup_address,
      },
      drop_off: {
        lng: dropoff_lng,
        lat: dropoff_lat,
        address: dropoff_address,
      },
      receiver_name,
      receiver_phone_number,
      receiver_email,
      is_receiver: is_receiver === 'true' ? true : false,
      user,
      load_type: loadType,
      load_sub_types: loadSubTypes,
      truck_category: truckCategory,
      truck_type: truckType,
      payment_option: PaymentOption.wallet,
      amount,
      package_protection_fee: 0,
      route_details: {
        distanceMeters: route.distanceMeters,
        duration: route.duration,
        polyline: route.polyline,
      },
      package_worth: 0,
      ...(images && { images }),
    });

    console.log(newOrder);
    const order = await this.orderRepository.create(newOrder);

    /**
     * Create Commitment
     */
    await this.walletService.createCommitment(amount, wallet, order);
    this.notificationService
      .createNotification(user, {
        title: 'Order Created',
        body: 'Your order has been successfully created. Thank you for choosing our Safer Truck!',
      })
      .then()
      .catch((err) => err);

    return this.utilService.customResponse(
      'You have successfully created an order.',
    );
  }

  async cancleOrder(user: User, id: string) {
    const order = await this.orderRepository.findOne(
      {
        id,
        status: In([
          OrderStatus.pending,
          OrderStatus.accepted,
          OrderStatus.head_to_pickup,
        ]),
        user: {
          id: user.id,
        },
      },
      { driver: true },
    );
    if (!order)
      throw new BadRequestException('Order can not be cancled at this stage');

    /**
     * cancle commitment
     */
    const commitment = await this.walletService.getOrderCommitment(order);
    if (!commitment)
      throw new InternalServerErrorException('Oops something went wrong');
    const cancleCommitment = await this.walletService.updateCommitment(
      commitment.id,
      CommitmentStatus.canceled,
    );

    if (
      cancleCommitment &&
      cancleCommitment.status === CommitmentStatus.canceled
    ) {
      await this.orderRepository.findOneAndUpdateById(id, {
        status: OrderStatus.canceled,
      });

      if (order.driver) {
        this.notificationService
          .createNotification(order.driver, {
            title: 'Order Has Been Canceled',
            body: 'The order you were assigned has been canceled. Please check for new assignments.',
          })
          .then()
          .catch((err) => console.log({ err }));
      }
      return this.utilService.customResponse('Order has been cancled');
    }

    throw new InternalServerErrorException('Oops something went wrong');
  }

  async getUserOrders(user: User, getOrdersDto: GetOrdersDto) {
    const { status, ...pagination } = getOrdersDto;
    const filter: FindOptionsWhere<Order> = {
      user: {
        id: user.id,
      },
    };

    if (status) {
      filter.status = status;
    }

    console.log({ pagination });

    if (pagination.startDate) {
      filter.created_at = Between(pagination.startDate, pagination.endDate);
    }

    const orders = await this.orderRepository.paginatedFind(filter, pagination);

    return this.utilService.customResponse('orders', orders);
  }

  async getUserOrder(user: User, id: string) {
    const order = await this.orderRepository.findOne({
      user: {
        id: user.id,
      },
      id,
    });

    return this.utilService.customResponse('order', order);
  }

  async orderRequests(getOrdersDto: GetOrdersDto) {
    const { ...pagination } = getOrdersDto;
    const orders = await this.orderRepository.paginatedFind(
      { status: OrderStatus.pending },
      pagination,
    );

    return this.utilService.customResponse('orders', orders);
  }

  async driverOrders(user: User, getOrdersDto: GetOrdersDto) {
    const { ...pagination } = getOrdersDto;
    const orders = await this.orderRepository.paginatedFind(
      {
        driver: {
          id: user.id,
        },
      },
      pagination,
    );

    return this.utilService.customResponse('orders', orders);
  }

  async driverViewPendingOrder(id: string) {
    const order = await this.orderRepository.findOne({
      id,
      status: OrderStatus.pending,
    });

    if (!order)
      throw new BadRequestException('No pending order with the order id');

    return this.utilService.customResponse('order', order);
  }

  async acceptOrder(user: User, id: string) {
    /**
     ** Check for ongoing orders
     ** If Ongoing order cannot accept multiple order
     */

    const ongoingOrder = await this.orderRepository.find({
      status: In([
        OrderStatus.accepted,
        OrderStatus.head_to_pickup,
        OrderStatus.arrive_at_pickup,
        OrderStatus.ongoing_trip,
        OrderStatus.arrive_at_dropoff,
      ]),
      user: {
        id: user.id,
      },
    });

    console.log({ ongoingOrder });

    if (ongoingOrder.length > 0)
      throw new ForbiddenException('You have an ongoing order');

    /**
     * Check if user has vehicle and insurance
     */
    const vehicle = await this.driversService.getVehicleByDriver(
      user.drive_profile,
    );

    if (!vehicle)
      throw new ForbiddenException('Vehicle has not been registered');

    if (vehicle.status !== VehicleStatus.verified)
      throw new ForbiddenException('Vehicle information has not been verified');

    if (!vehicle.safer_insured) {
      const insurance =
        await this.driversService.getInsuranceByVehicle(vehicle);
      if (!insurance)
        throw new ForbiddenException(
          'Truck must be insured before order can be accepted',
        );
      if (insurance.status !== InsuranceStatus.verified)
        throw new ForbiddenException('Insurance details has not been verified');
    }

    const orderExist = await this.orderRepository.findOne(
      {
        id,
        status: OrderStatus.pending,
        driver: {
          id: IsNull(),
        },
      },
      { user: true },
    );

    if (!orderExist) throw new BadRequestException('Order not available');

    const acceptOrder = await this.orderRepository.findOneAndUpdateById(
      orderExist.id,
      {
        driver: user,
        status: OrderStatus.accepted,
      },
    );

    this.notificationService
      .createNotification(orderExist.user, {
        title: 'Order Accepted',
        body: 'Your order has been accepted',
      })
      .then()
      .catch((err) => console.log({ err }));

    return this.utilService.customResponse(
      'Order accepted successfully',
      acceptOrder,
    );
  }

  async headToPickup(user: User, id: string) {
    const filter = {
      id,
      driver: {
        id: user.id,
      },
      status: OrderStatus.accepted,
    };

    const res = await this.changeOrderStatus(
      filter,
      OrderStatus.head_to_pickup,
      'Heading to pickup',
    );

    this.notificationService
      .createNotification(res.data.user, {
        title: 'Driver Is On His Way to Pickup',
        body: 'Your driver is en route. Please be prepared for pickup.',
      })
      .then()
      .catch((err) => console.log({ err }));

    return res;
  }

  async arriveAtPickUp(user: User, id: string) {
    const filter = {
      id,
      driver: {
        id: user.id,
      },
      status: OrderStatus.head_to_pickup,
    };
    const res = await this.changeOrderStatus(
      filter,
      OrderStatus.arrive_at_pickup,
      'Arrive at Pick up',
    );

    this.notificationService
      .createNotification(res.data.user, {
        title: 'Driver Has Arrived at Pickup',
        body: 'Your driver has arrived. Please meet them at the pickup location.',
      })
      .then()
      .catch((err) => console.log({ err }));

    return res;
  }

  async startTrip(user: User, id: string) {
    const filter = {
      id,
      driver: {
        id: user.id,
      },
      status: OrderStatus.arrive_at_pickup,
    };

    const res = await this.changeOrderStatus(
      filter,
      OrderStatus.ongoing_trip,
      'Trip Started',
    );

    this.notificationService
      .createNotification(res.data.user, {
        title: 'Driver Has Started the Trip',
        body: 'Your driver is on their way to the destination',
      })
      .then()
      .catch((err) => console.log({ err }));

    return res;
  }

  async arriveAtDropOff(user: User, id: string) {
    const filter = {
      id,
      driver: {
        id: user.id,
      },
      status: OrderStatus.ongoing_trip,
    };

    const res = await this.changeOrderStatus(
      filter,
      OrderStatus.arrive_at_dropoff,
      'Arrived at Drop Off',
    );

    this.notificationService
      .createNotification(res.data.user, {
        title: 'Driver Has Arrived at Dropoff',
        body: 'Your driver has arrived at the destination. Please be ready to meet them.',
      })
      .then()
      .catch((err) => console.log({ err }));

    return res;
  }

  private async changeOrderStatus(
    filter: FindOptionsWhere<Order>,
    status: OrderStatus,
    message: string,
  ) {
    const order = await this.orderRepository.findOne(filter, { user: true });

    if (!order) throw new BadRequestException('Order not available');

    await this.orderRepository.findOneAndUpdateById(order.id, {
      status,
    });
    return this.utilService.customResponse(message, order);
  }

  async getOrder(filter: FindOptionsWhere<Order>) {
    const order = await this.orderRepository.findOne(filter, {
      user: true,
      driver: true,
    });
    return order;
  }

  async makeOrderPayment(user: User, id: string) {
    const order = await this.orderRepository.findOne(
      {
        user: {
          id: user.id,
        },
        status: OrderStatus.arrive_at_dropoff,
        id,
      },
      { driver: true },
    );

    if (!order) throw new BadRequestException('Order not available');

    /**
     * Get Commitment
     */
    const commitment = await this.walletService.getOrderCommitment(order);

    if (!commitment)
      throw new ForbiddenException('Contact admin error on order');

    /**
     * Debit user account
     * Credit driver account
     * Credit organization wallett for charges
     */
    const { debitTransaction, creditTransaction } =
      await this.walletService.walletToWalletTransfer({
        sender: user,
        receiver: order.driver,
        amount: order.amount,
        transaction_category: TransactionCategory.order,
        sender_description: `Payment for order ${order.id}`,
        receiver_description: `Received paymet for Order ${order.id}`,
        commitment_id: commitment.id,
      });

    if (debitTransaction && creditTransaction) {
      /**
       * release the commitment
       */
      await this.walletService.updateCommitment(
        commitment.id,
        CommitmentStatus.success,
      );

      await this.orderRepository.findOneAndUpdateById(order.id, {
        status: OrderStatus.complete,
      });

      this.notificationService
        .createNotification(order.driver, {
          title: `Payment Has Been Made for order ${order.id}`,
          body: 'The payment for your ride has been successfully processed.',
        })
        .then()
        .catch((err) => console.log({ err }));

      return this.utilService.customResponse('Order Payment completed');
    }

    throw new InternalServerErrorException('!Oops, something went wrong');
  }
}

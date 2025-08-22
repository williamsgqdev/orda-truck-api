import {
  BadRequestException,
  UseFilters,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import {
  DriversLocationDto,
  JoinOrderRoomDto,
  NearbyDriversDto,
  OrderDriverLocation,
} from './dto';
import {
  AtGuard,
  AuthenticatedSocket,
  RolesGuard,
  WsExceptionsFilter,
} from 'src/common';
import { Roles } from 'src/common/decorators';
import { Role } from 'src/users/entities';
import { OrdersService } from 'src/orders/orders.service';
import { Not } from 'typeorm';
import { OrderStatus } from 'src/orders/entities';
import { LocationService } from 'src/location/location.service';
import { IDriverLocation, ILocation } from './interfaces';

@UseGuards(RolesGuard)
@UseGuards(AtGuard)
@UseFilters(new WsExceptionsFilter())
@UsePipes(
  new ValidationPipe({
    whitelist: true,
  }),
)
@WebSocketGateway({ namespace: 'order' })
export class OrderGateway {
  private readonly driverRoom = 'drivers';

  constructor(
    private readonly orderService: OrdersService,
    private readonly locationService: LocationService,
  ) {}

  @WebSocketServer()
  server: Server;

  @Roles(Role.driver)
  @SubscribeMessage('driverLocationUpdate')
  async handleDriverLocationUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: DriversLocationDto,
  ) {
    client.join(this.driverRoom);
    client.data.lat = data.lat;
    client.data.lng = data.lng;
    client.data.driver_id = client.user.id;
  }

  @Roles(Role.user)
  @SubscribeMessage('requestNearbyDrivers')
  async handleRequestNearbyDrivers(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: NearbyDriversDto,
  ) {
    const nearbyDrivers: Array<{
      driver_id: string;
      lat: number;
      lng: number;
    }> = [];

    // Loop over each socket in the driver room
    const clients = await this.server.in(this.driverRoom).fetchSockets();
    for (const driverSocket of clients) {
      const authenticatedDriverSocket =
        driverSocket as unknown as AuthenticatedSocket;
      if (
        authenticatedDriverSocket.data.lat &&
        authenticatedDriverSocket.data.lng
      ) {
        const distance = this.locationService.calculateDistance(
          data.lat,
          data.lng,
          authenticatedDriverSocket.data.lat,
          authenticatedDriverSocket.data.lng,
        );

        if (distance <= data.radiusKm) {
          nearbyDrivers.push({
            driver_id: authenticatedDriverSocket.user.id,
            lat: authenticatedDriverSocket.data.lat,
            lng: authenticatedDriverSocket.data.lng,
          });
        }
      }
    }

    client.emit('nearbyDrivers', nearbyDrivers);
  }

  @SubscribeMessage('orderRoom')
  async handleJoinOrderRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: JoinOrderRoomDto,
  ) {
    const { order_id } = data;
    const order = await this.orderService.getOrder({
      id: order_id,
      status: Not(OrderStatus.pending),
    });
    if (!order) throw new BadRequestException('Order not found');
    if (
      client.user.id !== order.user.id &&
      client.user.id !== order.driver.id
    ) {
      const message =
        client.user.role === Role.driver
          ? 'Order is not assigned to this driver'
          : 'Order belongs to another user';
      throw new BadRequestException(message);
    }

    if (client.user.role === Role.driver) {
      const tempDataHolder =
        (client.data.locations as unknown as IDriverLocation[]) || [];
      const orderLocationExist = tempDataHolder.find((e) => e.id === order.id);
      if (!orderLocationExist) {
        tempDataHolder.push({
          id: order.id,
          pick_up: order.pick_up as unknown as ILocation,
          drop_off: order.drop_off as unknown as ILocation,
        });
      }
      client.data.locations = tempDataHolder;
    }
    console.dir(client.data.locations, 2);

    // If the check passes, join the room
    client.join(order_id);
    console.log('Joined Room');
  }

  @Roles(Role.driver)
  @SubscribeMessage('driverUpdateOrderLocation')
  async handleOrderDriverLocation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: OrderDriverLocation,
  ) {
    const { order_id, lat, lng, action } = data;

    if (!client.rooms.has(order_id))
      throw new BadRequestException('Driver not in order room');

    const tempLocationHolder = client.data
      .locations as unknown as IDriverLocation[];

    client.data.locations = await Promise.all(
      tempLocationHolder.map(async (location) => {
        if (location.id === order_id) {
          console.log('Found the Locatio data of order ');
          const destination = location[action];
          console.log(`Its a ${action} tracking`);
          if (location.lat && location.lng && location.route_details) {
            console.log('Not first tracking');

            const distanceThreshold = 5; // kilometers
            const movedAboveDistanceThreshold =
              this.locationService.calculateDistance(
                location.lat,
                location.lng,
                lat,
                lng,
              ) > distanceThreshold;
            if (movedAboveDistanceThreshold) {
              console.log('Driver moved above distance threshold, Requery map');
              /**
               * Requery google map
               */
              const { data: routeData } = await this.locationService.getRoute({
                origin_lat: lat,
                origin_lng: lng,
                destination_lat: destination.lat,
                destination_lng: destination.lng,
              });
              location.route_details = routeData;
              location.lat = lat;
              location.lng = lng;
            }
          } else {
            console.log('first tracking');
            const { data: routeData } = await this.locationService.getRoute({
              origin_lat: lat,
              origin_lng: lng,
              destination_lat: destination.lat,
              destination_lng: destination.lng,
            });
            location.route_details = routeData;
            location.lat = lat;
            location.lng = lng;
          }

          this.server.to(order_id).emit('orderdriverLocation', {
            drver_id: client.user.id,
            route_details: location.route_details,
          });
        }
        return location;
      }),
    );

    console.dir(client.data.locations, 2);
    return;
  }
}

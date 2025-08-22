import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CurrentUser, Roles } from 'src/common/decorators';
import {
  CustomMultipleFileSizeValidator,
  CustomMultipleFileTypeValidator,
} from 'src/common/validators';
import { CreateOrderDto, GetOrdersDto } from './dto';
import { Role, User } from 'src/users/entities';
import { OrdersService } from './orders.service';
import { GetByIdDto, VerifyUserGuard } from 'src/common';

@UseGuards(VerifyUserGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Roles(Role.user)
  @HttpCode(HttpStatus.OK)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'images',
        maxCount: 3,
      },
    ]),
  )
  create(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new CustomMultipleFileTypeValidator({
            allowedMimeTypes: ['image/jpeg', 'image/png'],
          }),
          new CustomMultipleFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
            maxSizeInWords: '4mb',
          }),
        ],
        fileIsRequired: false,
      }),
    )
    files: {
      images: Express.Multer.File[];
    },
    @CurrentUser() user: User,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(files, user, createOrderDto);
  }

  @Roles(Role.user)
  @Get('users')
  getUserOrders(
    @CurrentUser() user: User,
    @Query() getOrdersDto: GetOrdersDto,
  ) {
    return this.ordersService.getUserOrders(user, getOrdersDto);
  }

  @Roles(Role.user)
  @Get('users/:id')
  getUserOrder(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.getUserOrder(user, getByIdDto.id);
  }

  @Roles(Role.driver)
  @Get('drivers/requests')
  orderRequests(@Query() getOrdersDto: GetOrdersDto) {
    return this.ordersService.orderRequests(getOrdersDto);
  }

  @Roles(Role.driver)
  @Get('drivers/accepted')
  driverOrders(@CurrentUser() user: User, @Query() getOrdersDto: GetOrdersDto) {
    return this.ordersService.driverOrders(user, getOrdersDto);
  }

  @Roles(Role.driver)
  @Get('drivers/pending/:id')
  driverViewPendingOrder(@Param() getByIdDto: GetByIdDto) {
    return this.ordersService.driverViewPendingOrder(getByIdDto.id);
  }

  @Roles(Role.driver)
  @Patch('drivers/accept/:id')
  acceptOrder(@Param() getByIdDto: GetByIdDto, @CurrentUser() user: User) {
    return this.ordersService.acceptOrder(user, getByIdDto.id);
  }

  @Roles(Role.driver)
  @Patch('drivers/pickup/start/:id')
  headToPickup(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.headToPickup(user, getByIdDto.id);
  }

  @Roles(Role.driver)
  @Patch('drivers/pickup/end/:id')
  arriveAtPickup(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.arriveAtPickUp(user, getByIdDto.id);
  }

  @Roles(Role.driver)
  @Patch('drivers/trip/start/:id')
  startTrip(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.startTrip(user, getByIdDto.id);
  }

  @Roles(Role.driver)
  @Patch('drivers/trip/end/:id')
  arriveAtDropOff(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.arriveAtDropOff(user, getByIdDto.id);
  }

  @Roles(Role.user)
  @Patch('users/pay/:id')
  makeOrderPayment(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.makeOrderPayment(user, getByIdDto.id);
  }

  @Roles(Role.user)
  @Patch('users/cancle/:id')
  cancleOrder(@CurrentUser() user: User, @Param() getByIdDto: GetByIdDto) {
    return this.ordersService.cancleOrder(user, getByIdDto.id);
  }
}

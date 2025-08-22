import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/common';
import { Order } from './entities';
import { OrdersController } from './orders.controller';
import { DriversModule } from 'src/drivers/drivers.module';
import { OrdersService } from './orders.service';
import { OrderRepository } from './repositories';
import { WalletsModule } from 'src/wallets/wallets.module';
import { LocationModule } from 'src/location/location.module';
import { OrderGateway } from './order.gateway';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    DatabaseModule.forFeature([Order]),
    NotificationsModule,
    DriversModule,
    WalletsModule,
    LocationModule,
  ],
  providers: [OrdersService, OrderRepository, OrderGateway],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}

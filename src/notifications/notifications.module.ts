import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { DatabaseModule } from 'src/common';
import { Notification, NotificationToken } from './entities';
import {
  NotificationRepository,
  NotificationTokenRepository,
} from './repositories';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [DatabaseModule.forFeature([NotificationToken, Notification])],
  providers: [
    NotificationsService,
    NotificationRepository,
    NotificationTokenRepository,
  ],
  exports: [NotificationsService],
  controllers: [NotificationsController],
})
export class NotificationsModule {}

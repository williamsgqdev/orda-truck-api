import { Injectable } from '@nestjs/common';
import {
  NotificationRepository,
  NotificationTokenRepository,
} from './repositories';
import { User } from 'src/users/entities';
import { AddOrUpdateTokenDto, GetNotificationsDto, UpdateReadDto } from './dto';
import { Notification, NotificationToken } from './entities';
import { GetByIdDto, UtilService } from 'src/common';
import * as firebase from 'firebase-admin';
import { Between, FindOptionsWhere } from 'typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationTokenRepository: NotificationTokenRepository,
    private readonly notificationRepository: NotificationRepository,
    private readonly utilService: UtilService,
    private readonly configService: ConfigService,
  ) {
    firebase.initializeApp({
      credential: firebase.credential.cert({
        projectId: configService.get<string>('FIREBASE_PROJECT_ID'),
        privateKey: configService
          .get<string>('FIREBASE_PRIVATE_KEY')
          .replace(/\\n/g, '\n'),
        clientEmail: configService.get<string>('FIREBASE_CLIENT_EMAIL'),
      }),
    });
  }
  async addOrUpdateToken(user: User, addOrUpdateTokenDto: AddOrUpdateTokenDto) {
    const { token } = addOrUpdateTokenDto;
    const hasToken = await this.notificationTokenRepository.findOne({
      user: {
        id: user.id,
      },
    });
    if (hasToken) {
      await this.notificationTokenRepository.findOneAndUpdateById(hasToken.id, {
        token,
      });
    } else {
      const newToken = new NotificationToken({
        user,
        token,
      });

      await this.notificationTokenRepository.create(newToken);
    }

    return this.utilService.customResponse('Notification Token updated');
  }

  private async sendPushNotification(user: User, notification: Notification) {
    const notification_token = await this.notificationTokenRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (!notification_token) return;

    await firebase
      .messaging()
      .send({
        notification: {
          title: notification.title,
          body: notification.body,
        },
        token: notification_token.token,
      })
      .then((d) => console.log({ d }))
      .catch((err) => {
        console.log({ err });
      });
  }

  async createNotification(
    user: User,
    { body, title }: { body: string; title: string },
  ) {
    const newNotification = new Notification({ body, title, user });
    const notification =
      await this.notificationRepository.create(newNotification);

    if (user.allow_push_notification) {
      await this.sendPushNotification(user, notification);
    }
  }

  async updateNotificationReadStatus(user: User, updateReadDto: UpdateReadDto) {
    const { notification_ids } = updateReadDto;

    await this.notificationRepository.updateByIds(notification_ids);
    return this.utilService.customResponse('Notifications marked as read');
  }

  async getNotifications(user: User, getNotificationsDto: GetNotificationsDto) {
    const { read, ...pagination } = getNotificationsDto;
    const filter: FindOptionsWhere<Notification> = {
      user: {
        id: user.id,
      },
    };

    if (read) {
      filter.is_read = read === 'true' ? true : false;
    }
    if (pagination.startDate) {
      filter.created_at = Between(pagination.startDate, pagination.endDate);
    }

    const notifications = await this.notificationRepository.paginatedFind(
      filter,
      pagination,
    );

    return this.utilService.customResponse('notifications', notifications);
  }

  async getNotification(user: User, getByIdDto: GetByIdDto) {
    const { id } = getByIdDto;
    const notification = await this.notificationRepository.findOne({
      user: {
        id: user.id,
      },
      id,
    });

    return this.utilService.customResponse('Notification', notification);
  }
}

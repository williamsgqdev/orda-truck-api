import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from 'src/common/decorators';
import { AddOrUpdateTokenDto, GetNotificationsDto, UpdateReadDto } from './dto';
import { User } from 'src/users/entities';
import { GetByIdDto } from 'src/common';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationService: NotificationsService) {}

  @Post('add-token')
  addOrUpdateToken(
    @CurrentUser() user: User,
    @Body() addOrUpdateTokenDto: AddOrUpdateTokenDto,
  ) {
    return this.notificationService.addOrUpdateToken(user, addOrUpdateTokenDto);
  }

  @Patch('mark-read')
  updateNotificationReadStatus(
    @CurrentUser() user: User,
    @Body() updateReadDto: UpdateReadDto,
  ) {
    return this.notificationService.updateNotificationReadStatus(
      user,
      updateReadDto,
    );
  }

  @Get()
  async getNotifications(
    @CurrentUser() user: User,
    @Query() getNotificationsDto: GetNotificationsDto,
  ) {
    return this.notificationService.getNotifications(user, getNotificationsDto);
  }

  @Get(':id')
  async getNotification(
    @CurrentUser() user: User,
    @Param() getByIdDto: GetByIdDto,
  ) {
    return this.notificationService.getNotification(user, getByIdDto);
  }
}

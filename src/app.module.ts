import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import {
  DatabaseModule,
  EmailModule,
  FileUploadModule,
  UtilModule,
} from './common';
import { AuthModule } from './auth/auth.module';
import { DriversModule } from './drivers/drivers.module';
import { UsersModule } from './users/users.module';
import { WalletsModule } from './wallets/wallets.module';
import { APP_GUARD } from '@nestjs/core';
import { AtGuard, RolesGuard } from './common/guards';
import { CommandModule } from 'nestjs-command';
import { VerificationEngineModule } from './verification-engine/verification-engine.module';
import { OrdersModule } from './orders/orders.module';
import { LocationModule } from './location/location.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USER: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_NAME: Joi.string().required(),
        DB_SYNCHRONIZE: Joi.boolean().required(),
        SMTP_HOST: Joi.string().required(),
        SMTP_PORT: Joi.number().required(),
        SMTP_USERNAME: Joi.string().required(),
        SMTP_PASSWORD: Joi.string().required(),
        SMTP_ADDRESS_NAME: Joi.string().required(),
        SMTP_ADDRESS: Joi.string().required(),
        AT_SECRET: Joi.string().required(),
        RT_SECRET: Joi.string().required(),
        DRIVER_GOOGLE_AUTH_CLIENT_ID: Joi.string().required(),
        DRIVER_GOOGLE_AUTH_SECRET_ID: Joi.string().required(),
        USER_GOOGLE_AUTH_CLIENT_ID: Joi.string().required(),
        USER_GOOGLE_AUTH_SECRET_ID: Joi.string().required(),
        APP_BASE_URL: Joi.string().required(),
        CLOUDINARY_CLOUD_NAME: Joi.string().required(),
        CLOUDINARY_API_KEY: Joi.string().required(),
        CLOUDINARY_API_SECRET: Joi.string().required(),
        SEAMFIX_USER_ID: Joi.string().required(),
        SEAMFIX_DRIVER_LICENSE_API_KEY: Joi.string().required(),
        SEAMFIX_VOTERS_CARD_API_KEY: Joi.string().required(),
        SEAMFIX_NIN_API_KEY: Joi.string().required(),
        SEAMFIX_BANK_ACCOUNT_API_KEY: Joi.string().required(),
        DB_SSL_CERT: Joi.string().required(),
        NODE_ENV: Joi.string().required(),
        CHARGE_PER_KM: Joi.number().required(),
        FIREBASE_PROJECT_ID: Joi.string().required(),
        FIREBASE_PRIVATE_KEY: Joi.string().required(),
        FIREBASE_CLIENT_EMAIL: Joi.string().required(),
      }),
    }),
    DatabaseModule,
    AuthModule,
    DriversModule,
    EmailModule,
    UtilModule,
    UsersModule,
    WalletsModule,
    CommandModule,
    FileUploadModule,
    VerificationEngineModule,
    OrdersModule,
    LocationModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}

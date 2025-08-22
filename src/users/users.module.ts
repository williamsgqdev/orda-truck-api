import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { BankAccountRepository, UserRepository } from './repositories';
import { DatabaseModule } from 'src/common';
import { User, BankAccount } from './entities';
import { UsersController } from './users.controller';
import { VerificationEngineModule } from 'src/verification-engine/verification-engine.module';
import { WalletsModule } from 'src/wallets/wallets.module';

@Module({
  imports: [
    DatabaseModule.forFeature([User, BankAccount]),
    VerificationEngineModule,
    WalletsModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, UserRepository, BankAccountRepository],
  exports: [UsersService],
})
export class UsersModule {}

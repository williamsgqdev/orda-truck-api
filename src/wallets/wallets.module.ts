import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/common';
import { Commitment, Transaction, Wallet } from './entities';
import {
  CommitmentRepository,
  TransactionRepository,
  WalletRepository,
} from './repositories';
import { WalletService } from './wallet.service';
import { WalletController } from './wallet.controller';

@Module({
  imports: [DatabaseModule.forFeature([Wallet, Transaction, Commitment])],
  controllers: [WalletController],
  providers: [
    WalletRepository,
    TransactionRepository,
    CommitmentRepository,
    WalletService,
  ],
  exports: [WalletService],
})
export class WalletsModule {}

import { Controller, Get, Query } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CurrentUser } from 'src/common/decorators';
import { User } from 'src/users/entities';
import { GetTransactionsDto } from './dtos';

@Controller('wallets')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('/transactions')
  getTransactions(
    @CurrentUser() user: User,
    @Query() getTransactionsDto: GetTransactionsDto,
  ) {
    return this.walletService.getTransactions(user, getTransactionsDto);
  }
}

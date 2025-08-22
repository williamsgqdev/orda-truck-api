import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CommitmentRepository,
  TransactionRepository,
  WalletRepository,
} from './repositories';
import { User } from 'src/users/entities';
import {
  Commitment,
  CommitmentStatus,
  Transaction,
  TransactionCategory,
  TransactionType,
  Wallet,
} from './entities';
import { UtilService } from 'src/common';
import { Order } from 'src/orders/entities';
import { IWalletToWallet } from './interfaces';
import { Between, FindOptionsWhere, MoreThanOrEqual } from 'typeorm';
import { GetTransactionsDto } from './dtos/get-transactions.dto';

@Injectable()
export class WalletService {
  constructor(
    private readonly walletRepository: WalletRepository,
    private readonly transactionRepository: TransactionRepository,
    private readonly commitmentRepository: CommitmentRepository,
    private readonly utilService: UtilService,
  ) {}

  async checkBalance(user: User, amount: number) {
    const wallet = await this.walletRepository.findOne({
      user: {
        id: user.id,
      },
      balance: MoreThanOrEqual(amount),
    });

    if (!wallet)
      throw new BadRequestException(
        'Insufficinet Funds, kindly top up your wallet',
      );

    const transactionCheck = await this.transactionCheck(wallet);

    if (wallet.balance !== transactionCheck) {
      console.log('Transaction MisMatch');
      throw new InternalServerErrorException('Transaction MisMatch');
    }

    const actualBalance = await this.commitmentCheck(wallet);
    if (amount > actualBalance)
      throw new BadRequestException(
        'Insufficinet Funds due to pending orders, kindly top up your wallet',
      );

    return wallet;
  }

  private async commitmentCheck(wallet: Wallet) {
    const pendingcommitmentSum = await this.commitmentRepository.senderSum(
      wallet,
      CommitmentStatus.pending,
    );

    return wallet.balance - pendingcommitmentSum;
  }

  private async transactionCheck(wallet: Wallet) {
    const { creditSum, debitSum } =
      await this.transactionRepository.creditAndDebitSum(wallet);
    return creditSum - debitSum;
  }

  async fundWallet(user: User, amount: number) {
    const transaction = await this.walletRepository.processWalletTransaction(
      user,
      amount,
      TransactionType.credit,
      TransactionCategory.funding,
      'Funding Account from Endpoint',
    );
    return transaction;
  }

  async getWallet(user: User) {
    return await this.walletRepository.findOne({
      user: {
        id: user.id,
      },
    });
  }

  async createCommitment(amount: number, sender: Wallet, order: Order) {
    const newCommitment = new Commitment({
      amount,
      sender,
      order,
    });

    const commitment = await this.commitmentRepository.create(newCommitment);

    return commitment;
  }

  async getOrderCommitment(order: Order) {
    const commitment = await this.commitmentRepository.findOne({
      order: {
        id: order.id,
      },
    });
    return commitment;
  }

  async debitOrCreditWallet(
    user: User,
    amount: number,
    transaction_type: TransactionType,
    transaction_category: TransactionCategory,
    description: string,
    commitment_id: string = null,
    ext_ref: string = null,
  ) {
    return this.walletRepository.processWalletTransaction(
      user,
      amount,
      transaction_type,
      transaction_category,
      description,
      commitment_id,
      ext_ref,
    );
  }

  async walletToWalletTransfer(payload: IWalletToWallet) {
    const {
      sender,
      amount,
      transaction_category,
      sender_description,
      commitment_id,
      receiver,
      receiver_description,
    } = payload;
    const { debitTransaction, creditTransaction } =
      await this.walletRepository.walletTowalletTransfer(
        sender,
        receiver,
        amount,
        transaction_category,
        sender_description,
        receiver_description,
        commitment_id,
      );

    console.dir({
      debitTransaction,
      creditTransaction,
    });

    return { debitTransaction, creditTransaction };
  }

  async updateCommitment(id: string, status: CommitmentStatus) {
    return await this.commitmentRepository.findOneAndUpdateById(id, { status });
  }

  async getTransactions(user: User, getTransactionsDto: GetTransactionsDto) {
    const { status, type, category, ...pagination } = getTransactionsDto;
    const wallet = await this.walletRepository.findOne({
      user: {
        id: user.id,
      },
    });
    if (!wallet)
      throw new InternalServerErrorException('Oops something went wrong');
    const filter: FindOptionsWhere<Transaction> = {
      wallet: {
        id: wallet.id,
      },
    };

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (category) filter.category = category;

    if (pagination.startDate) {
      filter.created_at = Between(pagination.startDate, pagination.endDate);
    }

    const transactions = await this.transactionRepository.paginatedFind(
      filter,
      pagination,
    );

    return this.utilService.customResponse('transactions', transactions);
  }
}

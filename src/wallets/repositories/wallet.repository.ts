import { AbstractRepository, UtilService } from 'src/common';
import {
  Commitment,
  CommitmentStatus,
  Transaction,
  TransactionCategory,
  TransactionStatus,
  TransactionType,
  Wallet,
} from '../entities';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  FindOptionsWhere,
  MoreThanOrEqual,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from 'src/users/entities';

@Injectable()
export class WalletRepository extends AbstractRepository<Wallet> {
  protected logger: Logger = new Logger(WalletRepository.name);

  constructor(
    @InjectRepository(Wallet) repository: Repository<Wallet>,
    entityManager: EntityManager,
    private dataSource: DataSource,
    private readonly utilService: UtilService,
  ) {
    super(repository, entityManager);
  }

  async processWalletTransaction(
    user: User,
    amount: number,
    transaction_type: TransactionType,
    transaction_category: TransactionCategory,
    description: string,
    commitment_id: string = null,
    ext_ref: string = null,
  ) {
    //* Validate amount
    if (amount <= 0) throw new BadRequestException('Invalid amount');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      /**
       * Get Wallet
       */
      const wallet = await this.getWallet(
        queryRunner,
        user,
        transaction_type,
        amount,
      );

      //* Perform checks if the transaction is a debit
      if (transaction_type === TransactionType.debit) {
        await this.debitCheck(queryRunner, wallet, amount, commitment_id);
      }

      /**
       * Create transaction and wallet update
       */
      const transaction = await this.walletTransaction(
        queryRunner,
        wallet,
        amount,
        transaction_type,
        transaction_category,
        description,
        ext_ref,
      );

      await queryRunner.commitTransaction();
      return transaction;
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('!OOps, something went wrong');
    } finally {
      await queryRunner.release();
    }
  }

  private async debitCheck(
    queryRunner: QueryRunner,
    wallet: Wallet,
    amount: number,
    commitment_id?: string,
  ) {
    //* Verify the balance consistency between credits and debits
    const creditSum = await queryRunner.manager.sum(Transaction, 'amount', {
      type: TransactionType.credit,
    });
    const debitSum = await queryRunner.manager.sum(Transaction, 'amount', {
      type: TransactionType.debit,
    });

    const diffInCreditAndDebit = creditSum - debitSum;
    if (wallet.balance !== diffInCreditAndDebit)
      return { success: false, error: 'Transaction Mismatch' };

    //* Check if funds are tied up in pending commitments
    const commitmentFilter: FindOptionsWhere<Commitment> = {
      sender: {
        id: wallet.id,
      },
      status: CommitmentStatus.pending,
    };

    /**
     * * Ignore the commitment connected to the transaction
     */
    if (commitment_id) {
      commitmentFilter.id = Not(commitment_id);
    }

    const commitmentSum = await queryRunner.manager.sum(
      Commitment,
      'amount',
      commitmentFilter,
    );

    const mainBalance = wallet.balance - commitmentSum;

    if (amount > mainBalance)
      return {
        success: false,
        error:
          'Insufficient funds due to pending orders. Please top up your wallet.',
      };
  }

  private async getWallet(
    queryRunner: QueryRunner,
    user: User,
    transaction_type: TransactionType,
    amount: number,
  ) {
    /**
     ** Fetch user's wallet with a pessimistic lock to prevent race conditions
     ** Check if wallet balance is sufficient for debit transactions
     */
    const wallet = await queryRunner.manager.findOne(Wallet, {
      where: {
        user: {
          id: user.id,
        },
        ...(transaction_type === TransactionType.debit
          ? { balance: MoreThanOrEqual(amount) }
          : {}),
      },
      lock: { mode: 'pessimistic_write' },
    });

    if (!wallet) {
      throw new BadRequestException(
        transaction_type === TransactionType.debit
          ? 'Insufficient funds'
          : 'Wallet not found',
      );
    }
    return wallet;
  }

  private async walletTransaction(
    queryRunner: QueryRunner,
    wallet: Wallet,
    amount: number,
    transaction_type: TransactionType,
    transaction_category: TransactionCategory,
    description: string,
    ext_ref?: string,
  ) {
    /**
     ** Calculate post-transaction balance
     ** Credit transactions increase the balance; debit transactions decrease it
     */
    const post_balance =
      transaction_type === TransactionType.credit
        ? wallet.balance + amount
        : wallet.balance - amount;

    //* Create a new transaction record
    const transaction = await queryRunner.manager.save(Transaction, {
      amount,
      pre_balance: wallet.balance,
      post_balance,
      wallet,
      ext_ref,
      ref: this.utilService.generateUniqueRef(),
      description,
      type: transaction_type,
      status: TransactionStatus.success,
      category: transaction_category,
    });

    //* Update wallet balance using optimized increment/decrement based on transaction type
    if (transaction_type === TransactionType.credit) {
      await queryRunner.manager.increment(
        Wallet,
        { id: wallet.id },
        'balance',
        amount,
      );
    } else if (transaction_type === TransactionType.debit) {
      await queryRunner.manager.decrement(
        Wallet,
        { id: wallet.id },
        'balance',
        amount,
      );
    }

    return transaction;
  }

  async walletTowalletTransfer(
    sender: User,
    receiver: User,
    amount: number,
    transaction_category: TransactionCategory,
    sender_description: string,
    receiver_description: string,
    commitment_id?: string,
  ) {
    if (amount <= 0) throw new BadRequestException('Invalid amount');
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const senderWallet = await this.getWallet(
        queryRunner,
        sender,
        TransactionType.debit,
        amount,
      );

      const receiverWallet = await this.getWallet(
        queryRunner,
        receiver,
        TransactionType.credit,
        amount,
      );

      /**
       * sender wallet Debit Check
       */
      await this.debitCheck(queryRunner, senderWallet, amount, commitment_id);

      const debitTransaction = await this.walletTransaction(
        queryRunner,
        senderWallet,
        amount,
        TransactionType.debit,
        transaction_category,
        sender_description,
      );

      const creditTransaction = await this.walletTransaction(
        queryRunner,
        receiverWallet,
        amount,
        TransactionType.credit,
        transaction_category,
        receiver_description,
      );

      await queryRunner.commitTransaction();
      return { debitTransaction, creditTransaction };
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('!OOps, something went wrong');
    } finally {
      await queryRunner.release();
    }
  }
}

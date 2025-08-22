import { AbstractRepository } from 'src/common';
import { Transaction, TransactionType, Wallet } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class TransactionRepository extends AbstractRepository<Transaction> {
  protected logger: Logger = new Logger(TransactionRepository.name);

  constructor(
    @InjectRepository(Transaction) repository: Repository<Transaction>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }

  async creditAndDebitSum(wallet: Wallet) {
    const creditSum = await this.repository.sum('amount', {
      wallet: {
        id: wallet.id,
      },
      type: TransactionType.credit,
    });

    const debitSum = await this.repository.sum('amount', {
      wallet: {
        id: wallet.id,
      },
      type: TransactionType.debit,
    });

    return { creditSum, debitSum };
  }
}

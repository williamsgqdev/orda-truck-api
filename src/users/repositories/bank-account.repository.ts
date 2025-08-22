import { AbstractRepository } from 'src/common';
import { BankAccount } from '../entities';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

export class BankAccountRepository extends AbstractRepository<BankAccount> {
  protected logger: Logger = new Logger(BankAccountRepository.name);

  constructor(
    @InjectRepository(BankAccount) repository: Repository<BankAccount>,
    entitiManager: EntityManager,
  ) {
    super(repository, entitiManager);
  }
}

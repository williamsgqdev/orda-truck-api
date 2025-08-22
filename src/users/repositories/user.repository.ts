import { AbstractRepository } from 'src/common';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Wallet } from 'src/wallets/entities';

export class UserRepository extends AbstractRepository<User> {
  protected logger: Logger = new Logger(UserRepository.name);

  constructor(
    @InjectRepository(User) repository: Repository<User>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }

  async createAccount(partialUser: Partial<User>): Promise<User> {
    return await this.entityManager.transaction(
      async (transactionEntityManager) => {
        const wallet = await this.entityManager.save(
          Wallet,
          new Wallet({ balance: 0 }),
        );

        const user = await transactionEntityManager.save(User, {
          ...partialUser,
          wallet,
        });

        return user;
      },
    );
  }
}

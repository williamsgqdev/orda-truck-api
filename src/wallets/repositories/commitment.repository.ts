import { AbstractRepository } from 'src/common';
import { Commitment, CommitmentStatus, Wallet } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class CommitmentRepository extends AbstractRepository<Commitment> {
  protected logger: Logger = new Logger(CommitmentRepository.name);
  constructor(
    @InjectRepository(Commitment) repository: Repository<Commitment>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }

  async senderSum(wallet: Wallet, status: CommitmentStatus) {
    const sum = await this.repository.sum('amount', {
      sender: {
        id: wallet.id,
      },
      status,
    });

    return sum;
  }
}

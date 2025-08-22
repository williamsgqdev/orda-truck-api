import { AbstractRepository } from 'src/common';
import { Insurance } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class InsuranceRepository extends AbstractRepository<Insurance> {
  protected logger: Logger = new Logger(InsuranceRepository.name);
  constructor(
    @InjectRepository(Insurance) repository: Repository<Insurance>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

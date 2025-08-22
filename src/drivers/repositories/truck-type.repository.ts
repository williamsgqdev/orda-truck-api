import { AbstractRepository } from 'src/common';
import { TruckType } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class TruckTypeRepository extends AbstractRepository<TruckType> {
  protected logger: Logger = new Logger(TruckTypeRepository.name);

  constructor(
    @InjectRepository(TruckType)
    repository: Repository<TruckType>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

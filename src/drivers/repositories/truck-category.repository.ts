import { AbstractRepository } from 'src/common';
import { TruckCategory } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class TruckCategoryRepository extends AbstractRepository<TruckCategory> {
  protected logger: Logger = new Logger(TruckCategory.name);

  constructor(
    @InjectRepository(TruckCategory)
    repository: Repository<TruckCategory>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

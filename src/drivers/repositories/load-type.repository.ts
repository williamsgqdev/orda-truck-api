import { AbstractRepository } from 'src/common';
import { LoadType } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class LoadTypeRepository extends AbstractRepository<LoadType> {
  protected logger: Logger = new Logger(LoadTypeRepository.name);
  constructor(
    @InjectRepository(LoadType) repository: Repository<LoadType>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

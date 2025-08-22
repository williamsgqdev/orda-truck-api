import { Logger } from '@nestjs/common';
import { AbstractRepository } from 'src/common';
import { LoadSubType } from '../entities';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

export class LoadSubTypeRepository extends AbstractRepository<LoadSubType> {
  protected logger: Logger = new Logger(LoadSubTypeRepository.name);
  constructor(
    @InjectRepository(LoadSubType) repository: Repository<LoadSubType>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

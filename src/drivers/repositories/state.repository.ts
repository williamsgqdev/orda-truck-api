import { AbstractRepository } from 'src/common';
import { State } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class StateRepository extends AbstractRepository<State> {
  protected logger: Logger = new Logger(StateRepository.name);

  constructor(
    @InjectRepository(State)
    repository: Repository<State>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

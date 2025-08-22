import { AbstractRepository } from 'src/common';
import { NotificationToken } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class NotificationTokenRepository extends AbstractRepository<NotificationToken> {
  protected logger: Logger = new Logger(NotificationTokenRepository.name);
  constructor(
    @InjectRepository(NotificationToken)
    repository: Repository<NotificationToken>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

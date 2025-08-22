import { Injectable, Logger } from '@nestjs/common';
import { AbstractRepository } from 'src/common';
import { Notification } from '../entities';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';

@Injectable()
export class NotificationRepository extends AbstractRepository<Notification> {
  protected logger: Logger;
  constructor(
    @InjectRepository(Notification) repository: Repository<Notification>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }

  async updateByIds(ids: string[]) {
    const notifications = await this.repository.update(
      { id: In(ids) },
      { is_read: true },
    );

    return notifications;
  }
}

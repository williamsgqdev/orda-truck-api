import { AbstractRepository } from 'src/common';
import { Order } from '../entities';
import { Injectable, Logger } from '@nestjs/common';
import { EntityManager, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class OrderRepository extends AbstractRepository<Order> {
  protected logger: Logger = new Logger(OrderRepository.name);

  constructor(
    @InjectRepository(Order) repository: Repository<Order>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

import { Logger } from '@nestjs/common';
import {
  EntityManager,
  FindOptionsRelations,
  FindOptionsWhere,
  Repository,
} from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { AbstractEntity } from './abstract.entity';
import { PageDto, PaginationOptionDto } from '../dto';

export abstract class AbstractRepository<T extends AbstractEntity<T>> {
  protected abstract readonly logger: Logger;

  constructor(
    protected readonly repository: Repository<T>,
    protected readonly entityManager: EntityManager,
  ) {}

  async create(entity: T): Promise<T> {
    return this.entityManager.save(entity);
  }

  async findOne(
    where: FindOptionsWhere<T>,
    relations?: FindOptionsRelations<T>,
  ): Promise<T> {
    const entity = await this.repository.findOne({ where, relations });

    if (!entity) {
      this.logger.warn('Document not found with where', where);
    }

    return entity;
  }

  async findOneAndUpdateById(
    id: string,
    partialEntity: QueryDeepPartialEntity<T>,
  ) {
    const where = { id } as FindOptionsWhere<T>;
    const updateResult = await this.repository.update(where, partialEntity);

    if (!updateResult.affected) {
      this.logger.warn('Entity not found with where', id);
    }

    const entity = await this.findOne(where);
    return entity;
  }

  async find(where: FindOptionsWhere<T>) {
    return this.repository.find({
      where,
    });
  }

  async findOneAndDelete(where: FindOptionsWhere<T>) {
    await this.repository.delete(where);
  }

  async paginatedFind(
    conditions: FindOptionsWhere<T>,
    paginationDocDto: PaginationOptionDto,
    relations = [],
  ) {
    const { page, limit } = paginationDocDto;
    const skip = (page - 1) * limit;

    const documents = await this.repository.find({
      where: conditions,
      skip,
      relations,
      take: limit,
      order: {
        created_at: 'DESC' as any,
      },
    });

    const count = await this.repository.count({
      where: conditions,
    });

    const pageObj = new PageDto(
      documents,
      {
        page,
        limit,
      },
      count,
    );

    return pageObj;
  }
}

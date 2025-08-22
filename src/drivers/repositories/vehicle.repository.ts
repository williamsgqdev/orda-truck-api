import { AbstractRepository } from 'src/common';
import { Vehicle } from '../entities';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

export class VehicleRepository extends AbstractRepository<Vehicle> {
  protected logger: Logger = new Logger(VehicleRepository.name);

  constructor(
    @InjectRepository(Vehicle) repository: Repository<Vehicle>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

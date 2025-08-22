import { AbstractRepository } from 'src/common';
import { DriverProfile } from '../entities/driver-profile.entity';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

export class DriverProfileRepository extends AbstractRepository<DriverProfile> {
  protected logger: Logger = new Logger(DriverProfileRepository.name);

  constructor(
    @InjectRepository(DriverProfile)
    repository: Repository<DriverProfile>,
    entityManager: EntityManager,
  ) {
    super(repository, entityManager);
  }
}

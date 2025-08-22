import { Module } from '@nestjs/common';
import {
  DriverProfileRepository,
  InsuranceRepository,
  LoadSubTypeRepository,
  LoadTypeRepository,
  TruckCategoryRepository,
  TruckTypeRepository,
  VehicleRepository,
} from './repositories';
import { DriversService } from './drivers.service';
import { DatabaseModule } from 'src/common';
import { DriversController } from './drivers.controller';
import { UsersModule } from 'src/users/users.module';
import { StateRepository } from './repositories';
import {
  DriverProfile,
  Insurance,
  LoadType,
  LoadSubType,
  State,
  TruckCategory,
  TruckType,
  Vehicle,
} from './entities';
import { StateSeedCommand } from './commands';
import { VerificationEngineModule } from 'src/verification-engine/verification-engine.module';

@Module({
  imports: [
    DatabaseModule.forFeature([
      DriverProfile,
      State,
      TruckCategory,
      TruckType,
      LoadType,
      LoadSubType,
      Vehicle,
      Insurance,
    ]),
    UsersModule,
    VerificationEngineModule,
  ],
  providers: [
    DriverProfileRepository,
    StateRepository,
    TruckCategoryRepository,
    TruckTypeRepository,
    VehicleRepository,
    LoadTypeRepository,
    DriversService,
    StateSeedCommand,
    InsuranceRepository,
    LoadSubTypeRepository,
  ],
  exports: [DriversService],
  controllers: [DriversController],
})
export class DriversModule {}

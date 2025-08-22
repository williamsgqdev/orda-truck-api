import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  CustomMultipleFileSizeValidator,
  CustomMultipleFileTypeValidator,
} from 'src/common/validators';
import {
  CreateInsuranceDto,
  UploadDriverDetailsDto,
  UploadVehicleDetailsDto,
} from './dto';
import { DriversService } from './drivers.service';
import { CurrentUser, Roles } from 'src/common/decorators';
import { Role, User } from 'src/users/entities';
import { GetByIdDto } from 'src/common';
import { EditDriverProfileDto } from './dto/edit-driver-profile.dto';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get('states')
  getStates() {
    return this.driversService.getStates();
  }
  /**
   * Driver Details
   */

  @HttpCode(HttpStatus.OK)
  @Roles(Role.driver)
  @Post('profile')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'driver_license_image',
        maxCount: 1,
      },
      {
        name: 'id_image',
        maxCount: 1,
      },
    ]),
  )
  uploadDriverDetails(
    @CurrentUser() user: User,
    @Body() uploadDriverDetailsDto: UploadDriverDetailsDto,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new CustomMultipleFileTypeValidator({
            allowedMimeTypes: ['image/jpeg', 'image/png'],
          }),
          new CustomMultipleFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
            maxSizeInWords: '2mb',
          }),
        ],
      }),
    )
    files: {
      driver_license_image?: Express.Multer.File[];
      id_image?: Express.Multer.File[];
    },
  ) {
    return this.driversService.uploadDriverDetails(
      user,
      uploadDriverDetailsDto,
      files,
    );
  }

  @Get('trucks/categories')
  getTruckCategories() {
    return this.driversService.getTruckCategories();
  }

  @Get('trucks/types/:id')
  getTruckTypes(@Param() getByIdDto: GetByIdDto) {
    return this.driversService.getTruckTypes(getByIdDto);
  }

  @Get('load-types')
  getLoadTypes() {
    return this.driversService.getLoadTypes();
  }

  @Get('load-sub-types/:id')
  getLoadSubTypes(@Param() getByIdDto: GetByIdDto) {
    return this.driversService.getLoadSubTypes(getByIdDto.id);
  }

  /**
   * Vehicle Details
   */

  @HttpCode(HttpStatus.OK)
  @Roles(Role.driver)
  @Post('vehicles')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'truck_license_doc',
        maxCount: 1,
      },
      {
        name: 'road_worthinness_certificate',
        maxCount: 1,
      },
      {
        name: 'truck_permit',
        maxCount: 1,
      },
    ]),
  )
  uploadVehicleDetails(
    @CurrentUser() user: User,
    @Body() uploadVehicleDetailsDto: UploadVehicleDetailsDto,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new CustomMultipleFileTypeValidator({
            allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
          }),
          new CustomMultipleFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
            maxSizeInWords: '2mb',
          }),
        ],
      }),
    )
    files: {
      truck_license_doc?: Express.Multer.File[];
      road_worthinness_certificate?: Express.Multer.File[];
      truck_permit?: Express.Multer.File[];
    },
  ) {
    return this.driversService.uploadVehicleDetails(
      user,
      uploadVehicleDetailsDto,
      files,
    );
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.driver)
  @Post('insurance')
  uploadInsuranceDetails(
    @CurrentUser() user: User,
    @Body() createInsuranceDto: CreateInsuranceDto,
  ) {
    return this.driversService.uploadInsuranceDetails(user, createInsuranceDto);
  }

  @HttpCode(HttpStatus.OK)
  @Roles(Role.driver)
  @Patch('accept-contract')
  acceptContract(@CurrentUser() user: User) {
    return this.driversService.acceptContract(user);
  }

  @Roles(Role.driver)
  @Patch('profile')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'driver_license_image',
        maxCount: 1,
      },
      {
        name: 'profile_photo',
        maxCount: 1,
      },
    ]),
  )
  editProfile(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new CustomMultipleFileTypeValidator({
            allowedMimeTypes: ['image/jpeg', 'image/png'],
          }),
          new CustomMultipleFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
            maxSizeInWords: '2mb',
          }),
        ],
        fileIsRequired: false,
      }),
    )
    files: {
      driver_license_image?: Express.Multer.File[];
      profile_photo?: Express.Multer.File[];
    },
    @Body() editDriverProfileDto: EditDriverProfileDto,
    @CurrentUser() user: User,
  ) {
    return this.driversService.editProfile(files, editDriverProfileDto, user);
  }
}

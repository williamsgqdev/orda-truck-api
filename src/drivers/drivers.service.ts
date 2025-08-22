import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  DriverProfileRepository,
  InsuranceRepository,
  LoadSubTypeRepository,
  LoadTypeRepository,
  StateRepository,
  TruckCategoryRepository,
  TruckTypeRepository,
  VehicleRepository,
} from './repositories';
import { UsersService } from 'src/users/users.service';
import { FileUploadService, GetByIdDto, UtilService } from 'src/common';
import {
  DriverProfile,
  DriverStatus,
  Insurance,
  InsuranceStatus,
  LoadType,
  TruckCategory,
  Vehicle,
  VehicleStatus,
} from './entities';
import {
  CreateInsuranceDto,
  UploadDriverDetailsDto,
  UploadVehicleDetailsDto,
} from './dto';
import { IdVerificationStatus, User } from 'src/users/entities';
import { VerificationEngineService } from 'src/verification-engine/verification-engine.service';
import { IDriverLicenseResponse } from 'src/verification-engine/interfaces';
import { EditDriverProfileDto } from './dto/edit-driver-profile.dto';
import { Not } from 'typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DriversService {
  constructor(
    private readonly driverProfileRepository: DriverProfileRepository,
    private readonly stateRepository: StateRepository,
    private readonly usersService: UsersService,
    private readonly utilService: UtilService,
    private readonly fileUploadService: FileUploadService,
    private readonly truckCategoryRepository: TruckCategoryRepository,
    private readonly truckTypeRepository: TruckTypeRepository,
    private readonly loadTypeRepository: LoadTypeRepository,
    private readonly vehicleRepository: VehicleRepository,
    private readonly verificationEngineService: VerificationEngineService,
    private readonly insuranceRepository: InsuranceRepository,
    private readonly loadSubtypeRepository: LoadSubTypeRepository,
    private readonly configService: ConfigService,
  ) {}

  async getStates() {
    const states = await this.stateRepository.find({});
    return this.utilService.customResponse('States', states);
  }

  private async verifyDriverDetails(
    user: User,
    uploadDriverDetailsDto: UploadDriverDetailsDto,
    files: {
      driver_license_image?: Express.Multer.File[];
      id_image?: Express.Multer.File[];
    },
    driversProfile: DriverProfile | null = null,
  ) {
    const { driver_license_image, id_image } = files || {};
    const {
      first_name,
      last_name,
      state_id,
      years_of_exp,
      drivers_license_no,
      id_no,
      id_type,
      dob,
    } = uploadDriverDetailsDto;

    // ** Check for duplicate drivers_license_no **
    const duplicateDriverLicenseNo = await this.driverProfileRepository.findOne(
      {
        drivers_license_no,
        user: driversProfile ? { id: Not(user.id) } : undefined, // Handle edit case
      },
    );

    if (duplicateDriverLicenseNo) {
      throw new ForbiddenException(
        'Driver license number has been used by another customer',
      );
    }

    // ** Check for duplicate id_no (excluding current user when editing) **
    await this.usersService.checkDuplicateID(user, id_no);

    /**
     ** Confirm if state exist
     */
    const state = await this.stateRepository.findOne({ id: state_id });
    if (!state) throw new BadRequestException('Invalid state selected');

    // ** Check if driver_license_image and id_image are present **
    if (!Array.isArray(driver_license_image) || !driver_license_image[0]) {
      throw new BadRequestException('Driver license image is required');
    }
    if (!Array.isArray(id_image) || !id_image[0]) {
      throw new BadRequestException('ID document image is required');
    }

    // ** Verify driver license via external service **
    // const verifyDriverLicense =
    //   await this.verificationEngineService.verifyDriverLicense({
    //     dob,
    //     drivers_license_no,
    //   });
    // this.driverLicenseCheck(verifyDriverLicense, first_name, last_name, dob);

    // ** Verify ID via external service **
    const verifyId = await this.verificationEngineService.verifyId(
      id_type,
      id_no,
    );
    this.verificationEngineService.idDetailsCheck(
      verifyId,
      first_name,
      last_name,
      dob,
    );

    console.log({ verifyId: verifyId.response });

    const [driverLicenseDoc, idDoc] = await Promise.all([
      this.fileUploadService.uploadToCloudinary(driver_license_image[0]),
      this.fileUploadService.uploadToCloudinary(id_image[0]),
    ]);

    if (driversProfile) {
      await Promise.all([
        this.fileUploadService.deleteFromCloudinary(
          driversProfile.drivers_license_doc,
        ),
        this.fileUploadService.deleteFromCloudinary(user.id_doc),
      ]);
    }

    /**
     ** Create  a new driver profile or update current profile
     */
    if (driversProfile) {
      await this.driverProfileRepository.findOneAndUpdateById(
        driversProfile.id,

        {
          years_of_exp,
          drivers_license_no,
          state,
          drivers_license_doc: driverLicenseDoc,
          status: DriverStatus.pending,
        },
      );
    } else {
      const newDriverProfile = new DriverProfile({
        years_of_exp,
        drivers_license_no,
        state,
        drivers_license_doc: driverLicenseDoc,
        user,
      });
      await this.driverProfileRepository.create(newDriverProfile);
    }

    /**
     ** Update user details
     */
    const updateUser: Partial<User> = {
      first_name,
      last_name,
      id_no,
      id_type,
      id_doc: idDoc,
      dob: dob,
      id_verification_status: IdVerificationStatus.pending,
    };

    await this.usersService.update(user.id, updateUser);

    return this.utilService.customResponse(
      'Your profile has been submitted successfully for review. We will notify you of the outcome as soon as possible.',
    );
  }

  async uploadDriverDetails(
    user: User,
    uploadDriverDetailsDto: UploadDriverDetailsDto,
    files: {
      driver_license_image?: Express.Multer.File[];
      id_image?: Express.Multer.File[];
    },
  ) {
    const driverProfileExist = await this.driverProfileRepository.findOne({
      user: {
        id: user.id,
      },
    });

    /**
     ** If driver details exist this endpoint can not be used . Use the update endpoint
     ** This endpoint is for newly registered drivers creating a driver profile
     */

    if (driverProfileExist) {
      switch (driverProfileExist.status) {
        case DriverStatus.pending:
          throw new ForbiddenException('Your profile is still under review.');
        case DriverStatus.verified:
          throw new ForbiddenException('Your profile has been approved.');
        case DriverStatus.rejected:
          return await this.verifyDriverDetails(
            user,
            uploadDriverDetailsDto,
            files,
            driverProfileExist,
          );
        default:
          throw new BadRequestException(
            'An unexpected error occurred. Please contact customer service.',
          );
      }
    }

    return await this.verifyDriverDetails(user, uploadDriverDetailsDto, files);
  }

  private driverLicenseCheck(
    verifyDriverLicense: IDriverLicenseResponse,
    first_name: string,
    last_name: string,
    dob: string,
  ) {
    /**
     * * Catch expired date and fullname
     *
     */
    if (!verifyDriverLicense.response)
      throw new BadRequestException(
        'Verification of driver license failed: No response received',
      );

    const apiFirstName = verifyDriverLicense.response.first_name
      ?.toLowerCase()
      .trim();
    const apiLastName = verifyDriverLicense.response.last_name
      ?.toLowerCase()
      .trim();
    const apiDob = verifyDriverLicense.response.dob;
    const apiDobDate = new Date(apiDob);
    const dobDate = new Date(dob);

    if (apiFirstName !== first_name.toLowerCase().trim())
      throw new BadRequestException(
        'Verification of driver license failed: First name mismatch',
      );

    if (apiLastName !== last_name.toLowerCase().trim())
      throw new BadRequestException(
        'Verification of driver license failed: Last name mismatch',
      );
    if (apiDobDate.getTime() !== dobDate.getTime())
      throw new BadRequestException(
        'Verification of driver license failed: date of birth mismatch',
      );

    const expiredDate = new Date(verifyDriverLicense.response.expiredDate);
    const currentDate = new Date();
    if (
      this.configService.get('NODE_ENV') === 'production' &&
      expiredDate < currentDate
    )
      throw new BadRequestException('Driver license expired');
  }

  async getTruckCategories() {
    const truckCategories = await this.truckCategoryRepository.find({});
    return this.utilService.customResponse('Truck categories', truckCategories);
  }

  async getTruckTypes(getByIdDto: GetByIdDto) {
    const truckTypes = await this.truckTypeRepository.find({
      category: {
        id: getByIdDto.id,
      },
    });

    return this.utilService.customResponse(
      'Truck types based on category',
      truckTypes,
    );
  }

  async getLoadTypes() {
    const loadTypes = await this.loadTypeRepository.find({});
    return this.utilService.customResponse('Load types', loadTypes);
  }

  private async verifyVehicleDetails(
    driverProfile: DriverProfile,
    uploadVehicleDetailsDto: UploadVehicleDetailsDto,
    files: {
      truck_license_doc?: Express.Multer.File[];
      road_worthinness_certificate?: Express.Multer.File[];
      truck_permit?: Express.Multer.File[];
    },
    vehicleDetailsExist: Vehicle | null = null,
  ) {
    const { truck_license_doc, road_worthinness_certificate, truck_permit } =
      files;
    const {
      truck_category_id,
      truck_type_id,
      color,
      make,
      model,
      plate_no,
      chasis_no,
      load_type_id,
      truck_license_no,
    } = uploadVehicleDetailsDto;

    /**
     ** Check for existence of relationship properties:
     ** Truck category
     ** Truck Type
     ** Load Type
     */

    const truckCategory = await this.truckCategoryRepository.findOne({
      id: truck_category_id,
    });
    if (!truckCategory) throw new BadRequestException('Invalid truck category');

    const truckType = await this.truckTypeRepository.findOne({
      id: truck_type_id,
      category: {
        id: truckCategory.id,
      },
    });
    if (!truckType) throw new BadRequestException('Invalid truck type');

    const loadType = await this.loadTypeRepository.findOne({
      id: load_type_id,
    });
    if (!loadType) throw new BadRequestException('Invalid load type');

    /**
     * * Check for duplicate of unique properties:
     * * plate_no
     *  * chasis_no
     *  * truck_license_no
     */
    const duplicatePlateNo = await this.vehicleRepository.findOne({
      plate_no,
      id: vehicleDetailsExist ? Not(vehicleDetailsExist.id) : undefined,
    });
    if (duplicatePlateNo)
      throw new ForbiddenException(
        'Plate number has been used by another customer',
      );

    const duplicateChasisNo = await this.vehicleRepository.findOne({
      chasis_no,
      id: vehicleDetailsExist ? Not(vehicleDetailsExist.id) : undefined,
    });
    if (duplicateChasisNo)
      throw new ForbiddenException(
        'Chasis number has been used by another customer',
      );

    const duplicateTruckLicenseNo = await this.vehicleRepository.findOne({
      truck_license_no,
      id: vehicleDetailsExist ? Not(vehicleDetailsExist.id) : undefined,
    });
    if (duplicateTruckLicenseNo)
      throw new ForbiddenException(
        'Truck License number has been used by another customer',
      );
    /**
     ** Check if images exist:
     ** truck_license_doc
     ** road_worthinness_certificate
     ** truck_permit
     */

    if (!Array.isArray(truck_license_doc) || !truck_license_doc[0])
      throw new BadRequestException('Truck license document is required');

    if (
      !Array.isArray(road_worthinness_certificate) ||
      !road_worthinness_certificate[0]
    )
      throw new BadRequestException('Road worthiness document is required');

    if (!Array.isArray(truck_permit) || !truck_permit[0])
      throw new BadRequestException('Truck permit document is required');

    /**
     * Upload neccessary files
     */
    const [truckLicenseDoc, roadWorthinnessCertificate, truckPermit] =
      await Promise.all([
        this.fileUploadService.uploadToCloudinary(truck_license_doc[0]),
        this.fileUploadService.uploadToCloudinary(
          road_worthinness_certificate[0],
        ),
        this.fileUploadService.uploadToCloudinary(truck_permit[0]),
      ]);

    if (vehicleDetailsExist) {
      await Promise.all([
        this.fileUploadService.deleteFromCloudinary(
          vehicleDetailsExist.truck_license_doc,
        ),
        this.fileUploadService.deleteFromCloudinary(
          vehicleDetailsExist.road_worthinness_certificate,
        ),
        this.fileUploadService.deleteFromCloudinary(
          vehicleDetailsExist.truck_permit,
        ),
      ]);
    }

    /**
     * Create a new Vehicle
     */

    let vehicle: Vehicle;
    if (vehicleDetailsExist) {
      vehicle = await this.vehicleRepository.findOneAndUpdateById(
        vehicleDetailsExist.id,
        {
          truck_category: truckCategory,
          truck_type: truckType,
          color,
          make,
          model,
          plate_no,
          chasis_no,
          load_type: loadType,
          truck_license_no,
          truck_license_doc: truckLicenseDoc,
          road_worthinness_certificate: roadWorthinnessCertificate,
          truck_permit: truckPermit,
          status: VehicleStatus.pending,
        },
      );
    } else {
      const newVehicle = new Vehicle({
        driver_profile: driverProfile,
        truck_category: truckCategory,
        truck_type: truckType,
        color,
        make,
        model,
        plate_no,
        chasis_no,
        load_type: loadType,
        truck_license_no,
        truck_license_doc: truckLicenseDoc,
        road_worthinness_certificate: roadWorthinnessCertificate,
        truck_permit: truckPermit,
      });

      vehicle = await this.vehicleRepository.create(newVehicle);
    }

    return this.utilService.customResponse(
      'Your vehicle details has been submitted successfully for review. We will notify you of the outcome as soon as possible',
      vehicle,
    );
  }

  async uploadVehicleDetails(
    user: User,
    uploadVehicleDetailsDto: UploadVehicleDetailsDto,
    files: {
      truck_license_doc?: Express.Multer.File[];
      road_worthinness_certificate?: Express.Multer.File[];
      truck_permit?: Express.Multer.File[];
    },
  ) {
    const driverProfile = await this.driverProfileRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (!driverProfile)
      throw new ForbiddenException(
        'upload driver details before proceeding with vehicle details',
      );
    const duplicateVehicle = await this.vehicleRepository.findOne({
      driver_profile: {
        id: driverProfile.id,
      },
    });

    /**
     ** If vehicle details exist this endpoint can not be used . Use the update endpoint
     ** This endpoint is for newly registered drivers uploading their profile
     */
    if (duplicateVehicle) {
      switch (duplicateVehicle.status) {
        case VehicleStatus.pending:
          throw new ForbiddenException(
            'Your vehicle details is still under review.',
          );
        case VehicleStatus.verified:
          throw new ForbiddenException(
            'Your vehicle details has been approved.',
          );
        case VehicleStatus.rejected:
          return await this.verifyVehicleDetails(
            driverProfile,
            uploadVehicleDetailsDto,
            files,
            duplicateVehicle,
          );
        default:
          throw new BadRequestException(
            'An unexpected error occurred. Please contact customer service.',
          );
      }
    }

    return await this.verifyVehicleDetails(
      driverProfile,
      uploadVehicleDetailsDto,
      files,
    );
  }

  private async updateInsuranceDetails(
    createInsuranceDto: CreateInsuranceDto,
    vehicle: Vehicle,
    insuranceExist: Insurance | null = null,
  ) {
    const { policy_number, use_safer_insurance, provider_name, package_name } =
      createInsuranceDto;

    if (policy_number) {
      const policyNumberExist = await this.insuranceRepository.findOne({
        policy_number,
        id: insuranceExist ? Not(insuranceExist.id) : undefined,
      });

      if (policyNumberExist)
        throw new ForbiddenException(
          'Policy number has been used by another customer',
        );
    }

    if (use_safer_insurance) {
      await this.vehicleRepository.findOneAndUpdateById(vehicle.id, {
        safer_insured: true,
      });

      return this.utilService.customResponse(
        'Your request to use safer insurance is under review',
      );
    }

    await this.vehicleRepository.findOneAndUpdateById(vehicle.id, {
      safer_insured: false,
    });

    if (insuranceExist) {
      await this.insuranceRepository.findOneAndUpdateById(insuranceExist.id, {
        policy_number,
        package_name,
        provider_name,
        status: InsuranceStatus.pending,
      });
    } else {
      const newInsurance = new Insurance({
        policy_number,
        package_name,
        provider_name,
        vehicle,
      });

      await this.insuranceRepository.create(newInsurance);
    }

    return this.utilService.customResponse('Insurance details under review');
  }

  async uploadInsuranceDetails(
    user: User,
    createInsuranceDto: CreateInsuranceDto,
  ) {
    const driverProfile = await this.driverProfileRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (!driverProfile)
      throw new ForbiddenException('driver profile not found');

    const vehicle = await this.vehicleRepository.findOne({
      driver_profile: {
        id: driverProfile.id,
      },
    });

    if (!vehicle)
      throw new ForbiddenException('vehicle to be insured was not found');

    if (vehicle.safer_insured)
      throw new ForbiddenException(
        'Vehicle already insured using safer insurance',
      );

    const insurance = await this.insuranceRepository.findOne({
      vehicle: {
        id: vehicle.id,
      },
    });

    if (insurance) {
      switch (insurance.status) {
        case InsuranceStatus.pending:
          throw new ForbiddenException(
            'Your insurance details is still under review.',
          );
        case InsuranceStatus.verified:
          throw new ForbiddenException(
            'Your insurance details has been approved.',
          );
        case InsuranceStatus.rejected:
          return await this.updateInsuranceDetails(
            createInsuranceDto,
            vehicle,
            insurance,
          );
        default:
          throw new BadRequestException(
            'An unexpected error occurred. Please contact customer service.',
          );
      }
    }

    return await this.updateInsuranceDetails(createInsuranceDto, vehicle);
  }

  async acceptContract(user: User) {
    const driversProfile = await this.driverProfileRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (!driversProfile)
      throw new BadRequestException('Driver profile not found');

    if (user.terms_n_condition)
      throw new BadRequestException('Contract has previously been accepted');

    await this.usersService.update(user.id, { terms_n_condition: true });

    return this.utilService.customResponse('Contract accepted');
  }

  /**
   * Edit Profile
   */

  async editProfile(
    files: {
      driver_license_image?: Express.Multer.File[];
      profile_photo?: Express.Multer.File[];
    },
    editDriverProfileDto: EditDriverProfileDto,
    user: User,
  ) {
    const driverProfile = await this.driverProfileRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (!driverProfile)
      throw new BadRequestException('driver profile has not been created');

    const { driver_license_image, profile_photo } = files || {};
    const { first_name, last_name, state_id, drivers_license_no } =
      editDriverProfileDto;

    const userUpdate: Partial<User> = {
      first_name,
      last_name,
    };

    const driveProfileUpdate: Partial<DriverProfile> = {};

    if (state_id) {
      const state = await this.stateRepository.findOne({
        id: state_id,
      });

      if (!state) throw new BadRequestException('Invalid state id');
      driveProfileUpdate.state = state;
    }

    if (drivers_license_no) {
      const duplicateDriverLicenseNo =
        await this.driverProfileRepository.findOne({
          drivers_license_no,
        });

      if (duplicateDriverLicenseNo)
        throw new ForbiddenException(
          'Driver license number has been used by another customer',
        );
      const verifyDriverLicense =
        await this.verificationEngineService.verifyDriverLicense({
          dob: user.dob,
          drivers_license_no,
        });

      this.driverLicenseCheck(
        verifyDriverLicense,
        first_name,
        last_name,
        user.dob,
      );

      driveProfileUpdate.drivers_license_no = drivers_license_no;
    }

    // ** Check if driver_license_image is present **
    if (Array.isArray(driver_license_image) && driver_license_image[0]) {
      if (driverProfile.drivers_license_doc) {
        await this.fileUploadService.deleteFromCloudinary(
          driverProfile.drivers_license_doc,
        );
      }
      const driverLicenseDoc = await this.fileUploadService.uploadToCloudinary(
        driver_license_image[0],
      );

      driveProfileUpdate.drivers_license_doc = driverLicenseDoc;
    }

    if (Array.isArray(profile_photo) && profile_photo[0]) {
      if (user.photo) {
        await this.fileUploadService.deleteFromCloudinary(user.photo);
      }

      const photo = await this.fileUploadService.uploadToCloudinary(
        profile_photo[0],
      );
      userUpdate.photo = photo;
    }

    const updatedDriver =
      await this.driverProfileRepository.findOneAndUpdateById(
        driverProfile.id,
        driveProfileUpdate,
      );

    const updatedUser = await this.usersService.update(user.id, userUpdate);

    return this.utilService.customResponse('Profile updated', {
      ...updatedUser,
      drive_profile: updatedDriver,
    });
  }

  async getLoadType(id: string) {
    return this.loadTypeRepository.findOne({
      id,
    });
  }

  async getLoadSubType(id: string, loadType: LoadType) {
    return await this.loadSubtypeRepository.findOne({
      id,
      category: {
        id: loadType.id,
      },
    });
  }

  async getTruckCategory(id: string) {
    return await this.truckCategoryRepository.findOne({
      id,
    });
  }

  async getTruckType(id: string, truck_category: TruckCategory) {
    return await this.truckTypeRepository.findOne({
      id,
      category: {
        id: truck_category.id,
      },
    });
  }

  async getLoadSubTypes(id: string) {
    const loadType = await this.getLoadType(id);
    if (!loadType) throw new BadRequestException('Invalid load type selected');
    const loadSubTypes = await this.loadSubtypeRepository.find({
      category: {
        id: loadType.id,
      },
    });

    return this.utilService.customResponse('Load sub types', loadSubTypes);
  }

  async getVehicleByDriver(drive_profile: DriverProfile) {
    return this.vehicleRepository.findOne({
      driver_profile: {
        id: drive_profile.id,
      },
    });
  }

  async getInsuranceByVehicle(vehicle: Vehicle) {
    return this.insuranceRepository.findOne({
      vehicle: {
        id: vehicle.id,
      },
    });
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  LoginDto,
  ResendOtp,
  ResetPasswordCompleteDto,
  SignupDto,
  VerifyEmailDto,
} from 'src/auth/dto';
import {
  EmailDto,
  EmailService,
  FileUploadService,
  UtilService,
} from 'src/common';
import { BankAccountRepository, UserRepository } from './repositories';
import {
  AuthentiationType,
  BankAccount,
  IdVerificationStatus,
  OtpUsecase,
  Role,
  User,
} from './entities';
import {
  CompleteProfileDto,
  CreateBankAccount,
  FundWalletDto,
  UpdatePasswordDto,
  UpdateUserDto,
} from './dto';
import { VerificationEngineService } from 'src/verification-engine/verification-engine.service';
import { FindOptionsWhere, Not } from 'typeorm';
import { WalletService } from 'src/wallets/wallet.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly utilService: UtilService,
    private readonly emailService: EmailService,
    private readonly bankAccountRepository: BankAccountRepository,
    private readonly verificationEngineService: VerificationEngineService,
    private readonly fileUploadService: FileUploadService,
    private readonly walletService: WalletService,
  ) {}

  async getUser(filterOption: FindOptionsWhere<User>) {
    const user = await this.userRepository.findOne(filterOption, {
      drive_profile: true,
    });
    return user;
  }

  async createAccount(signupDto: SignupDto, role: Role) {
    /**
     * * Checking for duplicate email
     * * Checking for duplicate phone number
     */

    const { email, phone_number, password } = signupDto;

    const dupliacteEmail = await this.userRepository.findOne({ email });
    if (dupliacteEmail)
      throw new BadRequestException(
        'The email address you provided is already associated with an existing account',
      );

    const dupliactePhoneNumber = await this.userRepository.findOne({
      phone_number,
    });
    if (dupliactePhoneNumber)
      throw new BadRequestException(
        'The phone number you provided is already associated with an existing account',
      );

    /**
     * *: Create Otp
     */
    const otp = this.utilService.otpGenerator(4);

    /**
     * * Create user and wallet
     */

    const newuser = new User({
      email,
      phone_number,
      password: await this.utilService.hashPassword(password),
      authentication_type: AuthentiationType.local,
      role,
      otp_properties: {
        otp: await this.utilService.hashPassword(otp),
        beginsAt: new Date(new Date().getTime()),
        expiresAt: new Date(new Date().getTime() + 10 * 60 * 1000),
        useCase: OtpUsecase.email_verification,
      },
    });

    const user = await this.userRepository.createAccount(newuser);

    return { user, otp };
  }

  async resendOtp(resendOtp: ResendOtp) {
    const { useCase, email } = resendOtp;
    const user = await this.userRepository.findOne({ email });
    /**
     * *check if user exist, otp_otp_properties exist and match provided usecase
     */
    if (
      !user ||
      !user?.otp_properties ||
      user?.otp_properties.useCase !== useCase
    )
      throw new ForbiddenException('Opps Something went wrong, Try again !');

    /**
     * *Generate Otp , Update Otp Value to newly generated otp
     */
    const otp = this.utilService.otpGenerator(4);

    await this.userRepository.findOneAndUpdateById(user.id, {
      otp_properties: {
        otp: await this.utilService.hashPassword(otp),
        beginsAt: new Date(new Date().getTime()),
        expiresAt: new Date(new Date().getTime() + 10 * 60 * 1000),
        useCase: useCase,
      },
    });

    return { user, otp };
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { email, otp } = verifyEmailDto;
    /**
     * *Find user where email is not verified
     */
    const user = await this.userRepository.findOne({
      email,
      email_verified: false,
    });

    /**
     * *If no user or otp_properties key , throw exception
     */
    if (!user || !user?.otp_properties)
      throw new ForbiddenException('Oops Something went wrong, Try again!');

    /**
     * *Check if usecase match email verification
     */
    if (user.otp_properties?.useCase !== OtpUsecase.email_verification)
      throw new ForbiddenException('Oops Something went wrong, Try again!');

    /**
     * *Compare otp
     */
    const otpIsvalid = await this.utilService.comparePassword(
      otp,
      user.otp_properties?.otp,
    );
    if (!otpIsvalid) throw new BadRequestException('Invalid otp code');

    /**
     * *Check if time is within issued time
     */
    const beginAt = new Date(user.otp_properties?.beginsAt);
    const expiresAt = new Date(user.otp_properties?.expiresAt);

    this.utilService.verifyOtpTime(beginAt, expiresAt);

    /**
     * *Update email_verified field
     */
    await this.userRepository.findOneAndUpdateById(user.id, {
      email_verified: true,
      otp_properties: null,
    });

    return true;
  }

  async resetPasswordRequest(emailDto: EmailDto) {
    const { email } = emailDto;
    const user = await this.userRepository.findOne({ email });
    if (!user)
      throw new ForbiddenException('Oops something went wrong, Try again');

    const otp = this.utilService.otpGenerator(4);

    await this.userRepository.findOneAndUpdateById(user.id, {
      otp_properties: {
        otp: await this.utilService.hashPassword(otp),
        beginsAt: new Date(new Date().getTime()),
        expiresAt: new Date(new Date().getTime() + 10 * 60 * 1000),
        useCase: OtpUsecase.reset_password,
      },
    });

    return { user, otp };
  }

  async resetPasswordComplete(
    resetPasswordCompleteDto: ResetPasswordCompleteDto,
  ) {
    const { otp, password, email } = resetPasswordCompleteDto;

    const user = await this.userRepository.findOne({ email });
    if (!user)
      throw new ForbiddenException('Oops something went wrong, Try again');

    /**
     * *If no user or otp_properties key , throw exception
     */
    if (!user || !user?.otp_properties)
      throw new ForbiddenException('Oops Something went wrong, Try again!');

    /**
     * *Check if usecase match email verification
     */
    if (user.otp_properties?.useCase !== OtpUsecase.reset_password)
      throw new ForbiddenException('Oops Something went wrong, Try again!');

    /**
     * *Compare otp
     */
    const otpIsvalid = await this.utilService.comparePassword(
      otp,
      user.otp_properties?.otp,
    );
    if (!otpIsvalid) throw new BadRequestException('Invalid otp code');

    /**
     * *Check if time is within issued time
     */
    const beginAt = new Date(user.otp_properties?.beginsAt);
    const expiresAt = new Date(user.otp_properties?.expiresAt);

    this.utilService.verifyOtpTime(beginAt, expiresAt);

    /**
     * *Update email_verified field
     */
    await this.userRepository.findOneAndUpdateById(user.id, {
      password: await this.utilService.hashPassword(password),
      otp_properties: null,
    });

    return true;
  }

  async validateuser(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.userRepository.findOne({
      email,
    });

    /**
     * *Check if user exist
     */
    if (!user) throw new BadRequestException('Invalid login credentials');

    /**
     ** Confirm authentication type to be local
     */
    if (user.authentication_type !== AuthentiationType.local)
      throw new ForbiddenException('Login with your google account');

    /**
     ** Compare password and hash password
     */
    const passwordIsValid = await this.utilService.comparePassword(
      password,
      user.password,
    );
    if (!passwordIsValid)
      throw new BadRequestException('Invalid login credentials');

    /**
     ** Resend Otp if email not verified
     */
    if (!user.email_verified) {
      const otp = this.utilService.otpGenerator(4);
      await this.userRepository.findOneAndUpdateById(user.id, {
        otp_properties: {
          otp: await this.utilService.hashPassword(otp),
          beginsAt: new Date(),
          expiresAt: new Date(new Date().getTime() + 10 * 60 * 1000),
          useCase: OtpUsecase.email_verification,
        },
      });

      this.emailService
        .emailVerification(user.email, otp)
        .then()
        .catch((error) => console.log({ error }));

      throw new ForbiddenException(
        'Email not verfied,  Your OTP has been resent. Please check your inbox.',
      );
    }

    return user;
  }

  async updateRtToken(id: string, rt: string) {
    const hashRt = await this.utilService.hashPassword(rt);
    await this.userRepository.findOneAndUpdateById(id, {
      rt_token: hashRt,
    });
  }

  async destroyRtToken(id: string) {
    await this.userRepository.findOneAndUpdateById(id, {
      rt_token: null,
    });
  }

  async createOrRetrieveGoogleAccount(email: string, role: Role) {
    let user = await this.userRepository.findOne({ email });
    if (user && user?.authentication_type !== AuthentiationType.google)
      throw new ForbiddenException(
        'Account with this email exist, login using email and password',
      );

    if (!user) {
      const newuser = new User({
        email,
        email_verified: true,
        authentication_type: AuthentiationType.google,
        role,
      });

      user = await this.userRepository.createAccount(newuser);
    }

    return user;
  }

  async update(id: string, updatePayload: Partial<User>) {
    return this.userRepository.findOneAndUpdateById(id, updatePayload);
  }

  getBankCodes() {
    const banks = [
      { bank_code: '100', bank_name: 'SunTrust Bank' },
      { bank_code: '214', bank_name: 'First City Monument Bank' },
      { bank_code: '215', bank_name: 'Unity Bank' },
      { bank_code: '221', bank_name: 'Stanbic IBTC Bank' },
      { bank_code: '232', bank_name: 'Sterling Bank' },
      { bank_code: '301', bank_name: 'JAIZ Bank' },
      { bank_code: '559', bank_name: 'Coronation Merchant Bank' },
      { bank_code: '601', bank_name: 'FSDH' },
      { bank_code: '070', bank_name: 'Fidelity Bank' },
      { bank_code: '030', bank_name: 'Heritage' },
      { bank_code: '076', bank_name: 'Skye Bank' },
      { bank_code: '032', bank_name: 'Union Bank' },
      { bank_code: '033', bank_name: 'United Bank for Africa' },
      { bank_code: '035', bank_name: 'Wema Bank' },
      { bank_code: '082', bank_name: 'Keystone Bank' },
      { bank_code: '084', bank_name: 'Enterprise Bank' },
      { bank_code: '044', bank_name: 'Access Bank' },
      { bank_code: '050', bank_name: 'Ecobank Plc' },
      { bank_code: '011', bank_name: 'First Bank of Nigeria' },
      { bank_code: '057', bank_name: 'Zenith Bank' },
      { bank_code: '058', bank_name: 'GTBank Plc' },
      { bank_code: '063', bank_name: 'Diamond Bank' },
      { bank_code: '023', bank_name: 'CitiBank' },
      { bank_code: '068', bank_name: 'Standard Chartered Bank' },
    ];

    return this.utilService.customResponse('Bank list', banks);
  }

  async createBankAccount(user: User, createBankAccountDto: CreateBankAccount) {
    const { bank_code, account_number } = createBankAccountDto;
    const { data: banks } = this.getBankCodes();
    const bank = banks.find((b) => b.bank_code === bank_code);
    if (!bank) throw new BadRequestException('Bank not found');

    const bankAccountExist = await this.bankAccountRepository.findOne({
      user: {
        id: user.id,
      },
    });

    if (bankAccountExist)
      throw new BadRequestException(
        'you already added bank details . You cannot add another bank.',
      );

    const duplicateAccountNumber = await this.bankAccountRepository.findOne({
      account_number,
    });

    if (duplicateAccountNumber)
      throw new BadRequestException(
        'Account number is connected to another account',
      );

    const verifyBankDetails =
      await this.verificationEngineService.verifyBankAccount(
        bank.bank_code,
        account_number,
      );
    const newBankAccount = new BankAccount({
      account_name: verifyBankDetails.response.full_name,
      bank_code: bank.bank_code,
      bank_name: bank.bank_name,
      account_number,
      user,
    });

    const bankAccount = await this.bankAccountRepository.create(newBankAccount);

    return this.utilService.customResponse('bank account added', bankAccount);
  }

  /**
   * * Update Password
   */

  async updatePassword(user: User, updatePasswordDto: UpdatePasswordDto) {
    const { current_password, new_password } = updatePasswordDto;
    const isCurrentPasswordValid = await this.utilService.comparePassword(
      current_password,
      user.password,
    );
    if (!isCurrentPasswordValid)
      throw new BadRequestException('Invalid old password');

    await this.userRepository.findOneAndUpdateById(user.id, {
      password: await this.utilService.hashPassword(new_password),
    });

    return this.utilService.customResponse('Password updated successfully');
  }

  async checkIdStatus(user: User) {
    if (
      ![
        IdVerificationStatus.not_started,
        IdVerificationStatus.rejected,
      ].includes(user.id_verification_status)
    ) {
      switch (user.id_verification_status) {
        case IdVerificationStatus.pending:
          throw new ForbiddenException('Your profile is still under review.');
        case IdVerificationStatus.verified:
          throw new ForbiddenException('Your profile has been approved.');
        default:
          throw new ForbiddenException('Invalid verification status.');
      }
    }
  }

  async checkDuplicateID(user: User, id_no: string) {
    const duplicateIdNo = await this.userRepository.findOne({
      id_no,
      ...(user.id_verification_status === IdVerificationStatus.rejected
        ? { id: Not(user.id) } // Exclude the current user
        : {}), // Return an empty object for other cases
    });

    if (duplicateIdNo) {
      throw new ForbiddenException(
        'ID number has been used by another customer',
      );
    }
  }

  async completeProfile(
    files: {
      id_image?: Express.Multer.File[];
    },
    completeProfileDto: CompleteProfileDto,
    user: User,
  ) {
    const { id_image } = files || {};
    const { first_name, last_name, id_type, id_no, dob, terms_n_condition } =
      completeProfileDto;

    if (!Array.isArray(id_image) || !id_image[0]) {
      throw new BadRequestException('ID document image is required');
    }

    if (terms_n_condition !== 'true')
      throw new BadRequestException('terms and condition must be accepted');

    await this.checkIdStatus(user);
    await this.checkDuplicateID(user, id_no);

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

    const idDoc = await this.fileUploadService.uploadToCloudinary(id_image[0]);

    const updateUser = await this.userRepository.findOneAndUpdateById(user.id, {
      first_name,
      last_name,
      id_type,
      id_no,
      dob,
      terms_n_condition: true,
      id_doc: idDoc,
      id_verification_status: IdVerificationStatus.pending,
    });

    return this.utilService.customResponse('Profile completed', updateUser);
  }

  async updateUser(
    files: { profile_photo?: Express.Multer.File[] },
    updateUserDto: UpdateUserDto,
    user: User,
  ) {
    const { first_name, last_name } = updateUserDto;
    const { profile_photo } = files || {};
    const payload: Partial<User> = {
      first_name,
      last_name,
    };

    if (Array.isArray(profile_photo) && profile_photo[0]) {
      if (user.photo) {
        await this.fileUploadService.deleteFromCloudinary(user.photo);
      }

      const photo = await this.fileUploadService.uploadToCloudinary(
        profile_photo[0],
      );

      payload.photo = photo;
    }

    const updatedUser = await this.userRepository.findOneAndUpdateById(
      user.id,
      payload,
    );

    return this.utilService.customResponse('Profile updated', updatedUser);
  }

  async fundWallet(user: User, fundWalletDto: FundWalletDto) {
    const transaction = await this.walletService.fundWallet(
      user,
      this.utilService.convertToKobo(fundWalletDto.amount),
    );

    return this.utilService.customResponse(
      'Wallet funding was sucessful',
      transaction,
    );
  }
}

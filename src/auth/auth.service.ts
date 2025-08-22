import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  SignupDto,
  LoginDto,
  ResendOtp,
  VerifyEmailDto,
  ResetPasswordCompleteDto,
} from './dto';
import { EmailDto, EmailService, UtilService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { IAuthToken } from './interfaces';
import { ConfigService } from '@nestjs/config';
import { UsersService } from 'src/users/users.service';
import { OtpUsecase, Role, User } from 'src/users/entities';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly emailService: EmailService,
    private readonly utilService: UtilService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}
  async signup(signupDto: SignupDto, role: Role) {
    const { user, otp } = await this.usersService.createAccount(
      signupDto,
      role,
    );

    this.emailService
      .emailVerification(user.email, otp)
      .then()
      .catch((error) => {
        console.log({ error });
      });

    return this.utilService.customResponse(
      'Account created successfully! Please check your email for verification instructions.',
      {
        email: user.email,
      },
    );
  }

  async resendOtp(resendOtp: ResendOtp) {
    const { user, otp } = await this.usersService.resendOtp(resendOtp);
    return this.resendEmail(user, otp);
  }

  /**
   *
   * @param user
   * @param otp
   * @returns String
   *
   */
  private resendEmail(user: User, otp: string) {
    switch (user?.otp_properties?.useCase) {
      case OtpUsecase.email_verification:
        this.emailService
          .emailVerification(user.email, otp)
          .then()
          .catch((error) => {
            console.log({ error });
          });
        return this.utilService.customResponse(
          'Please check your email for verification instructions.',
        );
      case OtpUsecase.reset_password:
        this.emailService
          .resetPassword(user.email, otp)
          .then()
          .catch((error) => {
            console.log({ error });
          });
        return this.utilService.customResponse(
          'Please check your email for your reset password instructions.',
        );
      default:
        throw new ForbiddenException('Oops Something went wrong, Try again !');
    }
  }

  async emailVerification(verifyEmailDto: VerifyEmailDto) {
    const emailVerfied = await this.usersService.verifyEmail(verifyEmailDto);
    if (!emailVerfied)
      throw new BadRequestException('Oops Something went wrong, Try again !');

    return this.utilService.customResponse(
      'Email verified successfully, kindly login',
    );
  }

  async resetPasswordComplete(
    resetPasswordCompleteDto: ResetPasswordCompleteDto,
  ) {
    const resetPassword = await this.usersService.resetPasswordComplete(
      resetPasswordCompleteDto,
    );
    if (!resetPassword)
      throw new BadRequestException('Oops Something went wrong, Try again !');

    return this.utilService.customResponse(
      'Password reset successful! You can now log in.',
    );
  }

  validateUser(loginDto: LoginDto) {
    return this.usersService.validateuser(loginDto);
  }

  async login(user: User, role: Role) {
    if (user.role !== role)
      throw new ForbiddenException(`kindly login on the ${user.role} app`);
    delete user.password;
    delete user.rt_token;
    const { access_token, refresh_token } = await this.generateAuthTokens(user);
    await this.usersService.updateRtToken(user.id, refresh_token);
    return this.utilService.customResponse('Login successful', {
      user,
      access_token,
      refresh_token,
    });
  }

  async generateAuthTokens(user: User) {
    const payload: IAuthToken = {
      sub: user.id,
      email: user.email,
    };

    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('AT_SECRET'),
        expiresIn: '24h',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('RT_SECRET'),
        expiresIn: '30d',
      }),
    ]);

    return {
      access_token: at,
      refresh_token: rt,
    };
  }

  async validateThroughToken(payload: IAuthToken) {
    const driver = await this.usersService.getUser({
      id: payload.sub,
      email: payload.email,
    });
    return driver;
  }

  async refreshTokens(user: User, rt: string) {
    if (!user.rt_token) throw new UnauthorizedException('Session expired');
    const rtMatches = await this.utilService.comparePassword(rt, user.rt_token);

    if (!rtMatches) throw new UnauthorizedException('Session expired');

    const { access_token, refresh_token } = await this.generateAuthTokens(user);

    await this.usersService.updateRtToken(user.id, refresh_token);

    return this.utilService.customResponse('New tokens', {
      access_token,
      refresh_token,
    });
  }

  async logout(user: User) {
    await this.usersService.destroyRtToken(user.id);

    return this.utilService.customResponse('Logout sucessful');
  }

  async googleSignin(email: string, role: Role) {
    const user = await this.usersService.createOrRetrieveGoogleAccount(
      email,
      role,
    );
    return user;
  }

  async resetPasswordRequest(emailDto: EmailDto) {
    const { user, otp } =
      await this.usersService.resetPasswordRequest(emailDto);

    this.emailService
      .resetPassword(user.email, otp)
      .then()
      .catch((error) => {
        console.log({ error });
      });

    return this.utilService.customResponse(
      'Password reset request was successful, kindly check the provided email address',
    );
  }
}

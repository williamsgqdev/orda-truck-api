import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  SignupDto,
  ResendOtp,
  VerifyEmailDto,
  ResetPasswordCompleteDto,
} from './dto';
import { CurrentUser, Public } from 'src/common/decorators';
import { Role, User } from 'src/users/entities';
import {
  DriverGoogleAuthGuard,
  EmailDto,
  LocalAuthGuard,
  RtGuard,
  UserGoogleAuthGuard,
} from '../common';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  /**
   ** Driver: Local Signup
   */
  @Public()
  @Post('driver/signup')
  @HttpCode(HttpStatus.CREATED)
  driverLocalSignup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto, Role.driver);
  }

  /**
   ** Users: Local Signup
   */
  @Public()
  @Post('users/signup')
  @HttpCode(HttpStatus.CREATED)
  userLocalSignup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto, Role.user);
  }

  @Public()
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  resendOtp(@Body() resendOtp: ResendOtp) {
    return this.authService.resendOtp(resendOtp);
  }

  @Public()
  @Post('email-verification')
  @HttpCode(HttpStatus.OK)
  emailVerification(@Body() verifyEmailDto: VerifyEmailDto) {
    return this.authService.emailVerification(verifyEmailDto);
  }

  /**
   * Driver Login endpoint
   * @param user
   * @returns
   */
  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('driver/login')
  @HttpCode(HttpStatus.OK)
  driverLogin(@CurrentUser() user: User) {
    return this.authService.login(user, Role.driver);
  }

  /**
   * User Login endpoint
   * @param user
   * @returns
   */
  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('users/login')
  @HttpCode(HttpStatus.OK)
  userLogin(@CurrentUser() user: User) {
    return this.authService.login(user, Role.user);
  }

  @Public()
  @UseGuards(RtGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  driverRefreshTokens(@CurrentUser() user: User & { refreshToken: string }) {
    return this.authService.refreshTokens(user, user.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  driverLogout(@CurrentUser() user: User) {
    return this.authService.logout(user);
  }

  @Public()
  @UseGuards(DriverGoogleAuthGuard)
  @Get('driver/google-signin')
  driverGoogleSignin() {}

  @Public()
  @UseGuards(DriverGoogleAuthGuard)
  @Get('driver/google-redirect')
  async driverGoogleRedirect(@CurrentUser() user: User) {
    return this.authService.login(user, Role.driver);
  }

  @Public()
  @UseGuards(UserGoogleAuthGuard)
  @Get('users/google-signin')
  userGoogleSignin() {}

  @Public()
  @UseGuards(UserGoogleAuthGuard)
  @Get('users/google-redirect')
  async userGoogleRedirect(@CurrentUser() user: User) {
    return this.authService.login(user, Role.user);
  }

  @Public()
  @Patch('reset-password')
  resetPasswordRequest(@Body() emailDto: EmailDto) {
    return this.authService.resetPasswordRequest(emailDto);
  }

  @Public()
  @Patch('reset-password-complete')
  resetPasswordComplete(
    @Body() resetPasswordCompleteDto: ResetPasswordCompleteDto,
  ) {
    return this.authService.resetPasswordComplete(resetPasswordCompleteDto);
  }
}

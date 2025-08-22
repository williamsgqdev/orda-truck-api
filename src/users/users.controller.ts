import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  Patch,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser, Roles } from 'src/common/decorators';
import {
  CompleteProfileDto,
  CreateBankAccount,
  FundWalletDto,
  UpdatePasswordDto,
  UpdateUserDto,
} from './dto';
import { Role, User } from './entities';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  CustomMultipleFileSizeValidator,
  CustomMultipleFileTypeValidator,
} from 'src/common/validators';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('bank-list')
  getBankCodes() {
    return this.usersService.getBankCodes();
  }

  @HttpCode(HttpStatus.OK)
  @Post('bank-account')
  createBankAccount(
    @CurrentUser() user: User,
    @Body() createBankAccountDto: CreateBankAccount,
  ) {
    return this.usersService.createBankAccount(user, createBankAccountDto);
  }

  @HttpCode(HttpStatus.OK)
  @Patch('password')
  updatePassword(
    @CurrentUser() user: User,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    return this.usersService.updatePassword(user, updatePasswordDto);
  }

  @Roles(Role.user)
  @Patch('profile')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'id_image',
        maxCount: 1,
      },
    ]),
  )
  completeProfile(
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
        fileIsRequired: true,
      }),
    )
    files: {
      id_image?: Express.Multer.File[];
    },
    @Body() completeProfileDto: CompleteProfileDto,
    @CurrentUser() user: User,
  ) {
    return this.usersService.completeProfile(files, completeProfileDto, user);
  }

  @Roles(Role.user)
  @Patch()
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: 'profile_photo',
        maxCount: 1,
      },
    ]),
  )
  updateUser(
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
      profile_photo?: Express.Multer.File[];
    },

    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: User,
  ) {
    console.log({ files });

    return this.usersService.updateUser(files, updateUserDto, user);
  }

  @Post('wallet/fund')
  fundWallet(@CurrentUser() user: User, @Body() fundWalletDto: FundWalletDto) {
    return this.usersService.fundWallet(user, fundWalletDto);
  }
}

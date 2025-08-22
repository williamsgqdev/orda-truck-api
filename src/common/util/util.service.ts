import { BadRequestException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
@Injectable()
export class UtilService {
  async hashPassword(plain_text: string) {
    return await argon2.hash(plain_text);
  }

  async comparePassword(plain_text: string, hashPassword: string) {
    return await argon2.verify(hashPassword, plain_text);
  }

  customResponse<T>(message: string, data: T | null = null) {
    return {
      message,
      data,
    };
  }

  otpGenerator(length: number): string {
    const characters = '1234567890';
    let result = '';

    while (result.length < length) {
      result += characters.charAt(
        Math.floor(Math.random() * characters.length),
      );
    }

    return result;
  }

  verifyOtpTime(beginAt: Date, expiresAt: Date) {
    const currentTime = new Date();
    if (
      currentTime.getTime() > expiresAt.getTime() ||
      currentTime.getTime() < beginAt.getTime()
    )
      throw new BadRequestException(
        'Your OTP code has expired. Please request a new OTP',
      );
  }

  createSlug(text: string) {
    return text
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .toLocaleLowerCase()
      .replace(/\s+/g, '-')
      .trim()
      .replace(/^-|-$/g, '');
  }

  generateUniqueRef = (includeRandom = true) => {
    const date = new Date();
    const year = date.getFullYear().toString();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    const hour = ('0' + date.getHours()).slice(-2);
    const minute = ('0' + date.getMinutes()).slice(-2);
    const second = ('0' + date.getSeconds()).slice(-2);
    const millisecond = ('000' + date.getMilliseconds()).slice(-3);

    const uniqueTime = [year, month, day, hour, minute, second, millisecond];

    // Add a random component if desired
    if (includeRandom) {
      const randomComponent = Math.floor(Math.random() * 10000).toString();
      uniqueTime.push(randomComponent);
    }

    return uniqueTime.join('');
  };

  convertToKobo(amount: number) {
    return amount * 100;
  }
}

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Seamfix } from './seamfix.provider';
import { VerificationProverENum } from '../enums';

@Injectable()
export class ProviderSelector {
  constructor(private readonly seamfix: Seamfix) {}

  select(verification_provider_enum: VerificationProverENum) {
    switch (verification_provider_enum) {
      case VerificationProverENum.seamfix:
        return this.seamfix;
      default:
        console.log('Invalid verification provider selected');
        throw new InternalServerErrorException(
          'OOps Something went wrong, Try again',
        );
    }
  }
}

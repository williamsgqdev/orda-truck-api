import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ProviderSelector } from './service-providers/provider-selector';
import { SeamfixStatus, VerificationProverENum } from './enums';
import { IDriverLicenseVerificationPayload } from './interfaces';
import { IDType } from 'src/users/entities';

@Injectable()
export class VerificationEngineService {
  constructor(private readonly providerSelector: ProviderSelector) {}

  private getEngine(verification_provider_enum: VerificationProverENum) {
    return this.providerSelector.select(verification_provider_enum);
  }

  async verifyDriverLicense(payload: IDriverLicenseVerificationPayload) {
    /**
     * TODO: Add db table settings for getting selected provider for this particular process
     * * For now do this manually
     */
    const selectedProvider = VerificationProverENum.seamfix;

    const engine = this.getEngine(selectedProvider);
    const data = await engine.verifyDriverLicense(payload);
    this.handleProviderResponse(selectedProvider, data);
    return data;
  }

  async verifyVotersCard(v_card: string) {
    /**
     * TODO: Add db table settings for getting selected provider for this particular process
     * * For now do this manually
     */
    const selectedProvider = VerificationProverENum.seamfix;

    const engine = this.getEngine(selectedProvider);
    const data = await engine.verifyVotersCard(v_card);
    this.handleProviderResponse(selectedProvider, data);
    return data;
  }

  async verifyNIN(nin: string) {
    /**
     * TODO: Add db table settings for getting selected provider for this particular process
     * * For now do this manually
     */
    const selectedProvider = VerificationProverENum.seamfix;
    const engine = this.getEngine(selectedProvider);
    const data = await engine.verifyNIN(nin);
    this.handleProviderResponse(selectedProvider, data);
    return data;
  }

  async verifyBankAccount(bank_code: string, account_number: string) {
    /**
     * TODO: Add db table settings for getting selected provider for this particular process
     * * For now do this manually
     */
    const selectedProvider = VerificationProverENum.seamfix;
    const engine = this.getEngine(selectedProvider);
    const data = await engine.verifyBankAccount(bank_code, account_number);
    this.handleProviderResponse(selectedProvider, data);
    return data;
  }

  private handleProviderResponse(provider: VerificationProverENum, data: any) {
    console.log(data);

    switch (provider) {
      case VerificationProverENum.seamfix:
        if (!data || !data?.responseCode || data?.responseCode !== '00')
          throw new BadRequestException(
            'OOps something went wrong, Try again ',
          );
        if (
          data?.responseCode == '00' &&
          data?.verificationStatus !== SeamfixStatus.VERIFIED
        ) {
          throw new BadRequestException(data?.description);
        }
        break;
      default:
        throw new InternalServerErrorException(
          'OOps something went wrong, Try again ',
        );
    }
  }

  async verifyId(id_type: IDType, id_no: string) {
    switch (id_type) {
      case IDType.nin:
        return await this.verifyNIN(id_no);
      case IDType.voters_card:
        return await this.verifyVotersCard(id_no);
      default:
        throw new BadRequestException('Id type not found');
    }
  }

  idDetailsCheck(
    verifyId: any,
    first_name: string,
    last_name: string,
    dob: string,
  ) {
    if (!verifyId.response)
      throw new BadRequestException(
        'Verification of driver license failed: No response received',
      );
    const response = Array.isArray(verifyId.response)
      ? verifyId.response[0]
      : verifyId.response;
    const apiFirstName =
      response?.firstname?.toLowerCase().trim() ??
      response?.first_name?.toLowerCase().trim();
    const apiLastName =
      response?.surname?.toLowerCase().trim() ??
      response?.last_name?.toLowerCase().trim();
    const apiDob = response?.birthdate ?? response?.dob;
    const apiDobDate = new Date(apiDob);
    const dobDate = new Date(dob);

    console.log({ apiDobDate, dobDate });

    if (apiFirstName !== first_name.toLowerCase().trim())
      throw new BadRequestException(
        'Verification of ID failed: First name mismatch',
      );

    if (apiLastName !== last_name.toLowerCase().trim())
      throw new BadRequestException(
        'Verification of ID failed: Last name mismatch',
      );
    if (apiDobDate.getTime() !== dobDate.getTime())
      throw new BadRequestException(
        'Verification of ID failed: date of birth mismatch',
      );
    console.log({ apiFirstName, apiLastName });
  }
}

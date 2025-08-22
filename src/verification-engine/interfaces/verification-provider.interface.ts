import { IDriverLicenseVerificationPayload } from './driverlicense-verification.interface';
import {
  IDriverLicenseResponse,
  IVotersCardResponse,
} from './seamfix-response.interface';

export interface IVerificationProvider {
  verifyDriverLicense(
    payload: IDriverLicenseVerificationPayload,
  ): Promise<IDriverLicenseResponse>;
  verifyVotersCard(v_card: string): Promise<IVotersCardResponse>;
}

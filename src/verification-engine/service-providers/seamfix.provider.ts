import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import {
  IBankAccountResponse,
  IDriverLicenseResponse,
  IDriverLicenseVerificationPayload,
  ININResponse,
  IVerificationProvider,
  IVotersCardResponse,
} from '../interfaces';

@Injectable()
export class Seamfix implements IVerificationProvider {
  private instance: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    this.instance = axios.create({
      baseURL: configService.get('SEAMFIX_BASE_URL'),
      headers: {
        userid: configService.get('SEAMFIX_USER_ID'),
      },
    });
  }

  setApikey(apikey: string) {
    this.instance.defaults.headers.common['apiKey'] = apikey;
  }
  async verifyDriverLicense(inc_payload: IDriverLicenseVerificationPayload) {
    try {
      this.setApikey(this.configService.get('SEAMFIX_DRIVER_LICENSE_API_KEY'));
      const { data }: { data: IDriverLicenseResponse } =
        await this.instance.post('/id-service', {
          dob: inc_payload.dob,
          searchParameter: inc_payload.drivers_license_no,
          verificationType: 'DRIVER-LICENSE-FULL-DETAIL-VERIFICATION',
        });
      return data;
    } catch (error) {
      console.log({ error: error.response });
      if (error?.response?.data?.responseCode) {
        throw new BadRequestException(error?.response?.data?.description);
      }
      return null;
    }
  }

  async verifyVotersCard(v_card: string) {
    try {
      this.setApikey(this.configService.get('SEAMFIX_VOTERS_CARD_API_KEY'));
      const { data }: { data: IVotersCardResponse } = await this.instance.post(
        '/id-service',
        {
          countryCode: 'NG',
          verificationType: 'VIN-FULL-DETAILS-VERIFICATION',
          searchParameter: v_card,
        },
      );

      return data;
    } catch (error) {
      console.log({ error: error.response });
      if (error?.response?.data?.responseCode) {
        throw new BadRequestException(error?.response?.data?.description);
      }
      return null;
    }
  }

  async verifyNIN(nin: string) {
    try {
      this.setApikey(this.configService.get('SEAMFIX_NIN_API_KEY'));
      const { data }: { data: ININResponse } = await this.instance.post(
        '/id-service',
        {
          verificationType: 'NIN-VERIFY',
          countryCode: 'NG',
          searchParameter: nin,
        },
      );

      return data;
    } catch (error) {
      console.log({ error: error.response });
      if (error?.response?.data?.responseCode) {
        throw new BadRequestException(error?.response?.data?.description);
      }
      return null;
    }
  }

  async verifyBankAccount(bank_code: string, account_number: string) {
    try {
      this.setApikey(this.configService.get('SEAMFIX_BANK_ACCOUNT_API_KEY'));
      const { data }: { data: IBankAccountResponse } = await this.instance.post(
        '/id-service',
        {
          verificationType: 'ACCOUNT-INQUIRY-VERIFICATION',
          countryCode: 'NG',
          searchParameter: account_number,
          bankCode: bank_code,
        },
      );

      return data;
    } catch (error) {
      console.log({ error: error.response });
      if (error?.response?.data?.responseCode) {
        throw new BadRequestException(error?.response?.data?.description);
      }
      return null;
    }
  }
}

import { Module } from '@nestjs/common';
import { Seamfix } from './service-providers/seamfix.provider';
import { ProviderSelector } from './service-providers/provider-selector';
import { VerificationEngineService } from './verification-engine.service';

@Module({
  providers: [Seamfix, ProviderSelector, VerificationEngineService],
  exports: [VerificationEngineService],
})
export class VerificationEngineModule {}

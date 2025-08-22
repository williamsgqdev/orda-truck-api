import { StateRepository } from '../repositories';
import { UtilService } from 'src/common';
import { statesData } from './data';
import { State } from '../entities';
import { Injectable } from '@nestjs/common';
import { Command } from 'nestjs-command';

@Injectable()
export class StateSeedCommand {
  constructor(
    private readonly stateRepository: StateRepository,
    private readonly utilService: UtilService,
  ) {}

  @Command({ command: 'seed:state', describe: 'seed states on database' })
  async run(): Promise<void> {
    const state = await this.stateRepository.find({});
    if (state.length !== 0) {
      console.log('state exist in db');
      return;
    }

    const insertStatePromise = statesData.map(async (data) => {
      await this.stateRepository.create(
        new State({ name: data, slug: this.utilService.createSlug(data) }),
      );
    });

    await Promise.all(insertStatePromise);
    console.log('State seed successful');
  }
}

import type { StateTaxConfig } from '../../types/state';

import { california } from './california';
import { newYork } from './newYork';
import { texas } from './texas';
import { florida } from './florida';
import { illinois } from './illinois';
import { pennsylvania } from './pennsylvania';
import { ohio } from './ohio';
import { georgia } from './georgia';
import { northCarolina } from './northCarolina';
import { newJersey } from './newJersey';
import { virginia } from './virginia';
import { washington } from './washington';
import { massachusetts } from './massachusetts';
import { arizona } from './arizona';
import { colorado } from './colorado';

export const STATE_CONFIGS: Record<string, StateTaxConfig> = {
  CA: california,
  TX: texas,
  NY: newYork,
  FL: florida,
  IL: illinois,
  PA: pennsylvania,
  OH: ohio,
  GA: georgia,
  NC: northCarolina,
  NJ: newJersey,
  VA: virginia,
  WA: washington,
  MA: massachusetts,
  AZ: arizona,
  CO: colorado,
};

export const SUPPORTED_STATES = Object.entries(STATE_CONFIGS)
  .map(([code, config]) => ({ code, name: config.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

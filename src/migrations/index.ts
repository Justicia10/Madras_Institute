import * as migration_20261128_092214_initial from './20261128_092214_initial';

export const migrations = [
  {
    up: migration_20261128_092214_initial.up,
    down: migration_20261128_092214_initial.down,
    name: '20261128_092214_initial'
  },
];

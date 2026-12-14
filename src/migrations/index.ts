import * as migration_20261128_092214_initial from './20261128_092214_initial';
import * as migration_20261214_080857_media_blob_object_key from './20261214_080857_media_blob_object_key';

export const migrations = [
  {
    up: migration_20261128_092214_initial.up,
    down: migration_20261128_092214_initial.down,
    name: '20261128_092214_initial',
  },
  {
    up: migration_20261214_080857_media_blob_object_key.up,
    down: migration_20261214_080857_media_blob_object_key.down,
    name: '20261214_080857_media_blob_object_key'
  },
];

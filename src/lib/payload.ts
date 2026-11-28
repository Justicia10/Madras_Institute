import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

/** Payload Local API (server-only). Instance di-cache oleh Payload. */
export function getPayloadClient() {
  return getPayload({ config })
}

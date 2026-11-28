import 'dotenv/config'

// Integration test selalu memakai database test terpisah.
const testUrl = process.env.TEST_DATABASE_URL || 'postgres://postgres@localhost:54329/madras_test'
if (/prod|neon\.tech/i.test(testUrl) && !process.env.ALLOW_REMOTE_TEST_DB) {
  throw new Error('TEST_DATABASE_URL tampak seperti database remote/production. Test dibatalkan.')
}
process.env.DATABASE_URL = testUrl
process.env.PAYLOAD_SECRET = process.env.PAYLOAD_SECRET || 'test-secret-only-for-integration-tests'
// Tanpa token Blob: upload disimpan lokal selama test.
delete process.env.BLOB_READ_WRITE_TOKEN

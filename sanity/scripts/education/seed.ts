import {createClient} from '@sanity/client'
import {seedEducation} from './import'

// Run with pnpm -C sanity exec tsx scripts/education/seed.ts [--publish].
const token = process.env.CULTUREHUB_SANITY_TOKEN ?? process.env.SANITY_API_WRITE_TOKEN
if (!token) throw new Error('An authenticated client is required to check existing drafts.')
const client = createClient({
  projectId: '2r5hg86f',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token,
})
seedEducation(client, process.argv.includes('--publish') ? 'publish' : 'dry-run').catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})

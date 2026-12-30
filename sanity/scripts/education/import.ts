import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import type {SanityClient} from '@sanity/client'
import {buildEducationDocument, photos} from './content'

type Mode = 'dry-run' | 'publish'
type Inventory = {conflicts: string[]; programs: string[]; eat: string[]; hearing: string[]}
const folder = process.env.EDUCATION_MEDIA_DIR || '/tmp/opencode/education'

async function inspect(client: SanityClient) {
  const result = await client.fetch<Inventory>(
    `{
    "conflicts": *[_id in ["educationPage","drafts.educationPage"] || slug.current == "education"]._id,
    "programs": *[_type=="program" && slug.current=="colab" && !(_id in path("drafts.**"))]._id,
    "eat": *[_type=="project" && slug.current=="eat" && !(_id in path("drafts.**"))]._id,
    "hearing": *[_type=="project" && slug.current=="hearing-time-in-silence" && !(_id in path("drafts.**"))]._id
  }`,
    {},
    {perspective: 'raw'},
  )
  if (result.conflicts.length)
    throw new Error(`Education conflict: ${result.conflicts.join(', ')}. No replacement allowed.`)
  if ([result.programs, result.eat, result.hearing].some((ids) => ids.length !== 1))
    throw new Error('Expected exactly one CoLab program and both unique projects')
  return {programId: result.programs[0], projectIds: [result.eat[0], result.hearing[0]]}
}

// Export original image fills named by their Figma imageRef (without extension).
// Sanity's sha1hash lets us reuse identical assets even under different filenames.
async function resolveImages(client: SanityClient, mode: Mode) {
  const hashes = Object.values(photos).map(([, hash]) => hash)
  const assets = await client.fetch<{_id: string; sha1hash: string}[]>(
    '*[_type=="sanity.imageAsset" && sha1hash in $hashes]{_id,sha1hash}',
    {hashes},
  )
  const byHash = new Map(assets.map((a) => [a.sha1hash, a._id]))
  const images: Record<string, string> = {}
  const pending = []
  for (const [slot, [, hash]] of Object.entries(photos)) {
    const id = byHash.get(hash)
    if (id) {
      images[slot] = id
      continue
    }
    const buffer = await readFile(join(folder, hash))
    if (createHash('sha1').update(buffer).digest('hex') !== hash)
      throw new Error(`Image mismatch: ${slot}`)
    pending.push({
      slot,
      buffer,
      filename: `education-${slot}.${buffer[0] === 0x89 ? 'png' : 'jpg'}`,
    })
  }
  console.log(
    'Reuse:',
    Object.keys(images),
    'Missing:',
    pending.map((p) => p.slot),
  )
  if (mode === 'publish') {
    for (const {slot, buffer, filename} of pending) {
      const asset = await client.assets.upload('image', buffer, {filename})
      images[slot] = asset._id
      await writeFile(join(folder, 'assets.json'), JSON.stringify(images, null, 2))
    }
  }
  return images
}

async function validate(doc: ReturnType<typeof buildEducationDocument>) {
  await mkdir(folder, {recursive: true})
  const file = join(folder, 'education.ndjson')
  await writeFile(file, JSON.stringify(doc) + '\n')
  const report = execFileSync(
    'pnpm',
    [
      'exec',
      'sanity',
      'documents',
      'validate',
      '--file',
      file,
      '--format',
      'ndjson',
      '--level',
      'error',
      '--yes',
    ],
    {encoding: 'utf8'},
  )
  if (report.trim()) throw new Error(`Studio validation: ${report}`)
}

export async function seedEducation(client: SanityClient, mode: Mode, resolve = resolveImages) {
  const {projectId, dataset, useCdn} = client.config()
  if (projectId !== '2r5hg86f' || dataset !== 'production' || useCdn)
    throw new Error('Unexpected Education client configuration')
  const ids = await inspect(client)
  console.log({mode, projectId, dataset, ...ids})
  const images = await resolve(client, mode)
  if (mode === 'dry-run') return
  const doc = buildEducationDocument({...ids, images})
  await validate(doc)
  const current = await inspect(client)
  if (JSON.stringify(ids) !== JSON.stringify(current))
    throw new Error('Education references changed')
  await client.create(doc)
  console.log('Created', doc._id)
}

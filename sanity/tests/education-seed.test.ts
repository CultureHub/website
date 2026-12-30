import assert from 'node:assert/strict'
import {test} from 'node:test'
import type {SanityClient} from '@sanity/client'
import {buildEducationDocument, photos} from '../scripts/education/content'
import {seedEducation} from '../scripts/education/import'

const images = Object.fromEntries(Object.keys(photos).map((slot) => [slot, `image-${slot}`]))
const data = {programId: 'program', projectIds: ['eat', 'hearing'], images}
test('maps the full page with ordered projects and standalone courses', () => {
  const doc = buildEducationDocument(data)
  assert.deepEqual(
    doc.seoulArts.featuredProjects.map((p) => p._ref),
    ['eat', 'hearing'],
  )
  assert.equal(doc.coLab.pastCourses.length, 13)
  assert.equal(doc.seoulArts.pillars.length, 5)
  assert.equal(doc.higherEducation.slides.length, 4)
  assert.throws(() => buildEducationDocument({...data, images: {}}), /image/i)
})

for (const existing of ['educationPage', 'drafts.educationPage', 'missing project', 'dry run']) {
  test(`no writes: ${existing}`, async () => {
    const writes: string[] = []
    const client = {
      config: () => ({projectId: '2r5hg86f', dataset: 'production'}),
      fetch: async () => ({
        conflicts: existing.endsWith('educationPage') ? [existing] : [],
        programs: ['program'],
        eat: ['eat'],
        hearing: existing === 'missing project' ? [] : ['hearing'],
      }),
      create: async () => writes.push('document'),
      assets: {upload: async () => writes.push('asset')},
    } as unknown as SanityClient
    if (existing === 'dry run') await seedEducation(client, 'dry-run', async () => images)
    else
      await assert.rejects(
        seedEducation(client, 'publish', async () => images),
        /conflict|project/i,
      )
    assert.deepEqual(writes, [])
  })
}

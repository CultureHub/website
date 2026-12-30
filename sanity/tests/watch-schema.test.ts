import assert from 'node:assert/strict'
import {test} from 'node:test'
import {videoType} from '../schemaTypes/videoType'
import {watchPageType} from '../schemaTypes/watchPageType'

function validate(field: {validation?: unknown}, value: unknown): unknown {
  let custom: (value: unknown) => unknown = () => true
  const rule = {
    required() {
      return this
    },
    custom(fn: typeof custom) {
      custom = fn
      return this
    },
  }
  ;(field.validation as (rule: unknown) => unknown)(rule)
  return custom(value)
}

test('Watch ID validation rejects URLs and malformed IDs without needing imported metadata', () => {
  const field = videoType.fields.find((f) => f.name === 'youtubeId')!
  assert.equal(validate(field, 'M7lc1UVf-VE'), true)
  for (const id of [undefined, '', 'abc', 'https://youtu.be/M7lc1UVf-VE', 'M7lc1UVf VE'])
    assert.notEqual(validate(field, id), true)
})
test('duration is optional but must be a nonnegative integer when supplied', () => {
  const field = videoType.fields.find((f) => f.name === 'durationSeconds')!
  for (const n of [undefined, 0, 2119]) assert.equal(validate(field, n), true)
  for (const n of [-1, 1.5, NaN, Infinity]) assert.notEqual(validate(field, n), true)
  const thumbnail = videoType.fields.find((f) => f.name === 'thumbnail')!
  assert.equal(thumbnail.validation, undefined)
  assert.equal((thumbnail.options as {hotspot: boolean}).hotspot, true)
})
test('Watch selection allows empty drafts but rejects duplicate canonical references', () => {
  const field = watchPageType.fields.find((f) => f.name === 'videos')!
  assert.equal(validate(field, []), true)
  assert.equal(validate(field, [{_ref: 'a'}, {_ref: 'b'}]), true)
  assert.notEqual(validate(field, [{_ref: 'a'}, {_ref: 'drafts.a'}]), true)
})

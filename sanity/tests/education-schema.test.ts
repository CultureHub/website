import assert from 'node:assert/strict'
import {test} from 'node:test'
import {validatePillars, validateProjects} from '../schemaTypes/shared/educationFields'

test('requires five complete pillar images and labels', () => {
  const five = Array.from({length: 5}, (_, i) => ({
    label: `P${i}`,
    image: {asset: {_ref: `image-${i}`}},
  }))
  assert.equal(validatePillars(five), true)
  for (const value of [
    five.slice(1),
    [...five, five[0]],
    [...five.slice(1), {label: ' '}],
    [...five.slice(1), {label: 'missing asset'}],
  ]) {
    assert.notEqual(validatePillars(value), true)
  }
})

test('cannot feature two versions of the same project', () => {
  assert.equal(validateProjects([{_ref: 'b'}, {_ref: 'a'}]), true)
  assert.notEqual(validateProjects([{_ref: 'a'}, {_ref: 'drafts.a'}]), true)
})

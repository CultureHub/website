import {defineArrayMember, defineField} from 'sanity'
import {canonicalId} from '../../../shared/editorial/content'
import {imageField} from '../../util/image'

type Pillar = {label?: string; image?: {asset?: {_ref?: string}}}
export function validatePillars(items?: Pillar[]) {
  return (
    (items?.length === 5 && items.every((p) => p.label?.trim() && p.image?.asset?._ref)) ||
    'Add all five pillars with an image and label each.'
  )
}
export function validateProjects(items?: {_ref?: string}[]) {
  const ids = (items ?? []).map((p) => canonicalId(p._ref ?? ''))
  return (
    (ids.every(Boolean) && new Set(ids).size === ids.length) || 'Select each project only once.'
  )
}

export const text = (name: string, title?: string, initialValue?: string) =>
  defineField({name, title, initialValue, type: 'string', validation: (r) => r.required()})
export const body = (name: string) =>
  defineField({name, type: 'text', rows: 4, validation: (r) => r.required()})
const image = defineField({
  ...imageField({name: 'image', title: 'Image'}),
  type: 'image',
  validation: (r) => r.required(),
  options: {hotspot: true},
})
export const intro = defineField({
  name: 'intro',
  type: 'object',
  validation: (r) => r.required(),
  fields: [text('lead'), body('body'), image],
})
export const slides = defineField({
  name: 'slides',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'object',
      name: 'educationSlide',
      fields: [image, text('caption')],
      preview: {select: {title: 'caption', media: 'image'}},
    }),
  ],
})
export const pillars = defineField({
  name: 'pillars',
  type: 'array',
  validation: (r) => r.required().custom(validatePillars),
  of: [
    defineArrayMember({
      type: 'object',
      name: 'educationPillar',
      fields: [image, text('label')],
      preview: {select: {title: 'label', media: 'image'}},
    }),
  ],
})
export const listing = (name: string, credit: string) =>
  defineField({
    name,
    type: 'array',
    of: [
      defineArrayMember({
        name: 'educationListing',
        type: 'object',
        fields: [text('title'), text('credit', credit)],
        preview: {select: {title: 'title', subtitle: 'credit'}},
      }),
    ],
  })
export const richText = (name: 'mission' | 'continuingDescription') =>
  defineField({
    name,
    type: 'array',
    validation: (r) => r.required().min(1),
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [],
        marks: {
          decorators: name === 'mission' ? [{title: 'Emphasis', value: 'em'}] : [],
          annotations:
            name === 'mission'
              ? []
              : [
                  {
                    name: 'link',
                    type: 'object',
                    fields: [
                      defineField({
                        name: 'href',
                        type: 'url',
                        validation: (r) => r.required().uri({scheme: ['https', 'http', 'mailto']}),
                      }),
                    ],
                  },
                ],
        },
      }),
    ],
  })

import {defineArrayMember, defineField, defineType} from 'sanity'
import {PlayIcon} from '@sanity/icons/Play'
import {canonicalId} from '../../shared/editorial/content'
export const watchPageType = defineType({
  name: 'watchPage',
  title: 'Watch Page',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Editorial'}),
    defineField({
      name: 'videos',
      type: 'array',
      initialValue: [],
      description:
        'Select videos and drag to reorder. Only these published videos appear on Watch.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'video'}]})],
      validation: (r) =>
        r.custom<Array<{_ref?: string}>>((items) => {
          const ids = (items ?? []).map((item) => canonicalId(item._ref ?? ''))
          return (
            (ids.every(Boolean) && new Set(ids).size === ids.length) ||
            'Select each video only once.'
          )
        }),
    }),
  ],
  preview: {prepare: () => ({title: 'Watch Page'})},
})

import {defineField, defineType} from 'sanity'
import {PlayIcon} from '@sanity/icons/Play'
import {imageField} from '../util/image'
import {isYoutubeId} from '../../shared/editorial/content'

export const videoType = defineType({
  name: 'video',
  title: 'Video',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'youtubeId',
      title: 'YouTube Video ID',
      type: 'string',
      description: 'The 11-character ID, e.g. M7lc1UVf-VE. Paste the ID only, not a URL.',
      validation: (r) =>
        r
          .required()
          .custom((value) => isYoutubeId(value) || 'Enter an 11-character YouTube video ID.'),
    }),
    defineField({name: 'description', type: 'text', rows: 3}),
    defineField({
      name: 'durationSeconds',
      title: 'Duration (seconds)',
      type: 'number',
      description: 'Optional. For 35 minutes 19 seconds, enter 2119.',
      validation: (r) =>
        r.custom(
          (value) =>
            value === undefined ||
            (typeof value === 'number' && Number.isInteger(value) && value >= 0) ||
            'Enter a nonnegative whole number of seconds.',
        ),
    }),
    defineField({
      ...imageField({name: 'thumbnail', title: 'Thumbnail'}, false),
      options: {hotspot: true},
      description: 'Upload independently of YouTube. Leave empty to use the YouTube thumbnail.',
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'youtubeId', media: 'thumbnail'}},
})

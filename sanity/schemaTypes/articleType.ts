import {defineField, defineType} from 'sanity'

import {imageField} from '@/util/image'

export const articleType = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    defineField({
      title: 'Title',
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      title: 'Slug',
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      title: 'Publish Date',
      name: 'publishDate',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      title: 'Deck',
      name: 'deck',
      type: 'string',
      description: 'Subtitle shown under the title.',
    }),
    defineField({
      title: 'Article Type',
      name: 'articleType',
      type: 'string',
      description: 'Optional label in the article index. Existing articles do not need a value.',
      options: {
        list: [
          {title: 'Review', value: 'review'},
          {title: 'Reflection', value: 'reflection'},
          {title: 'Interview', value: 'interview'},
        ],
      },
    }),
    defineField({
      title: 'Byline',
      name: 'byline',
      type: 'string',
      description: 'e.g. "Written by Mark Iosifescu" or "Scribble".',
    }),
    defineField(imageField({title: 'Hero Image', name: 'heroImage'}, false)),
    defineField({
      title: 'Article Index Hover Image',
      name: 'hoverOrientation',
      type: 'string',
      description: 'Choose how the hero image is cropped in the Read index.',
      initialValue: 'landscape',
      options: {
        layout: 'radio',
        list: [
          {title: 'Landscape (3:2)', value: 'landscape'},
          {title: 'Portrait (2:3)', value: 'portrait'},
        ],
      },
    }),
    defineField({
      title: 'Content',
      name: 'content',
      type: 'array',
      of: [
        {type: 'articleText'},
        {type: 'articleHeading'},
        {type: 'pullQuote'},
        {type: 'articleImage'},
        {type: 'imagePair'},
        {type: 'imageText'},
      ],
    }),
    defineField({
      title: 'Author',
      name: 'author',
      type: 'object',
      fields: [
        defineField({
          title: 'Name',
          name: 'name',
          type: 'string',
        }),
        defineField(imageField({title: 'Photo', name: 'photo'}, false)),
        defineField({
          title: 'Website',
          name: 'website',
          type: 'url',
        }),
        defineField({
          title: 'Bio',
          name: 'bio',
          type: 'array',
          of: [{type: 'block'}],
        }),
        defineField({
          title: 'Note',
          name: 'note',
          type: 'array',
          of: [{type: 'block'}],
          description: 'Optional note shown under the bio (e.g. a series credit).',
        }),
      ],
    }),
    defineField({
      title: 'Read More',
      name: 'readMore',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'article'}]}],
    }),
  ],
})

import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  canonicalId,
  validateFeaturedSelection,
  validatePreviewSource,
  type FeatureReference,
  type PreviewSource,
} from '../../shared/editorial/content'

type FeaturedEntry = FeatureReference & {previewMode?: 'image' | 'text'; previewQuote?: string}

function usesOpeningText(entry?: FeaturedEntry) {
  return entry?.previewMode === 'text' && !entry.previewQuote?.trim()
}

export const featuredArticleType = defineType({
  name: 'featuredArticle',
  title: 'Featured Article',
  type: 'object',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'article',
      type: 'reference',
      to: [{type: 'article'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'previewMode',
      title: 'Hover Preview',
      type: 'string',
      initialValue: 'text',
      options: {
        layout: 'radio',
        list: [
          {title: 'Text', value: 'text'},
          {title: 'Hero image', value: 'image'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'previewQuote',
      title: 'Preview Quote',
      type: 'text',
      rows: 4,
      description:
        'Enter the quote to show on hover or focus. Leave blank to use the article opening.',
      hidden: ({parent}) => parent?.previewMode !== 'text',
    }),
    defineField({
      name: 'previewWordCount',
      title: 'Preview Word Count',
      type: 'number',
      initialValue: 80,
      description:
        'Prepare the first 10–150 words for hover/focus. Cards ellipsize to fit; the full excerpt remains available to assistive technology.',
      hidden: ({parent}) => !usesOpeningText(parent),
      validation: (rule) =>
        rule.custom((value, {parent}) => {
          if (!usesOpeningText(parent as FeaturedEntry | undefined)) return true
          return typeof value === 'number' && Number.isInteger(value) && value >= 10 && value <= 150
            ? true
            : 'Choose a whole number from 10 to 150 words.'
        }),
    }),
  ],
  validation: (rule) =>
    rule.custom<FeaturedEntry>(async (value, context) => {
      if (!value?.article?._ref) return 'Select an article.'
      if (value.previewMode !== 'image' && value.previewMode !== 'text')
        return 'Choose an image or text preview.'
      const id = canonicalId(value.article._ref)
      try {
        const source = await context
          .getClient({apiVersion: '2024-01-01'})
          .fetch<PreviewSource | null>(
            `*[_id == $id][0]{
          heroImage{asset}, content[_type in ["articleText", "imageText"]]{_type, text}
        }`,
            {id},
            {perspective: 'published'},
          )
        if (!source) return 'Publish this article before featuring it.'
        if (value.previewMode === 'text' && value.previewQuote?.trim()) return true
        const valid = validatePreviewSource(value.previewMode, source)
        return valid === true ? true : `${valid} Publish the article changes before featuring it.`
      } catch {
        return 'Could not verify the article preview. Retry when connected.'
      }
    }),
  preview: {
    select: {
      title: 'article.title',
      mode: 'previewMode',
      quote: 'previewQuote',
      media: 'article.heroImage',
    },
    prepare: ({title, mode, quote, media}) => ({
      title: title || 'Select an article',
      subtitle: mode === 'image' ? 'Hero image preview' : quote?.trim() || 'Opening text preview',
      media,
    }),
  },
})

export const readPageType = defineType({
  name: 'readPage',
  title: 'Read Page',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Editorial'}),
    defineField({
      name: 'articleIndexTitle',
      title: 'Article Index Title',
      type: 'string',
      initialValue: 'Article Index',
    }),
    defineField({
      name: 'featuredArticles',
      title: 'Featured Articles',
      type: 'array',
      description:
        'Select three articles and drag to reorder. First is the lead; the other two appear below. Remaining published articles populate the year-filtered index automatically.',
      of: [defineArrayMember({type: 'featuredArticle'})],
      validation: (rule) =>
        rule.required().length(3).custom<FeatureReference[]>(validateFeaturedSelection),
    }),
  ],
  preview: {prepare: () => ({title: 'Read Page'})},
})

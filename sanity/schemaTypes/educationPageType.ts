import {defineArrayMember, defineField, defineType} from 'sanity'
import {programField} from '../util/program'
import {
  body,
  intro,
  listing,
  pillars,
  richText,
  slides,
  text,
  validateProjects,
} from './shared/educationFields'

const coLab = defineField({
  name: 'coLab',
  title: 'CoLab',
  group: 'coLab',
  type: 'object',
  validation: (r) => r.required(),
  fields: [
    text('title', 'Section title', 'CoLab'),
    intro,
    text('upcomingTitle', 'Upcoming heading', 'Upcoming Courses'),
    defineField({
      ...programField({name: 'program', title: 'CoLab program'}),
      type: 'reference',
      options: {filter: 'slug.current == "colab"'},
      validation: (r) => r.required(),
      description: 'Upcoming courses come from events in this program through their final session.',
    }),
    slides,
    text('pastTitle', 'Past courses heading', 'Selected Past Courses'),
    defineField({
      name: 'pastCourses',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'pastCourse',
          type: 'object',
          fields: [
            text('yearLabel', 'Year or range'),
            text('title'),
            text('teachers', 'Teaching artists'),
            defineField({
              name: 'href',
              title: 'Optional course link',
              type: 'url',
              validation: (r) => r.uri({allowRelative: true, scheme: ['https', 'http']}),
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'yearLabel'}},
        }),
      ],
    }),
  ],
})

const seoulArts = defineField({
  name: 'seoulArts',
  title: 'SeoulArts',
  group: 'seoulArts',
  type: 'object',
  validation: (r) => r.required(),
  fields: [
    text('title', 'Section title', 'SeoulArts'),
    intro,
    richText('mission'),
    pillars,
    text('projectsTitle', 'Projects heading', 'Featured Projects'),
    defineField({
      name: 'featuredProjects',
      type: 'array',
      validation: (r) => r.custom(validateProjects),
      of: [defineArrayMember({type: 'reference', to: [{type: 'project'}]})],
    }),
    ...['xLab', 'internships'].map((name) =>
      defineField({
        name,
        title: name === 'xLab' ? 'X-Lab' : 'Internships',
        type: 'object',
        validation: (r) => r.required(),
        fields: [text('title'), intro],
      }),
    ),
    text('telematicTitle', 'Courses heading', 'Telematic CultureHub Courses'),
    body('telematicDescription'),
    defineField({
      name: 'telematicCourses',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'telematicCourse',
          type: 'object',
          fields: [
            text('term'),
            text('years'),
            text('title'),
            text('cities'),
            defineField({name: 'partner', type: 'string'}),
            text('teachers'),
          ],
          preview: {select: {title: 'title', subtitle: 'years'}},
        }),
      ],
    }),
  ],
})

const higherEducation = defineField({
  name: 'higherEducation',
  group: 'higherEducation',
  type: 'object',
  validation: (r) => r.required(),
  fields: [
    text('title', 'Section title', 'Higher Education'),
    body('description'),
    text('collegeTitle', 'College heading', 'College Courses'),
    text('coursesTitle', 'Courses heading', 'Selected Past Courses'),
    listing('courses', 'Institution'),
    text('guestTitle', 'Guest teaching heading', 'Selected Guest Teaching'),
    listing('guestTeaching', 'Instructor and institution'),
    text('continuingTitle', 'Continuing education heading', 'Continuing Education'),
    richText('continuingDescription'),
    slides,
    text('workshopsTitle', 'Workshops heading', 'Selected Past Workshops'),
    listing('workshops', 'Instructor'),
  ],
})

export const educationPageType = defineType({
  name: 'educationPage',
  type: 'document',
  title: 'Education Page',
  groups: [
    {name: 'overview', default: true},
    {name: 'coLab', title: 'CoLab'},
    {name: 'seoulArts', title: 'SeoulArts'},
    {name: 'higherEducation'},
  ],
  fields: [
    {...text('heading', 'Page heading', 'Education'), group: 'overview'},
    {...body('introText'), group: 'overview'},
    coLab,
    seoulArts,
    higherEducation,
  ],
  preview: {prepare: () => ({title: 'Education Page'})},
})

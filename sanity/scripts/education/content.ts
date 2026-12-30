// Original fills from erOB5ZYdcXZ27cukPYrfZr. Keep the selected pillar photos, not their dimmed previews.
export const photos = {
  colab: [
    '4702:7034',
    'c4758c00f02cf6c03fc791c2b0d16d68f0b02f0c',
    'Young artists performing together under green and purple stage lights',
  ],
  seoul: [
    '5111:887',
    '5a42f62719bea1124cac7cb56ebf118ecc5a76a3',
    'The SeoulArts campus in Ansan at dusk',
  ],
  lab: [
    '5111:893',
    '59bbdc20fbca65eed2e272fca17787507fe04930',
    'Students experimenting with light and projections around a table',
  ],
  interns: [
    '5111:910',
    '6d24a0721ada72314bcd461581f7e39e4b5b83fa',
    'A visitor silhouetted against a wall of colorful lights',
  ],
  global: [
    '4982:2008',
    '38c006556085067b8879ee50333702a6265e5765',
    'A performance combining live movement and a panoramic video projection',
  ],
  collaboration: [
    '4982:2136',
    '94970706785b813eea6c77174c47ceeafa929cbd',
    'Students collaborating outdoors on a rooftop',
  ],
  forms: [
    '4982:2146',
    '0efefa21c4808f32879a816bc1755f8bb3412f33',
    'Figures near a bright orange plume in a digital environment',
  ],
  convergence: [
    '4986:2156',
    '633e3838907e8c1349222cb72e10e366a8b8fc7b',
    'Performers surrounded by large-scale immersive projections',
  ],
  ecology: [
    '4986:2166',
    '4958ba1ed2ec1d81c39909f7696d364013c50114',
    'A group reaching toward flowering trees',
  ],
  cinema: [
    '5011:9798',
    '75d6ec0a4bf440170526da1a8559fdf5a697c5e7',
    'Artists experimenting with shadow and projection in Expanded Cinema',
  ],
  hydra: [
    '5011:9803',
    '84b2ccfe7ed047f17f91f8c1806597b43d704475',
    'Participants looking at live-coded Hydra visuals',
  ],
  cyanotype: [
    '5011:9818',
    '85f83c6caa8d601afe0e0e7752d570673d597793',
    'Participants making cyanotypes under violet lights',
  ],
  slime: [
    '5011:9825',
    '8faa8ab3e500530f583cdd97b6c53728de1fd710',
    'Hands working on an experiment in Slime Tech Lab',
  ],
  world: [
    'I5020:11701;5020:11695',
    'cf1641bbd1e5a123ab1c901376ffaab984a5aba1',
    'Blurred figures in vivid pink and purple light during My World and yours',
  ],
  loops: [
    'I5020:11706;5020:11695',
    '7181737ff182a8cf2e7abcc45865a872db84d21d',
    'A laptop, yarn and electronic instruments at Loops && Loops',
  ],
  ai: [
    'I5020:11728;5020:11695',
    'a75ca8d4b175b0b4922e6caa0d067b5949bceea0',
    'Students working side by side at laptops during Whose AI?',
  ],
  signal: [
    'I5020:11717;5020:11695',
    '9bdc71ec506d3702be837ba654c378eb65102f87',
    'FARBEON working with students under pink stage lighting',
  ],
  worlds: [
    'I5055:1201;5020:11695',
    'b227643448bda525526e8a6b784caa02a119973c',
    'Participants seated in a room filled with a digital landscape',
  ],
} as const

type Slot = keyof typeof photos
export type ResolvedEducationAssets = {
  programId: string
  projectIds: string[]
  images: Record<string, string>
}
const crops: Partial<Record<Slot, number[]>> = {
  interns: [0.27167, 0, 0.12406, 0],
  signal: [0, 0.22281, 0, 0.02701],
  worlds: [0, 0.02291, 0, 0.22718],
}
const reference = (_ref: string) => ({_type: 'reference' as const, _ref})
const span = (text: string, ...marks: string[]) => ({_type: 'span', text, marks})
const block = (children: ReturnType<typeof span>[], markDefs: object[] = []) => [
  {
    _type: 'block',
    _key: 'paragraph',
    style: 'normal',
    markDefs,
    children: children.map((child, i) => ({...child, _key: `text${i}`})),
  },
]
const listing = (rows: string[][]) =>
  rows.map(([title, credit], i) => ({_type: 'educationListing', _key: `row${i}`, title, credit}))

export function buildEducationDocument({programId, projectIds, images}: ResolvedEducationAssets) {
  function image(slot: Slot, credits?: string) {
    if (!images[slot]) throw new Error(`Missing image: ${slot}`)
    const [left, top, right, bottom] = crops[slot] ?? [0, 0, 0, 0]
    return {
      _type: 'image',
      asset: reference(images[slot]),
      alt: photos[slot][2],
      credits,
      crop: {_type: 'sanity.imageCrop', left, top, right, bottom},
      hotspot: {
        _type: 'sanity.imageHotspot',
        x: (1 + left - right) / 2,
        y: (1 + top - bottom) / 2,
        width: 1 - left - right,
        height: 1 - top - bottom,
      },
    }
  }
  const slide = (slot: Slot, caption: string, credits?: string) => ({
    _type: 'educationSlide',
    _key: slot,
    caption,
    image: image(slot, credits),
  })
  const pillar = (slot: Slot, label: string) => ({
    _type: 'educationPillar',
    _key: slot,
    label,
    image: image(slot),
  })
  const intro = (slot: Slot, lead: string, body: string) => ({
    _type: 'object',
    image: image(slot),
    lead,
    body,
  })
  return {
    _id: 'educationPage',
    _type: 'educationPage',
    heading: 'Education',
    introText:
      'Teaching and learning is an integral part of the creative ecosystem at CultureHub. Through semester-long classes, workshops, internships, and cultural exchanges, CultureHub creates opportunities for artists and students to collaborate and experiment with new forms.',
    coLab: {
      _type: 'object',
      title: 'CoLab',
      upcomingTitle: 'Upcoming Courses',
      program: reference(programId),
      intro: intro(
        'colab',
        'A free art & technology workshops for the next generation.',
        'Every summer, CultureHub artists lead free, weeklong art & technology workshops for young artists ages 14-20. CoLab students learn how to integrate technical skills with their artistic process through hands-on experimentation and project-based collaboration.',
      ),
      slides: [
        slide('world', 'My World and yours with cat mahari and MORAKANA.', 'Photo by Lîvia Sá'),
        slide('loops', 'Loops && Loops, with Helen Lin, and Yu Lee.', 'Photo by ji Hoon Kim'),
        slide('ai', 'Whose AI? Taught by Carrie Sijia Wang.', 'Photo by Lîvia Sá'),
        slide('signal', 'Story and Signal with FARBEON', 'Photo by Ji Hoon Kim'),
        slide(
          'worlds',
          'Our 3D Worlds, Our 3D Objects with Blair Simmons & Molly Ritmiller.',
          'Photo by Marina Orente',
        ),
      ],
      pastTitle: 'Selected Past Courses',
      pastCourses: [
        ['2026', 'Loops && Loops', 'Helen Lin & Yu Lee'],
        ['2026', 'Story & Signal', 'FARBEON'],
        ['2024-2025', 'Whose AI', 'Carrie Sijia Wang'],
        ['2023', 'My world and yours', 'cat mahari & MORAKANA'],
        ['2021', 'Embodied Technologies', 'Yo-Yo Lin'],
        ['2020', 'Stop Motion Self-Portraiture', 'Kameron Neal'],
        ['2019', 'Experiments in Sound', 'Ari Melenciano'],
        ['2018', 'Our 3D Worlds, Our 3D Objects', 'Blair Simmons & Molly Ritmiller'],
        ['2017', 'Hack the Planet', 'Marc Abi Samra & CB Goodman'],
        ['2016', 'Future City', 'Ayodamola Okunseinde'],
        ['2015', 'Identity Lab', 'Lisa Parra & Jesse Ricke'],
        ['2014', 'Machinima Studio', 'Sigrid Gilmer & Chris Burke'],
        ['2013', 'Kinect_hacks', 'Nick Fox-Gieg & Baba Israel'],
      ].map(([yearLabel, title, teachers], i) => ({
        _key: `course${i}`,
        _type: 'pastCourse',
        yearLabel,
        title,
        teachers,
      })),
    },
    seoulArts: {
      _type: 'object',
      title: 'SeoulArts',
      intro: intro(
        'seoul',
        'Founded in 1962, The Seoul Institute of the Arts is a leading arts institution in Korea.',
        'Located in the city of Ansan, South Korea, with a satellite campus located in Namsan, downtown Seoul. SeoulArts is a driving force in the Korean art and culture scene and has nurtured many notable artists working across film, theater, music, and more.',
      ),
      mission: block([
        span('Through our ongoing partnership, CultureHub helps SeoulArts pursue the '),
        span('five pillars', 'em'),
        span(' of its educational and artistic mission:'),
      ]),
      pillars: [
        pillar('global', 'Art in a Global Context'),
        pillar('collaboration', 'Interdisciplinary Collaboration'),
        pillar('forms', 'Development of New Forms'),
        pillar('convergence', 'Convergence of Art, Technology, and Science'),
        pillar('ecology', 'Ecology and Sustainability'),
      ],
      projectsTitle: 'Featured Projects',
      featuredProjects: projectIds.map((id, i) => ({...reference(id), _key: `project${i}`})),
      xLab: {
        _type: 'object',
        title: 'X-Lab',
        intro: intro(
          'lab',
          'X-Lab is a Master’s Degree Program that prepares students for a career on the global stage.',
          'With a focus on interdisciplinary artmaking and emerging technology, CultureHub hosts cultural exchanges in Los Angeles and New York. These intensives provide mentorship, technical training, and opportunities for students to share their work with international audiences.',
        ),
      },
      internships: {
        _type: 'object',
        title: 'Internships',
        intro: intro(
          'interns',
          'Every year, CultureHub hosts undergraduate interns from SeoulArts.',
          'Interns are immersed in the cultural scenes in New York and Los Angeles, take English classes, and contribute to projects, gaining practical work experience on creative productions. CultureHub also partners with arts organizations who host interns. Partners include: Harvestworks, Mabou Mines, Ukraine Museum, High Desert Soundings.',
        ),
      },
      telematicTitle: 'Telematic CultureHub Courses',
      telematicDescription:
        'CultureHub has been teaching semester-long courses since 2009, connecting professors, teaching artists, and students between New York, Los Angeles, and Seoul.',
      telematicCourses: [
        [
          'Fall',
          '2024-2026',
          'Acting with Technology',
          'New York ↔ Ansan',
          'Ji Young Kim, Baek Yujin, Sangmin Chae, Billy Clark',
        ],
        [
          'Fall',
          '2017-2025',
          'Non-Linear Storytelling',
          'New York ↔ Ansan',
          'Billy Clark, Jason Trucco, Soh Jae Young',
        ],
        [
          'Fall',
          '2012',
          'A Comparative Study of Cultural Influences on Art Making',
          'New York ↔ Ansan',
          'Tay Yoo',
          'Cal Arts',
        ],
        [
          'Fall',
          '2023,2026',
          'Global Studio',
          'Toronto ↔ Los Angeles ↔ Ansan',
          'Andrea Paciotto, Jeonghyeon Joo',
          'SeoulArts-Ryerson University',
        ],
        [
          'Fall',
          '2014-2015',
          'Live Feed Projection Workshop - Puppetry and Models',
          'New York ↔ Ansan',
          'Tom Lee, Jeanette Yew, Josh Rice, Eunjee Lee, Kwang Jib Kim',
          'Sarah Lawrence College',
        ],
        [
          'Spring',
          '2011-2015',
          'Actor as Creator',
          'New York ↔ Ansan',
          'Soh Jae Young, Billy Clark',
        ],
      ].map(([term, years, title, cities, teachers, partner], i) => ({
        _type: 'telematicCourse',
        _key: `telematic${i}`,
        term,
        years,
        title,
        cities,
        teachers,
        partner,
      })),
    },
    higherEducation: {
      _type: 'object',
      title: 'Higher Education',
      description:
        'In collaboration with artists and institutions in our network, CultureHub hosts semester-long courses in performance and media arts. Taking advantage of our studio’s unique affordances, students learn the skills, techniques, and concepts of producing time-based new media work.',
      collegeTitle: 'College Courses',
      coursesTitle: 'Selected Past Courses',
      courses: listing([
        ['IRL/URL: Performing Hybrid Systems', 'NYU Collaborative Arts, IMA Tisch'],
        ['Experiments in Networked Performance', 'SFPC'],
      ]),
      guestTitle: 'Selected Guest Teaching',
      guestTeaching: listing([
        ['Movement', 'Jade Charon, Hunter College'],
        [
          'Movement in a Mediated Environment',
          'maura nguyễn donohue, Darvejon Jones, Hunter College',
        ],
        ['Making Dance: Space, Place and Technology', 'Leslie Satin, NYU Gallatin'],
      ]),
      continuingTitle: 'Continuing Education',
      continuingDescription: block(
        [
          span(
            'Artists in the CultureHub network teach workshops to the general public that offer a window into their creative practice, teach technical skills, and build community around emerging forms. If you’re interested in collaborating with CultureHub to teach a class, or you have an idea for a workshop, reach out to ',
          ),
          span('info@culturehub.org', 'email'),
          span('.'),
        ],
        [{_type: 'link', _key: 'email', href: 'mailto:info@culturehub.org'}],
      ),
      slides: [
        slide('cinema', 'Expanded Cinema with Livia Sa.', 'Photo by Dohyeong Kim'),
        slide('hydra', 'Hydra Workshop with Olivia Jack.', 'Photo by Junhee Woo'),
        slide('cyanotype', 'Sculpting Light with Cyanotype with Ella Barnes.', 'Photo by Lîvia Sá'),
        slide('slime', 'Slime Tech Lab with Ashley Jane Lewis and Ayo Okunseinde'),
      ],
      workshopsTitle: 'Selected Past Workshops',
      workshops: listing([
        ['Sculpting Light with Cyanotype', 'Ella Barnes'],
        ['Expanded Cinema', 'Lívia Sá'],
        ['Dismantling', 'Blair Simmons and Cyd Cipolla'],
        ['Flowering a Computer', 'Chia Amisola'],
        ['Mappathon™', 'CHiKA'],
      ]),
    },
  }
}

/** The CV. Dates are year and month, so that the timeline can be drawn from them. */
export interface Period {
  from: string
  /** Left out while it is still going on. */
  to?: string
}

export interface Job extends Period {
  title: string
  company: string
  place: string
  partTime?: boolean
  points: string[]
  stack?: string[]
}

export interface Study extends Period {
  title: string
  school: string
  place: string
  note?: string
}

export const experience: Job[] = [
  {
    title: 'Frontend Developer',
    company: 'NAV IT',
    place: 'Oslo',
    from: '2024-07',
    points: [
      'I work in Team Min side, a cross-functional platform team behind the microfrontends and notifications on nav.no.',
      'I maintain and develop the shared products Utbetalinger (Payments) and Dokumenter (Documents) for logged-in users.',
    ],
    stack: ['Astro', 'TypeScript', 'Kotlin', 'Kafka'],
  },
  {
    title: 'Summer Intern',
    company: 'NAV IT',
    place: 'Oslo',
    from: '2023-06',
    to: '2023-08',
    points: [
      'I led the planning, design, and development of an internal registration app that replaced manual processes.',
      'It is now NAV’s primary platform for internal events.',
    ],
    stack: ['Next.js', 'Kotlin/Ktor', 'PostgreSQL'],
  },
  {
    title: 'Digital Accessibility Consultant',
    company: 'TV 2 Skole',
    place: 'Hybrid',
    from: '2023-03',
    to: '2024-06',
    partTime: true,
    points: [
      'I advised Elevkanalen on accessibility, finding problems and fixing them to WCAG and EN 301 549.',
      'I took part in planning and ran user and accessibility testing for external clients, including DNB and Designit.',
      'I designed accessibility tests, ran them with users, and turned the findings into concrete recommendations.',
    ],
  },
  {
    title: 'Leader, Musikkom',
    company: 'NTNU, EMIL student association',
    place: 'Trondheim',
    from: '2019-01',
    to: '2021-08',
    points: [
      'Musikkom is the music committee in EMIL, NTNU’s student association for Energy and Environment, for students who want to keep playing alongside their studies.',
      'Leading it taught me collaboration and communication, and what it means to take responsibility for a group.',
    ],
  },
]

export const education: Study[] = [
  {
    title: 'Erasmus+ Exchange',
    school: 'RWTH Aachen University',
    place: 'Aachen, Germany',
    from: '2021-08',
    to: '2022-06',
  },
  {
    title: 'Computer Science, 5-year Master’s Programme',
    school: 'NTNU',
    place: 'Trondheim, Norway',
    from: '2019-08',
    to: '2024-06',
    note: 'Specialisation: Software Systems',
  },
  {
    title: 'Energy and Environment, 5-year Master’s Programme',
    school: 'NTNU',
    place: 'Trondheim, Norway',
    from: '2018-08',
    to: '2019-06',
  },
  {
    title: 'Upper Secondary School',
    school: 'Lillestrøm videregående skole',
    place: 'Lillestrøm, Norway',
    from: '2014-08',
    to: '2017-06',
  },
]

export const skills = [
  'Astro',
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'CSS/SCSS',
  'Tailwind CSS',
  'DevOps',
  'Starlight',
  'Kotlin',
  'Java',
  'Agile teamwork',
  'WCAG',
]

/** Proficiency out of five. */
export const languages = [
  { name: 'Norwegian', level: 5 },
  { name: 'English', level: 5 },
  { name: 'Persian', level: 5 },
  { name: 'German', level: 2 },
]

export const interests = ['Music', 'Cosmology', 'Technology']

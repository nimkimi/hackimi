import { site } from '../content/site'

const person = `${site.url}/#person`

/** On every page: who the site is about. */
export const siteData = [
  {
    '@type': 'Person',
    '@id': person,
    name: site.name,
    url: site.url,
    jobTitle: site.role,
    worksFor: { '@type': 'Organization', name: site.employer },
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.country },
    email: `mailto:${site.email}`,
    image: `${site.url}/bigSmile.JPEG`,
    sameAs: [site.github, site.linkedin, site.orcid],
  },
  { '@type': 'WebSite', name: site.name, url: site.url, publisher: { '@id': person } },
]

export const profileData = { '@type': 'ProfilePage', url: `${site.url}/about`, mainEntity: { '@id': person } }

export const breadcrumbData = (title: string, slug: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    ['Home', ''],
    ['Work', '/work'],
    [title, `/work/${slug}`],
  ].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })),
})

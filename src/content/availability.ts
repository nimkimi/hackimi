/**
 * Everything the site says about looking for work, and the only place it says it.
 * Set `open` to false and every page stops saying it.
 */
const open = true

export const availability = open
  ? {
      short: 'Open to new roles.',
      heading: 'I’m open to new roles.',
      lead: 'If you need engineering and design taste in the same person, write to me.',
      contact:
        'Open to new roles and collaborations. Have a question about my work, or a team I’d be a fit for? Drop a line. I read everything and reply.',
    }
  : {
      short: '',
      heading: 'Write to me.',
      lead: 'Have a question about my work? I read everything and reply.',
      contact: 'Have a question about my work? Drop a line. I read everything and reply.',
    }

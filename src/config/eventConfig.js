/**
 * CODEHUNT 2027 — single source of truth for event content.
 *
 * Unconfirmed values are intentionally null / "" / [].
 * Components render a "TO BE DECLASSIFIED" state for anything empty,
 * so the site stays truthful until real details are confirmed.
 * Update values here only — no component edits needed.
 */

// Paste the real links here once available (must be https://).
export const UNSTOP_REGISTRATION_URL = ''
export const WHATSAPP_GROUP_URL = ''

export const eventConfig = {
  name: 'CODEHUNT',
  edition: '2027',
  organizer: 'IEEE SPIT',
  theme: 'MISSION IMPOSSIBLE',
  tagline: 'CRACK THE CODE. FOLLOW THE CLUES.',

  // Confirmed.
  date: {
    iso: '2027-01-22',
    display: '22 JANUARY 2027',
  },

  // Unconfirmed — leave null until announced.
  timing: null, // e.g. '09:00 AM – 05:00 PM IST'
  reportingTime: null, // e.g. '08:30 AM IST'
  registrationDeadline: null, // e.g. '15 JANUARY 2027'
  venue: null, // e.g. 'Sardar Patel Institute of Technology, Mumbai'
  prizePool: null, // e.g. '₹50,000'
  teamSize: null, // e.g. '2–4 members'
  eligibility: null, // e.g. 'Open to all undergraduate students'

  links: {
    unstop: UNSTOP_REGISTRATION_URL,
    whatsapp: WHATSAPP_GROUP_URL,
  },

  briefing: {
    summary:
      'CodeHunt is a coding-based treasure hunt. Every clue hides a problem; every solved problem reveals the next objective. Think like an engineer, move like an agent.',
    objectives: [
      { code: '01', title: 'Receive clues', text: 'Your team is handed an encrypted lead.' },
      { code: '02', title: 'Solve challenges', text: 'Crack programming problems to decode it.' },
      { code: '03', title: 'Discover objectives', text: 'Decoded answers point to locations and targets.' },
      { code: '04', title: 'Follow the trail', text: 'Each find unlocks the next clue in the chain.' },
      { code: '05', title: 'Complete the mission', text: 'Progress through every stage before time runs out.' },
    ],
  },

  /**
   * Rounds — based on the previous edition's rulebook.
   * Set `confirmed: true` once verified for 2027.
   */
  operations: [
    {
      code: 'OP-01',
      title: 'Field Recon',
      kind: 'Campus clue-solving',
      text: 'Teams decode clues to discover locations across campus. Each location reveals the next lead.',
      icon: 'map',
      confirmed: false,
    },
    {
      code: 'OP-02',
      title: 'Terminal Breach',
      kind: 'Programming challenges',
      text: 'Teams report to assigned computer labs and solve programming challenges against the clock.',
      icon: 'terminal',
      confirmed: false,
    },
  ],

  /** Tracks — e.g. { code: 'T-01', title: 'First Year', text: '...' } */
  tracks: [],

  /** Rules — plain strings, e.g. 'Teams must carry valid college ID.' */
  rules: [],

  /** Timeline — only confirmed entries. `time: null` renders as TBA. */
  timeline: [
    { label: 'Registrations open', date: null, time: null },
    { label: 'Registration deadline', date: null, time: null },
    { label: 'Mission day', date: '22 JAN 2027', time: null, primary: true },
  ],

  /** Rewards — e.g. { rank: '01', title: 'Winner', amount: '₹20,000' } */
  rewards: [],

  /** Committee — fill name/role/photo (path in /public). Empty = placeholder card. */
  committee: [
    { name: '', role: '', photo: '' },
    { name: '', role: '', photo: '' },
    { name: '', role: '', photo: '' },
    { name: '', role: '', photo: '' },
  ],

  contact: {
    email: '', // e.g. 'ieee@spit.ac.in'
    instagram: '', // full https URL
  },
}

/** Returns the URL only if it is a valid https link; otherwise null. */
export function safeHttpsUrl(value) {
  if (!value || typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

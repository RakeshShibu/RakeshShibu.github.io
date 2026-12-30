/** The last stop on the skills page: one click followed through the whole stack. */
export const REQUEST_FLOW = {
  heading: 'One click, start to finish',
  labels: ['Screen', 'Service', 'Database'],
  /** Places in SKILLS of the three logos: Angular, Python and PostgreSQL. */
  skillIndexes: [0, 8, 11],
  /** Places in SKILLS of the small logos under each label. */
  toolIndexes: [
    [1, 2, 4, 5, 7, 3, 6],
    [9, 10],
    [13, 12],
  ],
  /** One per step: click, service, database, answer, result. */
  captions: [
    'Someone clicks on a screen built with Angular.',
    'Python takes the request in and passes it on.',
    'PostgreSQL checks the rules and keeps the record.',
    'Python sends the answer back.',
    'The screen shows the result.',
  ],
} as const;

// The small middle track offsets row divisions without creating narrow cards.
// Each keys array follows the visual reading order, including spanning tiles.
const offsetRows = 'minmax(0,1fr) minmax(0,.16fr) minmax(0,1fr)';

export const tabletPages = [
  {
    keys: ['g2-jennifer', 'capterra-martin', 'capterra-sandy-approval', 'capterra-kimone'],
    tracks: offsetRows,
    areas: '"a b b" "c d d"',
  },
  {
    keys: ['g2-brian', 'capterra-shri', 'capterra-amanda-notes', 'report-outages'],
    tracks: 'minmax(0,1.04fr) minmax(0,.12fr) minmax(0,.95fr)',
    areas: '"a a b" "c d d"',
  },
  {
    keys: ['capterra-micki', 'capterra-koustav', 'g2-amy', 'g2-karen'],
    tracks: 'minmax(0,1.12fr) minmax(0,1fr)',
    areas: '"a b" "c d"',
  },
  {
    keys: ['capterra-heather-c', 'g2-dawn', 'g2-heather', 'capterra-tanisha'],
    tracks: offsetRows,
    areas: '"a a b" "c d d"',
  },
  {
    keys: ['g2-sheila', 'capterra-dana', 'capterra-kiera', 'g2-jane'],
    tracks: 'minmax(0,1fr) minmax(0,.1fr) minmax(0,1fr)',
    areas: '"a a b" "c d d"',
  },
  {
    keys: ['g2-catherine', 'capterra-kelly', 'g2-angie', 'capterra-mark-r'],
    tracks: 'repeat(2,minmax(0,1fr))',
    areas: '"a b" "c d"',
  },
  {
    keys: ['capterra-marc', 'capterra-noorul', 'capterra-karl', 'capterra-tabitha'],
    tracks: 'minmax(0,.86fr) minmax(0,.1fr) minmax(0,.9fr)',
    areas: '"a a b" "c d d"',
  },
  {
    keys: ['g2-christopher', 'capterra-patrick', 'capterra-greg', 'g2-oscar', 'reddit-kyach'],
    tracks: 'repeat(2,minmax(0,1fr))',
    areas: '"a a" "b c" "d e"',
  },
];

export const desktopPages = [
  {
    // The opening pair gets a longer line for the account of the shift and
    // the explanation of carrier allocation. Three shorter objections follow.
    keys: ['g2-jennifer', 'capterra-martin', 'capterra-sandy-approval', 'capterra-kimone', 'capterra-tanisha'],
    tracks: 'minmax(0,28fr) minmax(0,15fr) minmax(0,19fr) minmax(0,38fr)',
    areas: '"a a b b" "c d d e"',
  },
  {
    keys: ['g2-brian', 'capterra-shri', 'report-outages', 'capterra-amanda-notes'],
    tracks: 'minmax(0,1fr) minmax(0,.85fr) minmax(0,1.12fr)',
    areas: '"a b b" "a c d"',
  },
  {
    keys: ['capterra-koustav', 'g2-amy', 'g2-karen', 'capterra-karl'],
    tracks: 'minmax(0,1.12fr) minmax(0,1fr)',
    areas: '"a b" "c d"',
  },
  {
    keys: ['g2-sheila', 'g2-jane', 'g2-dawn', 'g2-heather'],
    tracks: 'minmax(0,1fr) minmax(0,.15fr) minmax(0,1fr)',
    areas: '"a b b" "c c d"',
  },
  {
    keys: ['capterra-kiera', 'capterra-dana', 'g2-christopher', 'capterra-greg'],
    tracks: 'minmax(0,.92fr) minmax(0,.1fr) minmax(0,.95fr)',
    areas: '"a b b" "c c d"',
  },
  {
    keys: ['capterra-micki', 'capterra-kelly', 'capterra-marc', 'capterra-patrick'],
    tracks: 'minmax(0,1.02fr) minmax(0,.1fr) minmax(0,.86fr)',
    areas: '"a b b" "c c d"',
  },
  {
    keys: ['g2-catherine', 'g2-angie', 'capterra-mark-r', 'capterra-tabitha'],
    tracks: 'minmax(0,1fr) minmax(0,.88fr) minmax(0,.95fr)',
    areas: '"a b b" "a c d"',
  },
  {
    keys: ['capterra-heather-c', 'capterra-noorul', 'g2-oscar', 'reddit-kyach'],
    tracks: 'minmax(0,1.05fr) minmax(0,.17fr) minmax(0,.97fr)',
    areas: '"a a b" "c d d"',
  },
];

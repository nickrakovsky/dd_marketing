// The same 33 sources appear once per sequence. Each pair is composed for the
// space its attribution, quote and rating occupy at that phone width. Three
// brief accounts share one full-width stack in each edition.
const stack = (...keys: [string, string] | [string, string, string]) => ({
  keys,
  tracks: 'minmax(0, 1fr)',
  areas: keys.length === 3 ? '"a" "b" "c"' : '"a" "b"',
});

export const smallPhonePages = [
  stack('g2-jennifer', 'g2-amy'),
  stack('capterra-sandy-approval', 'capterra-martin'),
  stack('g2-brian', 'g2-christopher'),
  stack('capterra-shri', 'report-outages'),
  stack('capterra-koustav', 'capterra-kimone'),
  stack('capterra-amanda-notes', 'g2-angie'),
  stack('g2-sheila', 'capterra-tanisha'),
  stack('g2-jane', 'capterra-karl'),
  stack('capterra-micki', 'capterra-greg'),
  stack('g2-karen', 'capterra-mark-r'),
  stack('capterra-kiera', 'capterra-marc'),
  stack('g2-dawn', 'capterra-dana'),
  stack('capterra-heather-c', 'capterra-noorul'),
  stack('g2-catherine', 'capterra-patrick'),
  stack('capterra-kelly', 'g2-oscar'),
  stack('g2-heather', 'capterra-tabitha', 'reddit-kyach'),
];

export const phonePages = [
  stack('g2-jennifer', 'capterra-martin'),
  stack('capterra-shri', 'g2-heather'),
  stack('g2-brian', 'capterra-greg'),
  stack('capterra-koustav', 'report-outages'),
  stack('g2-amy', 'capterra-sandy-approval'),
  stack('capterra-kimone', 'g2-jane'),
  stack('capterra-amanda-notes', 'g2-angie'),
  stack('capterra-tanisha', 'g2-karen'),
  stack('g2-sheila', 'capterra-mark-r'),
  stack('capterra-micki', 'reddit-kyach'),
  stack('capterra-kelly', 'capterra-tabitha'),
  stack('g2-dawn', 'capterra-heather-c'),
  stack('capterra-kiera', 'capterra-noorul'),
  stack('g2-christopher', 'capterra-karl', 'g2-oscar'),
  stack('g2-catherine', 'capterra-patrick'),
  stack('capterra-dana', 'capterra-marc'),
];

export const widePhonePages = [
  stack('g2-jennifer', 'capterra-micki'),
  stack('capterra-martin', 'capterra-kimone'),
  stack('g2-brian', 'g2-heather'),
  stack('capterra-shri', 'report-outages'),
  stack('capterra-koustav', 'capterra-tabitha'),
  stack('g2-amy', 'capterra-mark-r'),
  stack('capterra-amanda-notes', 'capterra-noorul'),
  stack('g2-sheila', 'capterra-tanisha'),
  stack('g2-jane', 'capterra-karl'),
  stack('capterra-heather-c', 'g2-christopher'),
  stack('capterra-kiera', 'g2-angie'),
  stack('g2-karen', 'capterra-marc'),
  stack('capterra-sandy-approval', 'capterra-patrick', 'reddit-kyach'),
  stack('g2-dawn', 'capterra-dana'),
  stack('g2-catherine', 'capterra-greg'),
  stack('capterra-kelly', 'g2-oscar'),
];

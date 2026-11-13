// Pages of the bible, in sidebar order.
window.BOPIS = window.BOPIS || {};
BOPIS.updated = '2026-11-13';
BOPIS.phase = 'Prototype';
BOPIS.groups = [
  { id: 'start',   title: '' },
  { id: 'design',  title: 'The game' },
  { id: 'build',   title: 'Making it' },
  { id: 'records', title: 'Records' },
];
BOPIS.pages = [
  { id: 'index',     group: 'start',   color: 'red',     file: 'index.html',     title: 'Overview',        blurb: 'What BOPIS is and what happens next.' },
  { id: 'game',      group: 'design',  color: 'orange',  file: 'game.html',      title: 'Game',            blurb: 'The pitch, the job, the pressure and the controls.' },
  { id: 'store',     group: 'design',  color: 'yellow',  file: 'store.html',     title: 'Store',           blurb: 'The setting, the building and the floor plan.' },
  { id: 'toys',      group: 'design',  color: 'teal',    file: 'toys.html',      title: 'Toys',            blurb: 'Departments, centerpieces and brands.' },
  { id: 'people',    group: 'design',  color: 'green',   file: 'people.html',    title: 'People & Story',  blurb: 'The cast and Week One.' },
  { id: 'look',      group: 'design',  color: 'cyan',    file: 'look.html',      title: 'Look & Sound',    blurb: 'Art style, specs, voices and music.' },
  { id: 'build',     group: 'build',   color: 'steel',   file: 'build.html',     title: 'Tech & Pipeline', blurb: 'How the game runs and how assets get made.' },
  { id: 'plan',      group: 'build',   color: 'olive',   file: 'plan.html',      title: 'Plan',            blurb: 'Milestones, tasks and risks.' },
  { id: 'questions', group: 'records', color: 'red',     file: 'questions.html', title: 'Open Questions',  blurb: 'Everything still to decide, in one list.' },
  { id: 'changes',   group: 'records', color: 'violet',  file: 'changes.html',   title: 'Change Log',      blurb: 'Every edit you make on the published bible, until Claude applies it.' },
  { id: 'decisions', group: 'records', color: 'tan',     file: 'decisions.html', title: 'Decision Log',    blurb: 'Every decision so far, numbered and dated.' },
  { id: 'craft',     group: 'records', color: 'brass',   file: 'craft.html',     title: 'Reference',       blurb: 'Techniques, retail terms, package types and the props checklist. Ideas, not decisions.' },
];

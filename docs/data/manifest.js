// Pages of the bible, in sidebar order.
window.BOPIS = window.BOPIS || {};
BOPIS.updated = '2026-11-13';
BOPIS.phase = 'Pre-production';
BOPIS.groups = [
  { id: 'start',   title: '' },
  { id: 'design',  title: 'Game design' },
  { id: 'look',    title: 'Art & audio' },
  { id: 'build',   title: 'Production' },
  { id: 'records', title: 'Records' },
  { id: 'ref',     title: 'Reference' },
];
BOPIS.pages = [
  { id: 'index',      group: 'start',   color: 'red',     file: 'index.html',      title: 'Overview',          blurb: 'What BOPIS is, where the bible stands, and what to decide next.' },
  { id: 'pitch',      group: 'design',  color: 'red',     file: 'pitch.html',      title: 'Pitch',             blurb: 'The fantasy, the name, the pillars.' },
  { id: 'design',     group: 'design',  color: 'orange',  file: 'design.html',     title: 'Gameplay',          blurb: 'Core loop, the device, shifts and systems.' },
  { id: 'world',      group: 'design',  color: 'yellow',  file: 'world.html',      title: 'World & Store',     blurb: 'The store, its setting and its tech level.' },
  { id: 'toys',       group: 'design',  color: 'teal',    file: 'toys.html',       title: 'Toys & Departments', blurb: 'The toy idea pool, proposed departments and big displays.' },
  { id: 'cast',       group: 'design',  color: 'green',   file: 'cast.html',       title: 'Characters',        blurb: 'Who works and shops here, and how faces work.' },
  { id: 'story',      group: 'design',  color: 'violet',  file: 'story.html',      title: 'Story',             blurb: 'Week One: format, structure and the cliffhanger.' },
  { id: 'layout',     group: 'design',  color: 'magenta', file: 'layout.html',     title: 'Store Layout',      blurb: 'Areas of the store, wayfinding and the floor plan.' },
  { id: 'art',        group: 'look',    color: 'cyan',    file: 'art.html',        title: 'Art Direction',     blurb: 'Style, color, shape and specs.' },
  { id: 'audio',      group: 'look',    color: 'blue',    file: 'audio.html',      title: 'Audio',             blurb: 'Voices, music and sound.' },
  { id: 'tech',       group: 'build',   color: 'steel',   file: 'tech.html',       title: 'Technical Design',  blurb: 'Web game architecture, performance budgets and simulation.' },
  { id: 'pipeline',   group: 'build',   color: 'rust',    file: 'pipeline.html',   title: 'Pipeline & Tools',  blurb: 'How products and other assets get made.' },
  { id: 'production', group: 'build',   color: 'olive',   file: 'production.html', title: 'Production Plan',   blurb: 'Milestones, tasks and risks.' },
  { id: 'questions',  group: 'records', color: 'red',     file: 'questions.html',  title: 'Open Questions',    blurb: 'Everything still to decide, in one list.' },
  { id: 'changes',    group: 'records', color: 'violet',  file: 'changes.html',    title: 'Change Log',        blurb: 'Every edit you make on the published bible, until Claude applies it.' },
  { id: 'decisions',  group: 'records', color: 'tan',     file: 'decisions.html',  title: 'Decision Log',      blurb: 'Every decision so far, numbered and dated.' },
  { id: 'craft',      group: 'ref',     color: 'brass',   file: 'craft.html',      title: 'Craft Reference',   blurb: 'Proven techniques from games, theme parks and retail. Ideas, not decisions.' },
];

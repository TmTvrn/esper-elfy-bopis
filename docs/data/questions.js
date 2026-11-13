// Open questions. Each renders on its page inside <div class="slots" data-section="...">,
// and all of them appear together on questions.html.
// priority: blocking (other work waits on it) · soon · later
// fp: true when the floor plan depends on it
// proposal: Claude's suggested answer, waiting for a yes or no
window.BOPIS = window.BOPIS || {};
BOPIS.questions = [
  // Pitch

  // Gameplay

  // World & Store

  { id: 'Q-067', page: 'world', section: 'store', priority: 'later', q: 'Does Target still contribute anything?', hint: 'Its food and clothing role is gone.' },

  // Toys & Departments
  { id: 'Q-047', page: 'toys', section: 'departments', priority: 'blocking', fp: true, q: 'Which departments make the final list?', hint: 'The 27 proposed departments are the numbered cards at the top of the Toys & Departments page.', proposal: 'The 27 departments proposed on the Toys & Departments page, grouped from your idea pool.' },
  { id: 'Q-024', page: 'toys', section: 'displays', priority: 'soon', fp: true, q: 'Which display ideas become the big centerpieces?', hint: 'There are 14 in the idea pool. One or two per area works best.' },
  { id: 'Q-066', page: 'toys', section: 'departments', priority: 'later', fp: true, q: 'Is there a candy section?', proposal: 'Yes, a small one by the checkouts, like a classic toy store.' },

  // Characters
  { id: 'Q-025', page: 'cast', section: 'cast', priority: 'soon', q: 'Who is the player character?', hint: 'Name, look and backstory. A set character, no customization.' },
  { id: 'Q-027', page: 'cast', section: 'cast', priority: 'soon', q: 'Who is your department manager, and why are they miserable?' },
  { id: 'Q-028', page: 'cast', section: 'cast', priority: 'soon', q: 'Who are the 6–10 core coworkers?' },
  { id: 'Q-029', page: 'cast', section: 'cast', priority: 'later', q: 'Who are the regular customers and travelers?', proposal: 'A ski-trip family, a trucker shopping for grandkids, an adult collector who wants boxes in mint condition, a granola local who hates plastic packaging, a grandparent who keeps changing the order, a holiday-panic parent, a tour bus.' },
  { id: 'Q-030', page: 'cast', section: 'cast', priority: 'later', q: 'Who is in the animatronic band?', hint: 'Cute, not creepy. Maybe led by the mascot.' },

  // Story
  { id: 'Q-064', page: 'story', section: 'week', priority: 'soon', q: 'What is the exact shift schedule?', hint: 'Agreed: Day 1 orientation, then shifts of 4, 6, 8 and 4 hours, about 30 hours total.', proposal: 'Day 1: 9 AM–5 PM (8 h). Day 2: 5–9 AM (4 h, before sunrise). Day 3: noon–6 PM (6 h). Day 4: 2–10 PM (8 h, through sunset). Day 5: 5–9 PM (4 h). 30 hours.' },
  { id: 'Q-044', page: 'story', section: 'week', priority: 'soon', q: "What's the cliffhanger?", proposal: 'Two options. The corporate owner announces on Friday that the store is being sold or gutted. Or an inventory mystery leads you to a sealed-off part of the original 1949 store.' },
  { id: 'Q-045', page: 'story', section: 'week', priority: 'soon', q: 'Which story threads run through the week?', proposal: 'The buyout (corporate versus the founder’s legacy), the hot toy of the season arriving on the last day, one coworker’s personal story, a sealed-off area of the store, and whether you make rent.' },

  // Store Layout
  { id: 'Q-048', page: 'layout', section: 'layout', priority: 'soon', fp: true, q: "What's the shelf location code format?", hint: 'Agreed: it covers department, aisle, side and end caps.', proposal: '14L-07-C means aisle 14, left side, bay 7, shelf C (A is the bottom shelf). End caps are 14-EF (front) and 14-EB (back). Displays get short names like DISPLAY-ANGLER. The handheld shows the department name next to each code.' },
  { id: 'Q-050', page: 'layout', section: 'layout', priority: 'soon', fp: true, q: 'Which landmark is visible from everywhere?', proposal: 'A giant mascot clock tower in the middle of the store, visible over every shelf: wonder and the ticking clock in one object. Each department also gets one big display as a local landmark.' },
  { id: 'Q-051', page: 'layout', section: 'layout', priority: 'later', fp: true, q: 'How many curbside stalls?', hint: 'A stall is a numbered parking spot reserved for pickup, with a sign.', proposal: '8 stalls under a canopy, facing the peaks.' },
  { id: 'Q-049', page: 'layout', section: 'layout', priority: 'soon', fp: true, q: "What's the floor plan?", hint: 'We draft this next, from the other floor plan answers.' },
  { id: 'Q-065', page: 'layout', section: 'cafeteria', priority: 'later', q: "What's the signature food?", proposal: 'Huckleberry soft serve, a Pacific Northwest classic, is the most distinctive. Giant cinnamon rolls or wood-fired pizza are alternatives.' },

  // Art Direction
  { id: 'Q-032', page: 'art', section: 'specs', priority: 'soon', q: 'Exact polygon and texture budgets?', proposal: 'Characters 600–1,200 triangles. Products 12–200. Textures 128–256 px for characters and the store; 512–1,024 px atlases for packaging, since its graphics are detailed.' },
  { id: 'Q-033', page: 'art', section: 'specs', priority: 'soon', q: 'Which PS1 effects do we use?', proposal: 'Keep the low-poly look but skip vertex jitter and texture warping, which would garble the detailed packaging. Pixel-sharp filtering on characters and the store, smooth filtering on packaging.' },
  { id: 'Q-036', page: 'art', section: 'specs', priority: 'soon', q: 'How is the game lit?', proposal: 'Mostly baked lighting for the static store: bright, slightly green fluorescent overheads, warm accent light on big displays, and daylight through the front windows that changes with the time of day. Few real-time shadows; simple blob shadows under characters.' },
  { id: 'Q-037', page: 'art', section: 'specs', priority: 'soon', q: 'What does the UI look like?', proposal: 'The handheld is the main UI: orders, pick list, location codes and pings on its green screen. Minimal HUD: a center dot and context prompts. No minimap, no arrows. Menus and the training computer look like late-90s corporate software.' },
  { id: 'Q-034', page: 'art', section: 'specs', priority: 'later', q: 'How many eye and mouth frames per face?' },

  // Technical Design
  { id: 'Q-054', page: 'tech', section: 'tech', priority: 'soon', q: 'How do we simulate the unseen store cheaply?', proposal: 'Simulate everyone as lightweight data on a slow tick. Only characters near the player get full 3D bodies, animation and pathfinding. Inventory, orders and schedules are pure data.' },
  { id: 'Q-055', page: 'tech', section: 'tech', priority: 'soon', q: 'Which data formats?', proposal: 'Big tables (products, shelf layout, orders) as CSV, easy to edit in a spreadsheet. Nested data (characters, scripted events) as JSON. A build step turns both into game data. Save files are versioned JSON.' },

  // Pipeline & Tools
  { id: 'Q-058', page: 'pipeline', section: 'pipeline', priority: 'soon', q: 'Which tool do we build first?', proposal: 'The floor plan editor: a 2D browser tool that saves JSON, which the game turns into the cube gray box. We need it next anyway.' },
  { id: 'Q-059', page: 'pipeline', section: 'pipeline', priority: 'later', q: 'What are the naming conventions?', proposal: 'snake_case for files, folders and data fields; camelCase for variables and functions; PascalCase for classes; CONSTANT_CASE for constants. Product IDs are a department code plus a number, like AF-0001.' },

  // Production
  { id: 'Q-062', page: 'production', section: 'production', priority: 'later', q: 'What are the milestone dates?', hint: 'Too early to say.' },
  { id: 'Q-068', page: 'tech', section: 'tech', priority: 'soon', q: 'Where does the game ship: the browser, Steam, or both?', hint: 'The game now runs in the browser. D-035 still says Steam, Mac first.', proposal: 'Both: a playable web build for demos and playtests, and a Steam build (the same game wrapped in a desktop shell) for launch.' },
];

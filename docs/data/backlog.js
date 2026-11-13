// Production task board. status: done · doing · next · backlog
window.BOPIS = window.BOPIS || {};
BOPIS.backlog = [
  { id: 'T-001', status: 'done',    title: 'Create the BOPIS project folder' },
  { id: 'T-002', status: 'done',    title: 'Build the bible' },
  { id: 'T-008', status: 'done',    title: 'Rework the bible into a dark wiki' },
  { id: 'T-011', status: 'done',    title: 'Make the published bible editable, with a change log' },
  { id: 'T-004', status: 'done',    title: 'Set up the web game project in /game (three.js and Vite)' },
  { id: 'T-010', status: 'done',    title: 'First cube gray box: 3 aisle blocks, front of store, staff areas, parking lot' },
  { id: 'T-013', status: 'done',    title: 'Rebuild the gray box at full size: loop aisle, 27 proposed departments, east wing, staff areas' },
  { id: 'T-014', status: 'done',    title: 'Restructure the game code into layers and move to the WebGPU renderer' },
  { id: 'T-003', status: 'doing',   title: 'Answer the open questions' },
  { id: 'T-012', status: 'next',    title: 'Walk the gray box and adjust the layout' },
  { id: 'T-009', status: 'next',    title: 'Draft the floor plan from the gray box' },
  { id: 'T-005', status: 'backlog', title: 'Prototype the pick loop in the gray box' },
  { id: 'T-006', status: 'backlog', title: 'Run 3 products through GPT Image → Blender → the game' },
  { id: 'T-007', status: 'backlog', title: 'Spec Product Forge' },
];

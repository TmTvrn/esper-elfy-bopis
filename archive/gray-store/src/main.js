import { createRenderer } from './render/backend.js';
import { runGame, startError } from './run.js';

runGame({ createRenderer }).catch(startError);

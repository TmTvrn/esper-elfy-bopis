// npm run dev   serves the park at http://127.0.0.1:5180/ and reloads it when a file changes. Uses game/node_modules.
import {servePark} from './lib/serve-park.mjs'
const server = await servePark({port: Number(process.env.PORT) || 5180, watch: true})
console.log(`The park is open: http://127.0.0.1:${server.httpServer.address().port}/`)

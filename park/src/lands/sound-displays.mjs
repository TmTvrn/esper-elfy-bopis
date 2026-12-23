// The sound garden of the Listening Room, then the Calyx Orbit jewel table of the Opal Atelier.
import {listeningRoomKit} from './collectors-quarter/listening-room-kit.mjs'
import {buildRoomShell,buildNorthWallGallery,buildRoomLight} from './collectors-quarter/listening-room-shell.mjs'
import {buildListeningShells} from './collectors-quarter/listening-shells.mjs'
import {buildPulseGarden} from './collectors-quarter/pulse-garden.mjs'
import {buildRiftDrums} from './collectors-quarter/rift-drums.mjs'
import {buildDrumShell,buildEffectsDial,buildEchoPulseDrum} from './collectors-quarter/echo-pulse-drum.mjs'
import {buildEchoMix} from './collectors-quarter/echo-mix.mjs'
import {buildTaffyPixelPod} from './collectors-quarter/taffy-pixel-pod.mjs'
import {buildStaticBloomAndGlowclip} from './collectors-quarter/static-bloom-earbuds.mjs'
import {buildInstrumentShelfSamples} from './collectors-quarter/instrument-shelf-samples.mjs'
import {buildCalyxOrbit} from './cloud-garden/calyx-orbit.mjs'
export default function buildSoundDisplays(){
 const kit=listeningRoomKit()
 buildRoomShell(kit);buildListeningShells(kit);buildPulseGarden(kit);buildNorthWallGallery(kit);buildRiftDrums(kit);buildDrumShell(kit);buildEchoMix(kit);buildTaffyPixelPod(kit);buildEffectsDial(kit);buildEchoPulseDrum(kit);buildStaticBloomAndGlowclip(kit);buildInstrumentShelfSamples(kit);buildRoomLight(kit);buildCalyxOrbit()
}

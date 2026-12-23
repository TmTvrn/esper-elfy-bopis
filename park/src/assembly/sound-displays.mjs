// The sound garden of the Listening Room, then the Calyx Orbit jewel table of the Opal Atelier.
import {listeningRoomKit} from '../lands/collectors-quarter/listening-room-kit.mjs'
import {buildRoomShell, buildNorthWallGallery, buildRoomLight} from '../lands/collectors-quarter/listening-room-shell.mjs'
import {buildListeningShells} from '../lands/collectors-quarter/listening-shells.mjs'
import {buildPulseGarden} from '../lands/collectors-quarter/pulse-garden.mjs'
import {buildRiftDrums} from '../lands/collectors-quarter/rift-drums.mjs'
import {buildDrumShell, buildEffectsDial, buildEchoPulseDrum} from '../lands/collectors-quarter/echo-pulse-drum.mjs'
import {buildEchoMix} from '../lands/collectors-quarter/echo-mix.mjs'
import {buildTaffyPixelPod} from '../lands/collectors-quarter/taffy-pixel-pod.mjs'
import {buildStaticBloomAndGlowclip} from '../lands/collectors-quarter/static-bloom-earbuds.mjs'
import {buildInstrumentShelfSamples} from '../lands/collectors-quarter/instrument-shelf-samples.mjs'
import {buildCalyxOrbit} from '../lands/cloud-garden/calyx-orbit.mjs'

export function buildSoundDisplays() {
  const kit = listeningRoomKit()
  buildRoomShell(kit)
  buildListeningShells(kit)
  buildPulseGarden(kit)
  buildNorthWallGallery(kit)
  buildRiftDrums(kit)
  buildDrumShell(kit)
  buildEchoMix(kit)
  buildTaffyPixelPod(kit)
  buildEffectsDial(kit)
  buildEchoPulseDrum(kit)
  buildStaticBloomAndGlowclip(kit)
  buildInstrumentShelfSamples(kit)
  buildRoomLight(kit)
  buildCalyxOrbit()
}

# Calyx Orbit · Listening ring

[Visit Crystal Cradle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=cradle). Choose **Explore store** and aim left of the three carton rows. Press **E** on the loose prism. The Shop guide also finds it under **Play the prism · Calyx Orbit**. Playing is free. Each boxed prism costs $18 in store money.

## Find the three secrets

- Choose Dawn, Tide or Dusk with the stone buttons or **1–3**. Each set has its own enamel shape, notes and three jeweled tips.
- Turn the flower one step with **←** or **→**. Point all three gems at the pale moons on the rim to open a hidden ornament. Find every ornament for a shared closing chord.
- Tap any petal to play its pitch. Tap the moonstone, **Chime** or **P** to hear the phrase. Tide plays the three notes from the [paired gift tags](../../../art-source/shelf-atlas/display-lab/studies/astra/finishing/duet/README.md) on beats one, three and six.
- Press **Wear ring** or **R** to fold the petals and lift the copper band from the velvet. Drag to look underneath. **Set down** puts it back. **Reset** clears the three discoveries.
- Return to the shelf with **Esc** or **Return to shelf**. The loose prism takes the last color you chose. Reopen the box to keep playing on the same visit.

## Pocket edition

Run these commands from the repository root with Node 24 and the game dependencies installed.

```sh
node coordination/vendor/calyx/build.mjs /tmp/Calyx.html
node --test coordination/vendor/calyx/calyx.test.mjs art-source/shelf-atlas/display-lab/tools/{calyx-orbit,cradle-display}.test.mjs
```

Open the private HTML in a WebGL 2 browser. It contains the licensed renderer, controls, sculpted ring, materials and synthesized chimes. Tap **Sound off** to enable audio. Reduced motion skips the transitions and preserves each final pose. Keep the generated page outside the repository.

## The setting

The [listening flower](../../../art-source/shelf-atlas/display-lab/studies/astra/production/calyx-orbit/calyx-orbit-flower.png) and [nesting rings](../../../art-source/shelf-atlas/display-lab/studies/astra/production/calyx-orbit/calyx-orbit-rings.png) informed the warm copper, six fluted leaves and milky blue stone. The toy uses millimeters. Six sockets pivot around an 8.3 mm radius. The moonstone rises 8.43 mm as the leaves cup the center. A 17.4 mm inner band sits in a real opening in the cushion. These dimensions describe the game model.

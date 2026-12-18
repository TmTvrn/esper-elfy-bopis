// Recommendation, topic, practical use, review note, exact search terms.
const groups = [
  ["Use","Lighting","Bake the shop","Compute bounced color once on permanent surfaces. Pull every box off a shelf and look for stains or light leaks.",["Global Illumination (GI)","Baked GI","Lightmaps","Multi-Bounce Indirect Light","Color Bleeding","Light Leaking Prevention"]],
  ["Test","Lighting","Moving figures","If a shopper goes flat under the canopy, sample nearby baked light. Compare with a simple floor tint.",["Light Probes","Irradiance Volumes","Bent Normals","Spherical Harmonics (SH) Lighting"]],
  ["Skip","Lighting","Dynamic bounce","Stock changes rarely justify solving indirect light again for the whole aisle.",["Real-time GI","DDGI (Dynamic Diffuse Global Illumination)","Radiance Cache","Surfel GI","Voxel GI (VXGI)","Screen-Space GI (SSGI)","Lumen-style Hybrid GI"]],
  ["Test","Lighting","Product turntable","Compare a neutral environment against the store. Watch how the same vinyl highlight moves.",["Sky Light","Skylight Occlusion","Image-Based Lighting (IBL)","HDRI Environment Lighting"]],
  ["Later","Lighting","Exterior light","Revisit measured fixtures and sky when shift times and the loading dock are settled.",["Physical Sun & Sky","IES Light Profiles","Physically Based Light Units (Lux, Lumens, Candela)","Time-of-Day Lighting"]],
  ["Use","Lighting","Light with a source","Pick one warm key from the display. Bake spill from the practical lights and keep the ceiling calm.",["Directional Light","Point / Spot / Rect / Area Lights","Emissive Lighting","Practical Lights","Motivated Lighting","Kelvin Color Temperature"]],
  ["Test","Lighting","Shape the silhouette","Try a patterned projection, a rim or a fill card when a hero toy merges with the wall.",["LTC Area Lights","Light Functions / Gobos / Cookies","Three-Point Lighting","Rim Light","Bounce Card / Fill Light"]],
  ["Skip","Lighting","Many simultaneous lights","Fake bulb clusters with emissive surfaces and a bake. A specialist lighting engine buys little here.",["Light Portals","Clustered Forward / Deferred Lighting","Tiled Lighting","Many-Light Sampling","ReSTIR","MegaLights-style Stochastic Lighting"]],
  ["Test","Shadows & Occlusion","Ground a shopper","Compare a soft contact blob with one filtered shadow. Watch for a gap at the feet or self-shadow specks.",["Shadow Maps","PCF Soft Shadows","Contact Shadows","Capsule Shadows","Shadow Bias / Slope Bias"]],
  ["Skip","Shadows & Occlusion","Long-range shadows","Cascades and cloud cover solve outdoor scale. The shop has short views and a roof.",["Cascaded Shadow Maps (CSM)","Cascade Blending","Virtual Shadow Maps","PCSS (Percentage-Closer Soft Shadows)","Screen-Space Shadows","Distance Field Shadows","Ray-Traced Shadows","Cloud Shadows"]],
  ["Use","Shadows & Occlusion","Contact darkening","Bake a gentle seam where shelf meets upright. Keep empty slots clean.",["Ambient Occlusion (AO)","Baked AO"]],
  ["Test","Shadows & Occlusion","Check corners","If flat junctions persist, compare one screen pass with baked shading. Look for halos around hands.",["SSAO","GTAO","Specular Occlusion"]],
  ["Skip","Shadows & Occlusion","Extra shadow layers","Stacking small-scale darkness crushes printed detail. Recheck with one method first.",["HBAO+","Ray-Traced AO (RTAO)","Distance Field AO","Micro-Shadowing","Horizon-Based Occlusion"]],
  ["Test","Reflections","Vinyl in the aisle","Try one shared room capture. Watch for floating reflections and crawling highlights while turning.",["Reflection Probes","Reflection Captures","Box-Projected / Parallax-Corrected Cubemaps","Specular Anti-Aliasing"]],
  ["Use","Reflections","Tell materials apart","Use broad sheen on rubber and a tight glint on the blister edge. Grazing angles should catch more light.",["Glossy Reflections","Fresnel","Specular Highlights"]],
  ["Skip","Reflections","Mirror surfaces","Avoid extra scene renders and reflections that vanish at screen edges on ordinary shelf plastic.",["Screen-Space Reflections (SSR)","Hi-Z SSR","Planar Reflections","Ray-Traced Reflections","Hybrid Reflections (SSR + RT Fallback)","Stochastic SSR"]],
  ["Test","Ray Tracing & Path Tracing","Picking dense geometry","If profiling shows slow ray tests after a simple grid, compare a tree of bounding boxes.",["BVH (Bounding Volume Hierarchy)"]],
  ["Later","Ray Tracing & Path Tracing","Offline baking","Only tune sampling or noise if a real lightmap shows grain. Start with Blender defaults.",["Path Tracing","Denoising","Importance Sampling","Blue Noise Sampling"]],
  ["Skip","Ray Tracing & Path Tracing","Runtime rays","The target includes WebGL 2. Keep the core look independent of ray hardware and temporal denoisers.",["Hardware Ray Tracing","Ray Queries / Inline Ray Tracing","TLAS / BLAS","RT Global Illumination (RTGI)","RT Reflections","RT Shadows","RT Translucency","RT Caustics","SVGF / Temporal Denoiser","NRD-style Denoising"]],
  ["Use","Materials & Surfaces","Paint and roughness","Use the engine’s physically based material. Paint pigment free of lighting. Start with constant roughness and nonmetallic plastic.",["PBR (Physically Based Rendering)","Metallic / Roughness Workflow","Albedo / Base Color","Roughness Maps"]],
  ["Test","Materials & Surfaces","Close inspection","Try molded seams via surface normals if the held toy looks flat. Drop fine noise that sparkles at distance.",["Normal Maps","Detail Normal Maps","Detail Textures"]],
  ["Skip","Materials & Surfaces","Relief tricks","Model the few ridges that change the outline. Deep walking-angle parallax on a flat carton hurts print.",["Height Maps","Parallax Occlusion Mapping (POM)","Displacement","Tessellation","Micro-Displacement","Height-Based Blending"]],
  ["Test","Materials & Surfaces","Hide repetition","Use one blend or coordinate variation if a tile seam repeats across the floor. Keep package marks aligned.",["Triplanar Mapping","Layered Materials","Material Blending","Texture Bombing / Anti-Tiling","Stochastic Texturing"]],
  ["Use","Materials & Surfaces","Reuse art","Tint instances, pack related labels into a padded sheet, repeat shelf trim and tile neutral floors.",["Vertex Color Blending","Texture Atlases","Trim Sheets","Tileable Textures"]],
  ["Test","Materials & Surfaces","One special finish","Compare a single foil, satin or clear-window hero against an opaque painted version. Check overlapping packages.",["Clear Coat","Anisotropy","Sheen","Thin-Film Iridescence","Translucency","Transmission"]],
  ["Skip","Materials & Surfaces","Custom light response","Use the built-in surface model. Avoid custom skin scattering or rebuilding the renderer’s reflectance math.",["Subsurface Scattering (SSS)","Screen-Space Subsurface Scattering","Two-Sided Foliage Shading","Multi-Scatter Energy Compensation","GGX / Microfacet BRDF"]],
  ["Use","Materials & Surfaces","Cheap variants","Generate color blocks from a recipe. Put the variant stamp in the shared print when possible.",["Decals","Procedural Materials"]],
  ["Test","Materials & Surfaces","Wear where hands go","Try a rubbed cart grip or scuffed sill. Check for floating labels and distracting contrast.",["Mesh Decals","Wear & Tear / Edge Wear","Grime / Dirt Masks","Curvature Maps"]],
  ["Later","Materials & Surfaces","Age and weather","Reserve large decal systems and environmental change for a story or exterior that needs them.",["Deferred Decals","Weathering","Wetness / Rain Puddles","Snow Accumulation","Moss / Age Layers"]],
  ["Use","Geometry & Detail","Dense shelves","Share boxes and trim, soften edges that catch light, cull chunks outside the view and shrink detail with screen size. Keep gaps visible.",["Level of Detail (LOD)","Instancing","Mesh Simplification","Bevel / Chamfer Edges","Weighted Normals","Smoothing Groups","Silhouette Detail","Modular Assets","Frustum Culling","Mipmapping"]],
  ["Test","Geometry & Detail","Distant bays","Compare grouping by aisle, hiding behind walls and flat stand-ins. Strafe sideways to catch popping or false stock.",["HLOD (Hierarchical LOD)","Hierarchical Instanced Meshes","Impostors","Billboards","Occlusion Culling","Distance Culling"]],
  ["Later","Geometry & Detail","If the store grows","Measure hidden triangles, submission time and resident textures before trying GPU culling, many-view sprites or loading by area.",["Meshlets / Cluster Culling","GPU-Driven Rendering","Indirect Draw","Octahedral Impostors","Hi-Z Occlusion","Streaming","Texture Streaming"]],
  ["Skip","Geometry & Detail","Huge scene systems","The data is dominated by repeated boxes. Use shared geometry and modest texture pages.",["Virtual Geometry (Nanite-style)","Virtual Texturing","Runtime Virtual Texturing"]],
  ["Use","Geometry & Detail","Build a fixture kit","Combine measured uprights, lips and hooks. Check a real cart can pass before populating the next bay.",["Kitbashing"]],
  ["Skip","Atmosphere & Sky","Outdoor simulation","A window or painted scenic backdrop can carry the outside world. Leave its cosmology open.",["Physical Sky Atmosphere","Rayleigh Scattering","Mie Scattering","Height Fog","Exponential Height Fog","Volumetric Fog","Froxel Fog","Volumetric Clouds","Sky Dome","Star Field / Night Sky","Moonlight","Weather System","Rain / Snow Particles","Wind System"]],
  ["Later","Atmosphere & Sky","Depth cues","Use a faint gradient or one beam only if distant displays fight the nearest aisle.",["Aerial Perspective","God Rays / Light Shafts","Crepuscular Rays","Dust / Haze","Heat Shimmer"]],
  ["Skip","Water","Large bodies of water","Ocean physics and wet surfaces do little for toy picking.",["FFT Ocean","Gerstner Waves","Water Caustics","Underwater Fog","Foam","Shoreline Waves","Depth-Based Water Color","Water Reflections","Wet Surfaces"]],
  ["Test","Water","A toy in motion","Simulate flow on one moving dial or liquid display with sliding texture coordinates. Keep the label still.",["Refraction","Flow Maps","Ripples"]],
  ["Later","Foliage & Nature","A moving cutout","Revisit swaying tags or smoother cutout edges if a garden display shimmers. Check antialiasing first.",["Foliage Wind Animation","Vertex Wind","Pivot Painter","Foliage Translucency","Leaf Backlighting","Alpha-to-Coverage","Dithered LOD Transition"]],
  ["Skip","Foliage & Nature","Outdoor populations","Use art-directed shelf layouts. Forest and terrain tools do not solve product placement.",["Grass Instancing","Grass Interaction","Tree Impostors","Procedural Scattering","Biome Rules","Ground Cover","Rocks & Debris Scattering","Terrain Blending","Landscape Layers"]],
  ["Use","Post-Processing & Camera","Lock the look","Approve the mapping from lit colors to the screen once. Check neutrals and one saturated carton.",["Tone Mapping","Color Grading","White Balance"]],
  ["Test","Post-Processing & Camera","Color comparison","Try a known exposure and different highlight curves on the same card. Reject any glow that bleaches print.",["HDR Rendering","ACES","Filmic Tone Curve","AgX","LUTs","EV100 Exposure","Bloom"]],
  ["Skip","Post-Processing & Camera","Keep vision stable","Automatic brightness, lens effects, shake and blur make a fast turn or small label harder to read.",["Auto-Exposure / Eye Adaptation","Local Exposure","Lens Flare","Anamorphic Flare","Depth of Field (DoF)","Bokeh","Motion Blur","Per-Object Motion Blur","Chromatic Aberration","Vignette","Film Grain","Lens Distortion","Physical Camera (Aperture, Shutter, ISO)","Cine Camera","Camera Shake"]],
  ["Test","Post-Processing & Camera","Inspect with the game camera","Match field of view before comparing renders. Reject sharpening that draws halos around type.",["Sharpening","Focal Length / Sensor Size"]],
  ["Test","Anti-Aliasing & Upscaling","Edges in motion","Compare the default against a cheaper treatment on a moving row of thin shelf lips. Record ghosting and legibility.",["TAA (Temporal Anti-Aliasing)","MSAA","FXAA","SMAA","Dynamic Resolution"]],
  ["Later","Anti-Aliasing & Upscaling","Platform features","Consider reconstruction only after measuring resolution cost on shipping hardware. Check input latency.",["TSR (Temporal Super Resolution)","DLSS","FSR","XeSS","Temporal Reprojection","Jitter","Motion Vectors","Frame Generation"]],
  ["Use","Animation & Characters","Tell a thought","Retarget a walk, blend into a stop, turn the eyes, then reach. Add a delayed wobble after contact.",["Skeletal Animation","Animation Blending","State Machines","Procedural Animation","Additive Animation","Facial Animation","Secondary Motion","Retargeting"]],
  ["Test","Animation & Characters","Fix a visible miss","Correct wrist or foot contact if it slides. Compare authored face swaps with mesh changes for a close-up.",["Control Rig","IK (Inverse Kinematics)","Foot IK / Foot Placement","Blend Spaces","Root Motion","Motion Warping","Blend Shapes / Morph Targets","Eye Shading"]],
  ["Later","Animation & Characters","Complex motion","Wait until a real character needs full-body constraints, a larger motion library or simulated clothing.",["Full-Body IK","Motion Matching","Physical Animation","Cloth Simulation","Skin Shading"]],
  ["Skip","Animation & Characters","Graphic shapes","Sculpt hair as broad readable masses. Ragdolls distract from a deliberate handoff.",["Ragdoll","Hair / Groom","Strand Hair"]],
  ["Test","VFX & Physics","One burst","Try a tiny sprite sequence when a display reacts. It should never cover a product code.",["Particle Systems","Flipbook Textures","Soft Particles","Impact Effects"]],
  ["Later","VFX & Physics","Physical reactions","Use simple cart response first. Test simulated loose objects only where play depends on them.",["GPU Particles","Rigid Body Physics","Vehicle Physics","Soft Body","Debris","Screen-Space Effects"]],
  ["Skip","VFX & Physics","Spectacle","A toy can suggest smoke or breakage with a few authored frames. Skip a general simulation.",["Niagara-style VFX","Fluid Simulation","Smoke / Fire Simulation","Destruction","Fracture"]],
  ["Use","Game Feel","A responsive scan","Acknowledge input immediately. Buffer a deliberate action once, ease the hand, then let the bag settle.",["Input Buffering","Responsive Controls","Easing Curves","Anticipation","Follow-Through"]],
  ["Test","Game Feel","Weight without nausea","Put follow-through on the cart or toy. Check cancellation and double inputs. Offer a non-rumble cue.",["Camera Lag / Smoothing","Camera Look-Ahead","Animation Canceling","Juice","Haptics / Rumble","Squash & Stretch"]],
  ["Skip","Game Feel","Unrelated controls","Combat pauses, camera shock and jump grace periods do not serve an ordinary pick.",["Hit Stop","Screen Shake","Coyote Time"]],
  ["Use","Audio","Hear where to go","Pan the display tune, vary footfalls by surface and lower ambience when pickup calls.",["Spatial Audio","Procedural Audio","Dynamic Mixing","Footstep Surface Detection","Ambient Soundscapes"]],
  ["Test","Audio","Behind the wall","Can players hear the band around the corner without mistaking its location? Compare attenuation and a room send.",["HRTF","Occlusion / Obstruction","Reverb Zones","Adaptive Music"]],
  ["Later","Audio","Special sound fields","Wait for a distinct acoustic problem before adding impulse responses, surround beds or speed shifts.",["Convolution Reverb","Ambisonics","Doppler Effect"]],
  ["Use","World Building","Plan the route","Author sightlines, palette and scale first. Generate stock from repeatable data, with permanent landmarks in their own layer.",["Procedural Content Generation (PCG)","Data Layers","Level Instances","Set Dressing","Environmental Storytelling","Composition","Leading Lines","Value Hierarchy","Color Scripting","Silhouette Readability","Scale Reference"]],
  ["Test","World Building","Check the aisle","Guide a background track along a curve. Remove props if they hide a product or narrow a turn.",["Spline Tools","Clutter / Props"]],
  ["Skip","World Building","Outside the shop","Terrain, road construction and open-world loading belong to a different scale.",["World Partition / Streaming","Open World Streaming","Landscape Sculpting","Road Generation"]],
  ["Use","Performance","Count what is drawn","Replay a crowded turn. Log frame time and calls. Reduce invisible transparent pixels before simplifying a clear outline.",["Frame Budget","GPU Profiling","Draw Call Batching","Overdraw Reduction"]],
  ["Test","Performance","First-use stalls","Compare first and second visits. Warm only the materials that stall or stream the sets that exceed memory.",["Shader Caching","PSO Precaching","Memory Streaming"]],
  ["Later","Performance","Renderer internals","Revisit only after isolating persistent GPU scheduling or resource costs on a supported backend.",["Async Compute","Variable Rate Shading","Bindless Rendering","Render Graph"]],
  ["Use","BOPIS additions","One unit, one winner","Resolve the shopper and player claim in one stock update. Retry a scan after reload without removing another unit.",["Atomic inventory updates","Idempotency","Stock reservations","Save-state consistency"]],
  ["Use","BOPIS additions","Readable packaging","Match pixels per meter, extend borders around each label and compare angled views. Keep the variant emblem legible.",["Texel density","Atlas gutters","Mip bleed","Anisotropic filtering"]],
  ["Test","BOPIS additions","The Jasper experiments","Animate a shimmer inside one mask. Paint shadow transitions and compare distant art at several angles.",["UV scrolling","UV distortion","Toon ramp","Authored mipmaps"]],
  ["Use","BOPIS additions","A repeatable palette","Store named swatches once. Mark which maps carry color and apply the display transform once. Compare impaired color perception.",["OKLCH","Linear workflow","Color vision deficiency simulation","Value grouping"]],
  ["Test","BOPIS additions","Shrink the delivery","Separate download size from resident memory. Compare a compressed set and smooth the threshold between detail levels.",["KTX2 / Basis Universal","Meshopt compression","LOD hysteresis","Instance tint"]],
  ["Use","BOPIS additions","Catch the stutter","Report slow frames and first-use spikes on a repeatable route. Averages can hide a bad turn.",["Frame pacing","p95 / p99 frame time","Cold start","GPU residency"]],
  ["Use","BOPIS additions","Reach, stop and look","Anchor pickups to authored grips. Start the reaction with gaze. Inspect heel slip on the walk and hand drift on the held carton.",["Grip sockets","Foot sliding","Gaze targeting","Expression atlas"]],
]

const normalize = value => String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const indexedGroups = groups.map(([status, category, title, note, terms]) => ({
  status,
  category,
  title,
  note,
  context: normalize([category, title, note].join(' ')),
  terms: terms.map(term => ({ text: term, norm: normalize(term) })),
}))

const heading = (tag, text, css) => {
  const node = document.createElement(tag)
  node.textContent = text
  if (css) node.className = css
  return node
}

const filters = typeof document !== 'undefined' ? document.querySelector('#filters') : null
const results = typeof document !== 'undefined' ? document.querySelector('#matches') : null
const topicInput = typeof document !== 'undefined' ? document.querySelector('#topic') : null
const queryInput = typeof document !== 'undefined' ? document.querySelector('#query') : null
const countOutput = typeof document !== 'undefined' ? document.querySelector('#count') : null

function render() {
  if (!filters || !results || !topicInput || !queryInput || !countOutput) return
  const verdict = filters.elements?.verdict?.value || 'All'
  const topic = topicInput.value || ''
  const query = normalize(queryInput.value || '')
  const words = query ? query.split(' ') : []
  const matched = []
  let total = 0

  for (const group of indexedGroups) {
    if (verdict !== 'All' && verdict !== group.status) continue
    if (topic && topic !== group.category) continue
    let hits
    let hasExact = false
    if (!words.length) {
      hits = group.terms.map(term => term.text)
    } else {
      const matchingTerms = group.terms.filter(term =>
        words.every(word => term.norm.includes(word) || group.context.includes(word)))
      if (!matchingTerms.length) continue
      const exactTerms = []
      const otherTerms = []
      for (const term of matchingTerms) {
        if (term.norm === query) exactTerms.push(term.text)
        else otherTerms.push(term.text)
      }
      hasExact = exactTerms.length > 0
      hits = exactTerms.length ? exactTerms.concat(otherTerms) : otherTerms
    }
    matched.push({ group, hits, hasExact })
    total += hits.length
  }

  if (words.length) {
    matched.sort((a, b) => Number(b.hasExact) - Number(a.hasExact))
  }

  const list = document.createDocumentFragment()
  for (const { group, hits } of matched) {
    const row = document.createElement('article')
    const body = document.createElement('div')
    body.append(heading('h2', group.title), heading('p', group.note), heading('p', hits.join('  ·  '), 'tags'))
    const label = heading('div', group.status, 'stage ' + group.status)
    label.append(heading('span', group.category))
    row.append(label, body)
    list.append(row)
  }
  if (!total) list.append(heading('p', 'Nothing matched. Try a shorter word or reset the filters.'))
  results.replaceChildren(list)
  countOutput.textContent = total + (total === 1 ? ' term' : ' terms')
}

if (filters && results && topicInput && queryInput && countOutput) {
  const scheduleRender = () =>
    typeof requestAnimationFrame === 'function' ? requestAnimationFrame(render) : setTimeout(render, 0)
  filters.addEventListener('input', render)
  filters.addEventListener('change', render)
  filters.addEventListener('reset', scheduleRender)
  filters.addEventListener('submit', event => event.preventDefault())
  render()
}

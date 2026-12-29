# Grand Theft Bawal — Version History
By Faizan Ali. Created with ❤️ in India by Faizan Ali.

A standalone, original Indian-town 3D browser prototype. No external dependencies, downloads, paid assets, music, APIs, or backend. All 3D shapes and texture assets are original procedural artwork. Bundled street voice clips are original Hindi recordings generated for two fictional speakers. The main Hindi dialogue uses browser speech synthesis.

## Play
Open index.html in Chrome/Edge on a computer with WebGL enabled, or visit the hosted URL in a mobile browser and rotate to landscape.
Desktop starts in High; select Low or Potato for weaker hardware. Mobile starts in HD with adaptive resolution; Low/Potato are available. Click the world for mouse camera control (or use left/right arrow keys).
WASD = walk/drive, Shift = run, Space = jump/brake, F = enter/exit nearby vehicle, E = interact with yellow job marker, G = talk to nearby NPC, B = open nearby snack shop, C = change outfit at home garage, Q = refill/charge, R = repair at a service point, T = emergency tow when stranded, H = horn, Esc = pause.
Main Hindi dialogue requires an installed Hindi browser speech voice; subtitles always work. Nearby recorded Hindi calls play independently even when an installed Hindi browser speech voice is unavailable. Main browser speech is queued without canceling the previous line.

## Deploy
Upload the contents of this folder to a static hosting project (Vercel/Netlify). No build command or framework required. Use the folder containing index.html as the publish directory.

## Scope
Prototype: 3D garage, original town, market carts, traffic, pedestrian models, drivable cars/e-rickshaws, simplified collisions, traffic irregularities, randomized Hindi subtitles, optional Hindi speech, minimap, graphics controls. Physics is arcade-style; traffic, camera collision, world detail, vehicle theft, dialogue, sound and performance still need iteration. Five basic jobs, money/completed-job saves in browser storage, and a simplified police pursuit are included. Advanced vehicle physics, full character animations, and complete save-state persistence are not yet included. Target hardware Intel Iris Xe/8 GB RAM, not benchmarked. Working title only; verify naming rights before public release.

## v0.2 additions
- Road-aware driver routing, crossing turns, divider shortcut behavior, wrong-side drivers and stop-and-go traffic.
- Original scooter and bike models, market carts with produce and food trays, vendors, station landmark and random market/battery events.
- Nearby-only dynamic rendering in Low/Potato settings. Updated credit without brackets.

## v0.3 additions
- Jobs: Chai Pe Charcha, Station Express, Samosa Delivery. Follow yellow markers and press E. Tuk-tuk required for Station Express.
- Earn rupees; completed job counter and money are saved locally when browser storage is available.
- Taking an NPC vehicle adds wanted level; basic police pursuit, fines and garage respawn. Police navigation is simplified and can be blocked by buildings/traffic.
- New police station, job HUD, minimap markers.

## v0.4 additions
- Accelerated day/night lighting and changing clear, cloudy or rainy weather. Weather tint, fog and lightweight screen rain; no ray tracing or dynamic shadows.
- Procedural wind/rain, footsteps, bird chirps, distant horns, police siren. No music, API or external audio downloads.
- Fictional police checking: in-game challan, satirical kharcha-paani choice or return to garage. Choices spend game currency, never real money. Hindi speech needs an installed Hindi voice; subtitles always appear.

## v0.5 additions
- 340 × 340 world units (previously 220 × 220), rural fields, Rampur Gaon, a highway, dhaba and EV service stop.
- Truck and bus models and a small number of highway vehicles.
- Random temporary cow, wedding procession, breakdown and cricket events, with simplified traffic obstruction.
- Additional village delivery and dhaba missions and an expanded minimap.

## v0.6 additions
- Five outfits selectable with C at the garage, saved in local storage.
- Fuel or battery level, distance-based consumption, collision damage, reduced performance and low-level warnings.
- Refuel/charge and repair at the home garage or highway stop with earned in-game rupees. Low-condition emergency service at home and emergency towing avoid permanently stranded vehicles.
- Vehicle condition is session-only; money, completed jobs, and outfit persist when browser storage is allowed.

## v0.7 additions
- NPCs with named roles and 43+ original Hindi conversation lines plus paired public banter. Press G while on foot near a person. Dialogue subtitles work without Hindi TTS.
- Browse snack stalls and the dhaba with B; buy snacks using earned in-game rupees to restore the character stamina meter. Sprinting drains stamina; resting restores it. No real purchases.
- Walking pedestrians pause and face you during conversations. Crossing pedestrians can slow traffic, and some cross without waiting.

## v0.8 additions
- Original low-poly rounded heads, articulated limbs, round vehicle wheels, street furniture, zebra crossings, translucent contact shadows (Low/Medium) and smoothed camera. Press V to cycle three views.
- Fictional non-graphic vehicle/pedestrian impacts: temporary flatten/fall or short tumble, original nearby reaction lines, NPC recovery.
- Nearby police officers or a patrol car with unobstructed line of sight must witness a theft to trigger pursuit. No witness means no automatic alert.
- Ambient speech is restricted to nearby speakers and events. TTS remains device dependent.

## v0.9 additions
- Reusable character and vehicle vertex templates, cached shader locations, distance culled signs, selectable 30/60 FPS cap and adaptive resolution when rendering falls behind.
- Fullscreen controls, auto-pause on tab hiding, full progress snapshots (player position, current vehicle condition and energy, mission stage, outfit, game money, clock/weather and settings). Auto-save every 20 game seconds, pause and page exit.
- Export/import GTB-save.json to transfer progress across extracted versions or browser origins. Old progress-only saves supported. Active police chases, random events and NPC positions reset on reload; vehicle state is saved for the occupied vehicle, not every car in the world.

## v1.0 Beta additions
- 24 original three-turn crash arguments: pedestrian or driver, playable character reply, NPC comeback. Local passing greetings and character replies, including Namaste, Salaam Alaikum, Sat Sri Akal, and everyday greetings. No greeting-based behavioral stereotypes.
- Nearby struck NPCs may recover, return shouting, attract other nearby pedestrians, and engage in temporary non-graphic slapstick confrontation. Crowd disperses after a short period or when player leaves.
- Vehicle-oriented bounding-box collisions and context-specific crash dialogue. High is the default for new saves, with adaptive resolution, Potato/Low/Medium alternatives. Distinct sloped car profiles, detailed rims, mirrors, grilles, service lights, bike and scooter bodies, shop facades and procedural surface detail. Graphics remain stylized, not photorealistic.

## v1.1 Beta — Adda and local street life
- Five signed tuk-tuk bays: Bareilly, Pilibhit, Hafizganj, Nawabganj, Rithora. Names are route labels inside the fictional map; stops are not actual geographic towns. NPC tuk-tuks call for passengers, load three visible riders, drive to their route stop, unload and return.
- E while driving a tuk-tuk near the adda starts a paid in-game passenger service when no job is active. Follow the yellow route marker.
- Market vendor calls correspond to their own merchandise, plus nearby customer conversations.
- Bike/scooter collisions can tip a bike, throw its rider in a non-graphic arcade fall, trigger realistic-funny nearby dialogue, and let the rider recover; works for player and some NPC traffic conflicts.

## v1.2 Beta — Neighborhood reactions and visual overhaul
- Owners shout for help, pursue their stolen vehicles and attempt to take back stationary vehicles; the police witness rule still applies.
- Walking bumps trigger Hindi exchanges, occasional crowd escalation and non-graphic arcade scuffles. J performs a short punch; health and stamina are reduced by public scuffles, and depleted health returns the player to the garage.
- Passing drivers sometimes stop and ask for directions; 1 answers using the fictional map and 2 says you do not know.
- Gradient sky, clouds, sunglow, optional normal-based daylight/specular shader with low-power fallback, more building facade details and layered tree canopy meshes. Assets are procedural and remain stylized rather than photorealistic.

## v1.3 — Street voices and textured visuals
- Three simultaneous independent nearby sound channels and a separate main dialogue lane. Distance-based volume and source-specific market, passenger and adda calls, with individual subtitles. 15 bundled lightweight synthetic calls, with approximate Hindi pronunciation; natural Indian recordings are not yet included.
- Salaam greeting gets the player response “वालेकुम अस्सलाम भाई! और सब बढ़िया?”
- Original 1024×512 material atlas (asphalt, plaster, pavement, vegetation, corrugated metal, brick, glass and generic surface), textured High/Medium rendering with metallic paint highlights, chamfered car bodies and 18-segment wheels, taller skyline buildings, sidewalks, service canopy and concrete garage forecourt. Low/Potato retained.
- Screenshot was used only as a stylistic reference; this is not a photorealistic replica. No assets from that pictured game were used. Realistic rigged characters and vehicle art remain a future upgrade.

## v1.4 — Hindi voices, retro town art and smoother traffic
- Replaced all 15 approximate-pronunciation background clips from v1.3 with 22 original Hindi dialogue clips from two fictional voices. Uses up to three independent nearby playback channels with separate captions. No runtime voice-generation API needed.
- Foreground native Hindi speech queue: no cancellation on new dialogue; argument replies wait for the current utterance to complete. Mute/pause intentionally stop speech. Main dialogue is still single-channel on browsers, recorded Hindi background voices can overlap.
- Added situation-specific funny slangs for collisions and walking bumps, including “तेरी अकल क्या घास चरने गई है क्या?”
- Original retro 3D art pass: roadside houses and verandas, paved walkways, pitched roofs, palms, electrical poles and wires, warmer materials, adjusted chase camera and brighter new-game daylight. Improved shader precision removes severe road striping visible in the offscreen render. Not a replica of another game.
- Nine working timed traffic junctions, red/amber/green lights and zebra markings. Most drivers obey; a small minority can violate. Reduced wrong-side spawn frequency, increased normal traffic speeds and vehicle speed limits, distance-based following, gradual acceleration/braking, low-probability NPC bike collisions, recovery movement for overlapping cars. Previous free-roam, police, market, adda, job and save features remain.
- Tested with simulated game logic and real Mesa GLES2 shaders/scene rendering. Full browser gameplay/audio and hardware FPS are still not measured.

## v1.5 — Senthal, positional voices and compact HUD
- Senthal is a sixth fictional in-game route, with its own stand bay, Senthal Chowk shelter, passenger delivery job and random direction request. Route names are inspired by actual place names; distances and geography are intentionally fictional. Existing five routes remain.
- Four more original Hindi recorded lines (26 total), including Senthal destination call, question and boarding call. All nearby city tuk-tuks with named routes can announce destinations, not just the station vehicles.
- Nearby recorded calls fade as the player moves away and end outside 18 world units; native Hindi speech starts with distance-adjusted volume and stops outside 15 units. Native TTS cannot reliably change volume mid-utterance. Source-specific captions clear outside hearing range; the primary dialogue queue still avoids interruption by unrelated speakers.
- Compact corner HUD: minimap, current area, time and cash; wanted stars only when wanted; health and stamina shown only when below full; vehicle meters only while driving; condition shown when damaged or at service. Jobs, nearby prompts and conversations appear as applicable. F1 toggles gameplay keys, F2 toggles FPS/traffic diagnostics, M toggles sound, Esc opens the menu.
- Original sedan, hatchback and utility car profiles with wheel-well geometry, rear/front trim, mirrors, more detailed e-rickshaw roof/body, face and clothing details, and baked building/tree shadow atlas for High/Medium. This is still a stylized procedural low-poly game, not a photorealistic or copied GTA world.

## v1.6 Beta — Mobile controls and bigger city
- Portrait rotate-phone screen, landscape touch controls and automatic pause while rotated back to portrait. Walking joystick, run, jump, punch, enter/exit and interaction; driving pedals and steering; drag the free screen area to turn the camera. More menu includes talk, shop, horn, outfit, view and sound. Desktop keyboard/mouse retained.
- Enlarged original fictional world from 340 × 340 to 500 × 500 world units (2.16 times the area). New outer ring road, commercial districts, 44 high-rise buildings, detailed glass/stone storefronts, sidewalks, palms, streetlights, curb markings and 17 traffic-signal junctions. Expanded minimap and connected traffic routes.
- Reduced texture noise, stronger glass reflections and facade detail. Static geometry in spatial chunks, nearby rendering, mobile Low/30 FPS default and capped render resolution. Graphics remain stylized low-poly; actual frame rate varies by device.
- No extra services or paid dependencies. Native-device browser performance and touch/audio behavior need real-device testing.

## v2.0.1 — Slower time and weather

- Full game day now takes 48 minutes of active gameplay, rather than four minutes. Paused menus do not advance time.
- Clear weather 6–10 minutes, cloudy 4–6 minutes, rainy 2–4 minutes. Rain transitions through clouds, with smooth lighting, fog, rain opacity and wet-road changes.
- Weather duration/visual transition progress saved with backward-compatible defaults; New Game resets to a clear spell.
- Other gameplay timing is unchanged.

## v2.0 — Banking, street economy and foot patrols

- Original procedural GTB Bank ATMs at 13 candidate locations, visible on minimap and world map. Interact on foot using E or K. Cash deposits/withdrawals transfer funds between two finite virtual balances.
- Starting wallet remains ₹20,000; a new virtual bank balance of ₹10,000 is added for fresh and legacy saves. Cash and fictional UPI purchasing use their own balance, and the existing save format remains compatible.
- Optional abstract arcade heist with random virtual cash reward, witness report, wanted level, nearby police response and a persisted five-minute ATM cooldown. The game contains no real ATM operation/security simulation or payment integration.
- Five-star wanted display: five persistent outlines, yellow stars as wanted level increases; cap raised from three to five.
- Khaki foot patrols walk safe sidewalk routes, react to existing wanted state and can stop the on-foot player. Existing vehicle police system preserved and Senthal chase spawn points extended.
- New Hindi witness/chase lines use existing crowd audio and Hindi browser speech/subtitles for unmatched lines.

## v1.9.1 — Starting balance

- Start a new game with ₹20,000 in in-game rupees. New Game resets to the same amount; loading existing progress preserves the saved balance, even zero.

## v1.9 — Realistic visual update

- Two 2048 × 1024 deterministic atlases for color and packed normal/roughness; HD uses bump shading, Medium uses the color atlas, Low/Potato skip material shading.
- Material IDs encoded without expanding vertex buffers, more coherent window/paint/road rendering, analytic sky reflections and rain sheen, camera-relative sky, procedural clouds, soft baked shadow atlas and emissive headlamp pools. No ray tracing.
- Extra original building/vehicle/foliage geometry; no collision or save format modifications. New user-focused README with an animated SVG banner, game button and badges.
- Existing audio and gameplay retained.

## v1.8 — Senthal retro visuals, voices & camera

- Original deterministic 1024 × 512 material atlas: patched asphalt, cracked damp plaster, concrete, grass, weathered shutters, bricks, glass and general surfaces. Mipmapping and up to 4× anisotropic filtering when supported; fallback for older WebGL devices.
- Warm afternoon/sunset lighting, directional sun, horizon-matched distance fog, ground-contact grime and restrained grading. New games start at 16:24; restored progress keeps its saved time.
- Existing low-poly meshes refined with cached vehicle trims and clothing seams; brighter night-time vehicle lamps in a separate emissive pass. Collision bounds, vehicle motion and game economy are unchanged.
- 24 additional recorded Hindi player-reply clips (82 bundled clips total); staggered ambient voices, no crowd starting during the player's response, spatial fade, conversational direction clips. Some unmatched NPC dialogue remains dependent on browser Hindi speech support.
- Click/tap minimap or press P for full map; zoom with buttons/wheel/pinch, pan, recenter and show overview. Minimap tracks the player. Mouse or touch camera supports vertical orbit. Signs read from both faces.
- HD remains default on desktop and mobile; Low/Potato skip the heavy material calculations. No external asset downloads or runtime dependencies.
- Full standalone folder; optionally regenerate the deterministic atlas with `python tools/generate_materials.py` (Pillow and NumPy only for asset authoring, not needed to play).

## v1.7 — Senthal expansion
- Original stylized game district based on the general shape visible in the supplied Google Maps reference: an angled through road, branching narrower alleys and mixed-width local roads. The new district is connected to the existing city via the north highway. Its distances, geometry and locations are fictionalized and compressed, not a survey or a literal copy of Google Maps. No map tiles or runtime Maps API are bundled.
- 34 graph nodes, 49 connected road segments, 22 named neighborhood/landmark entries, 5 additional timed signal junctions, new market stores, station, dealership, Babu Bhai Market, small fairground and decorative religious and cemetery landmarks. New game starts outside the dealership; previous saves are accepted. Map dimensions now approximately 500 × 700 world units.
- New AI-driven town traffic and 3 local tuk-tuk services, boarding/unloading, fare counters and occasional negotiated fares. Locals can ask for landmark, showroom, or repair directions, and the minimap highlights a route for the current job. Some dialogues use fictional directional guidance, not real directions.
- Repeatable paid jobs with randomized assignment, additional mission variants, showroom purchasing and saved ownership; food, clothes, refueling, service and fictional police fees use in-game currency. No real transactions.
- 32 new recorded Hindi lines added to the previous 26, for 58 MP3 clips; many more scripted lines use installed Hindi browser speech synthesis (otherwise subtitles). Six independent positional recording channels plus foreground dialogue using Web Audio with a compressor and pre-decoding. MP3 replaces earlier Ogg clips for mobile compatibility. Native-device TTS availability remains browser dependent; actual Hindi pronunciation and playback on a phone require testing.
- HD mobile default, device pixel ratio-aware resolution with adaptive scaling, sharper sign textures/mipmaps, nearby rendering limits. New town layout is seeded. Actual phone and Iris Xe frame rate are not measured.
- Original map reference: https://maps.app.goo.gl/VmjNiPA5UUPXpzuy5 (observed general town shape). The fictional game is not affiliated with Google Maps, GTA, or real public institutions.

## v2.1 — Street combat and cash drops

- NPCs may drop ₹10–₹150 in virtual cash; one drop per NPC, collected on foot.
- Three distinct vehicle impacts defeat an NPC non-graphically for the session. Continuous overlap does not count repeatedly.
- Left-click punches on foot; J and mobile Punch remain supported.
- Current update shown directly in README, with previous releases collapsed.

## v2.2 — Advanced graphics

- Physically based metallic/roughness shading and procedural RGBM HDR radiance map.
- Low-resolution geometry-based planar wet-road reflections in desktop HD; fallbacks for other settings.
- Height-dependent analytic fog and forward scattering, soft radial contact shadows, and cinematic grading.
- Bounded world-space rain, dust and smoke particle system.
- Preserves gameplay, save format, Hindi voices and previous features.


### v2.2 Beta — Complete open-world realism update (same release)

- Expanded bounds from about 500 × 700 to 1120 × 1008 world units (3.23× bounding area). Nine new districts, 347 additional lots, 30 added road sections, 59 added signal junctions, 25 new shops and three service stations. Connected Sunehri City skyline, residential/industrial/rural areas, railway gate and raised road section.
- Original SUV, sedan, hatchback and supercar silhouettes; 16 paint colors, modeled interiors, glass, brake/reverse/turn lamps, animated wheels, vehicle-specific handling, suspension and skid feedback. No licensed vehicle meshes or names.
- Ordinary AI traffic uses left-hand travel with signal braking and advance turn indicators; deliberate wrong-side/signal violations removed. AI navigation remains arcade-style.
- Senthal Mela: three animated, interactive, ticketed rides, food and clothing stalls; virtual payments and position-safe ride saving.
- Procedural asphalt damage, weathering, refined material lighting, anti-aliasing/post-processing, vehicle and character appearance/animation, camera transitions and speed-based FOV.
- Spatial collision index, lazy GPU world chunks and sign textures, distance-based vegetation and population, cached vehicle/character geometry, instancing with fallback.
- Auto/Low/Medium/High/Ultra presets, custom settings, adaptive resolution and saved graphics options. Existing gameplay, offline audio, banking, missions, cash drops and save system retained.
- Beta scope: simplified navigation/physics, baked and contact shadows rather than a full dynamic shadow-map system, analytic fog rather than ray-marched volumetrics. See TESTING.md for measured mock costs and unverified real-device behavior.


### v2.2 Beta — Fuel, traffic, two-wheelers and navigation quality-of-life pass

- Per-distance energy rates lowered: ordinary car 0.006%, bike 0.0045%, EV 0.004%, truck/bus 0.008% per world unit. No idle drain.
- Added real in-game fuel and EV charging forecourts, nine dedicated sites including the highway stop. Service pins are green. Refill modal offers cash/UPI, with actual wallet deduction and 100% restoration; roadside emergency assistance costs extra. Tow finds the nearest dedicated station with a safe clear space, preserves empty energy until paid, and recovers damaged vehicles enough to move when fueled.
- Local proximity population replenishment now covers Senthal, core roads and expanded districts; caps adapt to traffic graphics setting and mobile. Strict signal/left-lane logic retained; congestion is possible.
- Three original motorcycle and two scooter styles; model selection saved with purchases and driven vehicle. Food/drink vendors expose a direct interaction button; payment increases stamina and clears exhaustion when recovered.
- Offline road-graph navigation with map tap/click pin, distance display, path recalculation, save persistence and heading-up minimap. Full map stays north-up for planning; route uses nearest connected road and is not navigation for the real town.
- No game version change; existing save format retained.


## v2.3 Beta — Cinematic realism

- Retain v2.2 material atlases, procedural HDRI, PBR normal/roughness, baked AO, rain and dust particle system, planar wet-road reflections, FXAA and tone mapping.
- Add projected, length-changing soft shadows for nearby cars and trees, using a blue-grey color and a widening penumbra. This is a lightweight approximation rather than a full scene shadow-map pass.
- Add navigable Green Belt freshwater lake park, map marker, shoreline/path and original surrounding trees. Water has time-varying normals, roughness 0.18, Fresnel blending and a mirrored scene plus sky in compatible desktop High/Ultra. Wet-road mirror pass is retained away from the lake. No frozen lake or snow weather.
- Refine sky cloud tint at golden hour, indirect ambient tint and near-ground haze attenuation using existing baked occlusion.
- Add depth-tested additive headlight shafts in low light/rain, with existing glow preserved. Volumetric-style geometry, not ray-marched volumetric shadows.
- Add film grain and gentle vignette; subtle warm highlights and blue shadows after existing FXAA, bloom and tone mapping.
- Add selectable depth-reprojected camera-motion blur using current inverse VP, previous VP and depth rejection, plus a focus mask around player vehicle. High/Ultra compatible desktop only; Auto/Medium/Low default off. Devices without the depth texture extension safely skip it. Does not provide individual object motion vectors or perfect object isolation.
- Keep existing three weather states, local economy, traffic, audio, controls, missions, map pin, and save schema. Snow-only texture, tread, SSS and particle requests intentionally omitted.


### v2.3 Beta — Monsoon, living lake and light snowfall

- Local directional depth shadow mapping on compatible desktop High/Ultra, with PCF softening and projected/contact fallback. Six nearby streetlight sources provide attenuated surface lighting.
- Refined lake shoreline foam, rocks, boats, benches, seated visitors, a functional chai stall and decorative balloon seller; original freshwater lake remains.
- Rain splashes, near-ground mist, shoreline spray, wind-animated palms, occasional lightning and NPC umbrellas. Existing effects remain adaptive.
- Added rare Snowfall weather: 70–120 seconds, reached from Cloudy and returning through Cloudy. Sparse falling particles drift and disappear on ground contact, with no permanent snow accumulation or frozen surfaces. Existing weather saves remain compatible; snow intensity is saved independently from rain. Weather effects off clears particles.
- Retains original WebGL architecture and free offline assets; no new library or external download. No version increment.


## v2.4 Beta — Advanced Realism & Starter Supercar

- Add a free original red Vortex GT at the new-game spawn. No cost or theft flag. Save the starter car separately (including parking and condition); existing saves without a starter remain unchanged, and reset generates exactly one new starter.
- Add layered clearcoat Fresnel/specular and distance-faded glitter, eight-step luminance-derived parallax occlusion on selected nearby surfaces, backlighting on tagged leaves and deterministic roof trim/vent/panel details.
- Improve dynamic HDR radiance with local world-block skyline approximation; existing planar reflections remain. This is not a full local cubemap.
- Ultra uses two nested orthographic shadow ranges blended at the near-map edge. High retains a single depth map; mobile/low fall back. No full camera-frustum cascade system.
- Procedural analytic rain ripple rings and boat wakes; no fluid grid. Smoke uses four-sample density sprites, not a 3D volume simulation.
- Depth-aware heat distortion and screen-space radial sun shafts on compatible desktop. Rigid-body velocity pass on nearby intact vehicles and pedestrians; camera motion remains separately depth-reprojected. No individual limb, wheel or deforming-part velocity vectors.
- Preserve light snowfall and all existing gameplay.


## v2.5 Beta — Performance & Driving Quality of Life

- Conservative AABB frustum tests for static chunks, signs, planar reflections and near/far shadow passes. Bounds include tree wind padding. Existing geometry and collision data retained.
- Per-physics-step 18-unit spatial vehicle grid for collision and traffic following queries. Candidate IDs preserve array order; actual SAT collision and following checks are unchanged. A safety margin covers small movements; external/larger-step calls still scan the full array.
- Track static GPU mesh bytes; periodically evict stale far chunks and trim stale resources above soft budgets (20 MiB mobile, 38 MiB desktop), including off-screen sign textures. Budget excludes other GPU resources, and is not a hard cap.
- Adaptive scale now recovers after 12 good sample windows; UI dialogs do not drive degradation. Limit internal pixel area to roughly 3.89 million. Avoid redundant canvas reallocations.
- Personal starter-car marker and My car navigation button; no teleportation or automatic replacement. Full map suspends 3D rendering. Optional F2 workload indicators added.
- Continue supporting existing saves and retain all prior features, weather and graphics presets.

- All player-controlled vehicle fuel/battery consumption reduced by 70% per distance relative to v2.4: car 0.0018%, bike 0.00135%, EV 0.0012%, heavy vehicle 0.0024% per world unit. No idle drain; service and prices unchanged.

## v2.6 Beta — Natural Open World
- Deterministic layered gradient Perlin terrain on a new southern strip; 6,744 height samples. Shared triangular interpolation is used for ground placement. The original urban geometry is unchanged.
- Catmull-Rom centerline, 98 joined road sections, road ribbons, shoulders, markings, lamps and guardrail details. Lane-following traffic and the full map/nav graph include the new route.
- Grid-accelerated Poisson rejection places 650 environmental objects with 7.2m minimum spacing and road clearance. Four reusable meshes, distance/density scaling and GPU foliage/grass gust animation.
- Procedural terrain splat blending (grass/earth/rock), sparse snow tint, shallow/deep water color with procedural bed distortion, four-layer cloud transmittance at high detail, atmospheric scattering approximations.
- Two-bone foot height correction close to the player, slope-adjusted vehicle visuals, and a seated driver wheel and two-bone arm pose for the actively driven car at higher detail.
- Idle-time predictive GPU streaming, using the existing frustum and memory budget. Existing CPU world geometry remains generated at startup.
- Limitations: no general stair/climb solver, full skeletal foot locking, true volumetric 3D clouds, physical scene refraction, or worker-based CPU world streaming. The custom WebGL architecture remains intact.

## v2.7 Beta — Balanced Audio
- All 82 original Hindi clips normalized offline, including 24 player replies. Measured active-speech RMS after encoding is -20.69 to -20.23 dBFS. No lines replaced or removed.
- Equal near-field dialogue gain with smooth attenuation as NPCs and vendors move away. Background voices are ducked during conversation, not cut off merely due to a new sound.
- Increased player engine level, speed/type-dependent tone and level, three pooled proximity-based traffic engines; shared output compressor and pause/mute handling.
- Native Hindi speech synthesis remains dependent on the device voice and cannot be normalized at the PCM level by the browser API.

## v2.8 Beta — HD Signboards & Version History
- Aspect-aware procedural signboard rasterization preserves natural glyph proportions on wide and tall boards, without changing their 3D size or wording.
- All existing boards use measured, bold text, subtle contrast outlines and power-of-two textures up to 2048px, including Faizan Enterprises, shops, route signs and mela signs.
- Extended sign drawing distances, weather-dependent fog, improved night readability, trilinear mipmaps and optional up-to-8x anisotropy. Mobile and desktop use distance-dependent texture detail and bounded texture caches (20/32 MiB).
- GitHub README now keeps all earlier version details inside one collapsed version-history section; the current version remains visible.

## v2.9 Beta — Living Streets & Railways
- Added realism.js with original architectural and vegetation geometry, railroad models and camera collision helper. Existing city and custom locations remain in place.
- 170 detailed Senthal facades, 460 road-edge drain segments, 118 surface patch markings, tapered branch and leaf-cluster trees, additional utility poles and suspended wires. Added fine facade detail chunk tier with distance-based draw/prefetch filtering.
- Upgraded existing Kisan Mandi railway crossing to an animated three-vehicle rail shuttle with station dwell, smooth acceleration/braking, passenger/freight variants, rotating wheel meshes, ballast, shelter, catenary, seating, gates, safety lights and distance-attenuated train/bell sound.
- Original pickup and panel van body variants appended without changing previous shape indices or collision dimensions. Nearby visible NPC drivers use the existing hand-to-wheel pose.
- Added close-detail hair, fingers, shoes and an intermittent phone pose to existing articulated character meshes. Waiting rail passengers are spawned near the station.
- Added Light Rain, Thunderstorm, Winter Fog and Dust Haze with existing slow weather pacing and saved transition values. Added moon rendering and restrained color grading.
- Fifth camera view (first-person on foot, hood in vehicles), height-aware ray collision; Very Low and Custom presets. Optional WebAudio traffic panning, rail audio routed through the existing limiter.
- Reviewed project contents: no obsolete ZIPs, cache folders or duplicate assets were included; source and reproducibility scripts retained. Asset provenance documented.
- Not a full AAA replacement: original generated models and articulated poses, not imported GLB or skeletal animation rigs; rail route is a single straight shuttle, not a regional curved rail network. No new texture compression or SSR. Existing engine and save format retained.

## v3.0 Beta — Action & Immersion
- Added action.js: bounded tyre marks, slip-driven audio and particles, interactive cones/crates/bins with indexed collision removal, recovery and offscreen restoration, plus graph-based police pursuit.
- Added distance-driven wheel spin and animated gait, cached distance LOD, original curved wheel arches and cabin details, and chase-only emergency lights.
- Kept prior world, railway, save schema, missions, mobile controls and original assets. No external libraries.
- Revised README latest release and kept v2.9 nested under the single history dropdown.

## v3.1 Beta — Human Motion
- New characters.js: cached articulated rigid body-part meshes with individual joint transforms, distance-driven gait, knee IK, blink, jump and landing poses.
- Added vehicle-footprint collision checks for walking; allowed movement out of overlaps. Existing special-purpose phone, seated, fall and ride poses remain on the original renderer.
- Fixed obsolete V2.3 menu label. release.js sets the runtime menu and title; optional tools/sync-release.cjs synchronizes static fallback, title and README badge.
- Bounded mobile/desktop close-character rig budget; preserved save schema and gameplay.

## v3.2 Beta — Advanced Driving
- New vehicles.js: type-specific drivetrain parameters, steering yaw, brake-before-reverse, automatic torque shifts, RPM and surface/grade traction.
- Sprung body, terrain sample wheel support, body pitch/roll and bike lean; brake lamps/indicators/emergency lights mounted to sprung coordinates.
- Original near-model contours, premium tire sidewalls and five-spoke wheels, cab/roof accents across existing vehicle classes; far-model LOD retained.
- Compact drivetrain HUD, engine pitch linked to RPM; shared audio volume and fuel usage unchanged.
- Updated release metadata, README badge and nested version history; no save format change.

## v3.3 Beta — City Response
- Added police.js: A* routing, last-seen tracking, staged backup vehicles, bounded police spawning and pursuit recovery on the existing road graph.
- Added optional two-car temporary arcade barricades on suitable wide roads at higher wanted levels, pursuit light/siren integration and distinct map markers; response vehicles clear with the wanted level.
- Expanded the existing interactive street prop set with procedural bollards and barricades. Improved footprint impacts, dust, idempotent collision registration, bounded movement and clear-site recovery.
- Preserved ordinary traffic lanes, signals, pedestrian officers, missions, current save schema, existing voices and fuel usage. No external assets or dependencies.

## v3.4 Beta — Scenic Drive
- Added touring.js with optional local weather/time control, hold-time option, and seven guided road destinations using the existing map navigation.
- Enhanced the existing cinematic view with speed-dependent distance, FOV, gentle angle drift and forward composition; retained mouse/touch camera controls and collision prevention.
- Added a pause-menu paint service for eight colours, ₹250 cash or UPI, stationary owned vehicles at existing service points with no active wanted level.
- Persisted starter vehicle paint, stable purchased-vehicle slot and optional world overrides in backward-compatible GTB-save-1 saves. Corrected clamping of purchased utility models on restore.
- Updated menu release label and version badge. No new runtime assets, external services or paid dependencies.

## v3.5 Beta — Performance & Polish (combined v3.1–v3.5 release)
- Added performance.js: exact radius spatial index for streamed chunks in main, shadow, reflection and predictive-load passes, and countryside vegetation.
- LRU access for vehicle and character CPU caches with strict entry caps; inactive entity GPU buffer eviction toward 12 MiB mobile / 26 MiB desktop targets, while protecting the current frame. Debug HUD reports entity and world GPU mesh estimates and candidate counts.
- Reduced pause menu rendering to once per second when unchanged, with immediate re-render for settings changes; skip hidden-document rendering; matched sky FOV to all camera modes.
- Validated local save records and imported data; best-effort previous valid save backup, fallback on invalid primary, reset both copies on confirmed new game. Existing save key and GTB-save-1 format unchanged.
- Combined v3.1–v3.5 changes into the visible README What's New, retained nested history and synchronized home/version labels. All preceding gameplay and procedural assets included.

## v3.6 Beta — Realistic Vehicles & Flyovers
- Original procedural rounded ring lofts and rounded panels replace the earlier body primitives; distinct long-nose buses and trucks with revised dimensions.
- Three continuous ramp/deck routes on existing arterial roads; concrete barriers, supports, markings, lighting and signs.
- Layer-aware movement, collisions, AI deck traffic, police pathfinding, minimap, camera and vehicle suspension; optional deck identity in saves without a format change.
- Existing cached geometry tiers, offline assets and WebGL 1 pipeline retained. See TESTING.md for validation and limitations.

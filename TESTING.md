# GTB v1.7 Beta — desktop and mobile testing

Target: Acer Aspire A315-58, Intel Iris Xe, 8 GB RAM, Chrome/Edge desktop.
High graphics starts by default; 30 FPS cap and adaptive resolution are enabled. Start with the default, then try Medium, Low or Potato if needed. The FPS counter is measured in the real browser.

## Test before sharing publicly
- Open index.html after extracting the entire ZIP. Confirm the 3D scene and menu appear without errors.
- Start a new game and check the garage, credits, player movement, mouse and arrow camera, V view modes.
- Drive all supported vehicle types; test F enter/exit, braking, collision, fuel/charge, repair and tow.
- Walk near a pedestrian and check the greeting. Try G talk and B at a stall, using earned game cash.
- In this fictional game, check pedestrian falls/recovery and car crash conversations. Verify that both the NPC and player speak and that distant dialogue stops.
- Check police witness versus no witness, pursuit, and the in-game challan/kharcha-paani choices.
- Complete missions, save/export, reload/import, check restored player/vehicle/mission.
- Explore bazaar, station, village, freeway, rainfall and nighttime.
- Test five minutes at High; note FPS in busy streets, camera response and visual glitches. Repeat in Low if necessary.
- On browsers without an installed Hindi speech voice, subtitles still work; test audio on the target computer.
- Check Chrome DevTools Console for errors.

## Hosting
The same static files can be deployed on Netlify or Vercel. Use the root containing index.html; no install or build command is needed. The netlify.toml and vercel.json are optional static settings. No cloud AI API, database, account or paid asset is required. Free hosting is subject to provider limits.

## Verification so far
JavaScript syntax, ZIP integrity and simulated game logic (using mock rendering/audio interfaces) have been checked; real WebGL visuals, sound output, input feel, and GPU performance have not been validated. This is a beta, not a finished or benchmarked release.

- Visit the railway tuk-tuk adda (teal minimap square). Observe named queue calls, boarding, departing, dropoff, and return. Try E in a tuk-tuk near the adda with no active job; carry passengers to a marked in-world route stop.
- Test a car or tuk-tuk hitting an NPC bike, and check the tipped bike, rider reaction and recovery. Listen for merchandise-specific stall calls, rather than generic market chatter.

- Take an NPC vehicle outside police sight, stop nearby, and observe the owner reclaim the vehicle. Repeat and drive away to see them give up.
- Walk into an NPC, listen to the exchange, and try J at close range (arcade scuffle). Verify that health falls on NPC hits and the player can walk away.
- When a nearby driver asks directions, use 1 to answer or 2 to decline. Confirm the vehicle moves on.
- Compare High with Low: sky and material detail, street facades, character geometry and FPS. The normal-light shader falls back if the required WebGL extension is unavailable.

## v1.3 checks
- Node syntax checks; simulated start and render loop; two independent mocked Audio objects simultaneously active with both caption rows; correct Salaam player reply.
- All six shader stages compiled on a real Mesa OpenGL ES 2 EGL context. This verifies shader compilation but not full browser visual output or Iris Xe FPS.
- At the bazaar or tuk-tuk adda, wait for multiple nearby callers and captions. Check that pause and mute stop the secondary clips. Listen for the native browser Hindi voice in the primary dialogue where installed; secondary voices are synthetic placeholders.
- Compare High/Medium asphalt, concrete and windows against Low; check that the new garage canopy and sidewalks are passable.

## v1.4 checks
- Mock speech engine: next foreground line queued, previous line completed via onend, no cancel when the next line starts; two independent recorded audio channels and separate captions. All 22 recorded Ogg assets encoded successfully from the two Hindi takes; timing/silence and decoding verified, word-level listening not independently confirmed.
- Red/green junction speed target, rare signal-ignore flag, zero following speed for an overlapping stopped leader, overlap reverse recovery checked. A simulated 13.86-second town update run moved 26 of 32 AI vehicles by >2 units in one randomized run. Not a guarantee of every traffic situation.
- All six shaders compiled on real Mesa GLES2; offscreen render of captured world and vehicles inspected, and world position precision fixed visible horizontal artifacts. Full browser render, controls, sound and Intel Iris Xe FPS remain to be tested in Chrome/Edge.
- Drive through different intersections and check red/amber/green phases, traffic queue and occasional violations. Try reversing away after collision.

## v1.5 checks
- Simulated Senthal route and job exist, sixth shuttle reached Senthal in isolated traffic test; taxi route calls from recorded bank, distance attenuation and out-of-range stop validated for audio mock and foreground speech mock. New four Hindi recordings encoded from generated source; timing and silence checked, audible pronunciation not independently confirmed.
- Full health/stamina, no wanted level, no mission title and on-foot vehicle status correctly hidden; damaged health/stamina revealed. HTML ID uniqueness and required local asset references checked. Live browser HUD layout remains untested here.
- Six shaders compiled on real Mesa GLES2, captured scene with generated shadow mask rendered offscreen; no GL error. This does not benchmark Iris Xe or verify browser rendering/audio.

## v1.6 checks
- On phone: open in portrait, rotate landscape, play with joystick and two simultaneous fingers, rotate back, then resume without losing position. Test camera dragging, button cancellation, pause menu scrolling and enter/exit controls.
- Drive the central highway into the outer ring roads, visit the business district, check the signal lights, moving traffic and minimap bounds.
- Check phone Low default and laptop High default (unless previously saved settings override). Measure real FPS and temperature on each target device.
- Simulated mobile input/orientation and desktop logic plus Mesa GLES2 shader checks were performed; actual phone and Iris Xe browser FPS are unverified.

## v1.7 checks
- Start at Faizan Enterprises. Press E near the job marker, follow the yellow route, collect and deliver using the required vehicle. Confirm cash increases; buy a scooter (B near showroom), reload and confirm ownership persists.
- Walk/drive through diagonal main road and local alleys, station, named shops, fair and old Bawal Nagar connector. Check road collisions, signs, town traffic signals and fare conversations.
- Mobile portrait → landscape; HD selected by default, test graphics settings and volume in game, concurrent audio from different positions, audio after backgrounding and resuming, actual FPS/heat. Native Hindi speech is dependent on device voice availability.
- JavaScript syntax, archive integrity, simulated DOM/game logic checks. Real-device rendering and audio verification remain pending.

## v1.8 checks

- JavaScript syntax: game.js and both bundled asset scripts passed Node syntax checks.
- Actual Mesa EGL OpenGL ES 2 shader compile/link: material, sky, sign programs passed.
- Mocked desktop and mobile WebGL/DOM: initialization, frames, save roundtrip, Hindi player audio selection and two-part direction sequencing, voice stagger, map open/zoom/overview/recenter, vertical camera drag, six vehicle model types, human mesh and night lamps passed.
- Actual browser rendering, sound playback quality and device performance still need manual testing on a phone and Iris Xe. Tests use mocked DOM/audio and real driver shader compilation, not a device benchmark.

Manual regression: start a new game or load an existing save; open map, zoom and pan; click My location; close and drive; ask for directions and listen to player replies; visit a shop, complete a paid mission, refuel, trigger a police stop and verify save/export/import; check both sides of a sign and traffic after sunset. Test HD and Low/Potato on landscape phone.

## v1.9 checks

- Node syntax validation passed for game and both embedded asset scripts.
- Mesa EGL OpenGL ES 2 shader compile/link passed for material, sky, sign and derivative-free fallback.
- Desktop, mobile and derivative-free fallback mocked frame tests passed with Potato, Low, Medium and HD; save/apply, minimap open and zoom, camera pitch, recorded Hindi player dialogue, all six vehicles, player model and night lamp/glow generation.
- Embedded atlas image dimensions and README-linked local assets verified; original bundled voice script unchanged from v1.8.
- Actual visual output, FPS on physical Intel Iris Xe/mobile devices and GitHub SVG animation playback require manual testing. New reflections are analytical approximations; lighting is not ray traced.

## v1.9.1 — Starting balance

- Node syntax passed; mocked desktop/mobile and fallback tests confirm fresh balance of ₹20,000, New Game reset to ₹20,000, and restored balances of ₹0 and ₹4,525 remain unchanged. Existing gameplay/frame tests passed.

## v2.0 — Banking and police

- Mock desktop/mobile and derivative-free fallback: all graphics modes initialized, 13 ATM locations placed with safe approach points, 10 walking officers generated in each tested world.
- ATM transfers preserve total wallet + bank funds, preset validation rejects invalid amounts, saved bank balance survives reload. New and legacy bank migration tested alongside previous cash balance tests.
- Vendor purchase verified against cash and UPI independently; no charge to the other balance. Witnessed arcade heist generates reward and wanted level, spawns a nearby police car in Senthal, and persists cooldown; repeated heist during cooldown rejected.
- Foot patrol step moves an officer along safe route; uniform mesh contains finite vertices. Live police pursuit and actual device rendering/audio remain manual tests.
- No actual banking, UPI or payment network connections.
- Five-star wanted UI test: repeated wanted increments cap at 5, active glyphs become filled, clearWanted restores 5 outlines, indicator stays visible with zero stars.

## v2.0.1 — Weather and time

- Simulated desktop/mobile and derivative-free fallback tests passed: 120 active seconds advance one in-game hour; weather does not change before its schedule; clear transitions to cloudy; rain transitions to cloudy; visual fade values interpolate; weather timer and visual values survive save/load.
- Existing ATM, UPI, patrol, wanted, audio, map, camera and frame tests passed. Real-device visual transitions remain manual checks.

## v2.1 — Street combat and cash
- Automated syntax check: passed.
- Mocked desktop, mobile and WebGL fallback: passed cash mesh generation, one cash drop per NPC, on-foot collection, no in-vehicle collection, and persistent wallet updates.
- Three separate vehicle impacts permanently defeat the NPC in the session, while continuous overlap counts only once. Tested repeated overlap and recovery prevention.
- Desktop left-click punch, existing punch action, and earlier ATM, UPI, police, weather, voice, camera, map and graphics smoke tests passed.
- Physical mobile device and Intel Iris Xe performance still require real-device testing.

## v2.2 — Advanced graphics

- JavaScript syntax validated. All five GLES 2.0 shader programs compiled and linked against Mesa EGL.
- Mocked desktop, mobile, and no-derivatives fallback checks passed: HDR radiance update, planar reflection gating, particle bounds, soft-shadow geometry, existing wallet/ATM/world initialization and save restore.
- Actual Chromium rendering could not be tested because the local Chromium executable is missing. Real-device visual quality and FPS are not verified.
- Desktop HD enables planar reflections during rain; mobile and adaptive lower-quality modes use lightweight fallback lighting/reflections instead.

## v2.2 Beta — complete open-world update

**Test environment:** Node.js 24 with mocked DOM, WebGL, canvas, storage and audio; Mesa OpenGL ES 2 shader compilation. These are not measurements on Intel Iris Xe, Android or iOS.

- JavaScript syntax checks passed for game, world expansion and Mela scripts.
- All six captured GLSL programs compiled and linked on actual Mesa GLES2.
- Three mock runs passed: desktop with material/instancing support, mobile without instancing, desktop without derivative extension. Checked world and vehicle mesh finiteness, graphics presets/fallbacks, wet-road reflection gating, chunk uploads/eviction, new district spawns, road lane rules and red-signal braking, bridge height and rail gate, Mela ticket charge/exit and save, ATM withdrawal/deposit, Sunehri City mission payout, three separate collision hits, cash collection and save reload.
- Generated 427 static chunks; 347 additional lots, 30 added road sections, 59 added signal junctions, 25 added shops, three added services and 34 total jobs in these tests.
- Sample spawn draw: 35 static GPU chunks and 119,985 submitted static triangles on desktop High; 23 chunks and 75,185 triangles on the mobile path. Packed CPU static meshes used about 52–53 MiB. These counts vary with procedural generation and viewpoint.
- Mock first-frame CPU times: desktop High 608 ms, mobile High 265 ms, desktop fallback 412 ms. Six subsequent desktop mock frames took 230, 169, 78, 100, 45 and 44 ms. These include VM/JavaScript and mock overhead, not GPU work; they demonstrate remaining CPU optimization opportunities, not real browser FPS. Stable 30 FPS has **not** been demonstrated.
- Run the deterministic checks with `node tools/smoke-test.cjs` from the game directory (world appearance/population can vary). No npm install required.

**Still needs real-browser testing:** play on the Acer Aspire Iris Xe/8 GB in Auto/Medium/High, recording actual FPS after warmup in Senthal, Sunehri City, at the fair and in rain. Test touch, landscape rotation, sound and memory on Android and iOS. Check turn queues, congestion/recovery, bridge and railway passage, every mission and local save import. Browser rendering appearance and audio playback cannot be certified by mocks.

**Known limits:** procedural art remains stylized; no licensed car assets, full skeletal skinning, true full-scene dynamic shadows, full ray-marched volumetric fog or fully realistic rigid-body suspension. Bridge is a terrain-height approximation, not a multi-level navigation system. Traffic AI can still congest or behave imperfectly at complex intersections; police chase behavior is separate. Chunk streaming limits GPU uploads; packed static geometry is still resident in CPU memory. Planar reflections are conditional and disabled on mobile. The 30/60 FPS numbers are goals/caps, not proven performance. 


## v2.2 Beta — fuel & navigation regression

Three mock environments passed again (desktop, mobile and no shader derivative extension). Verified:
- 1,000 world units consumed exactly 6% car fuel, 4% EV charge and 8% bus/truck fuel; zero distance did not drain energy.
- Empty tank dialog, roadside charge, cash deduction, full refill, tow to a dedicated station with no automatic fuel, UPI deduction, full charge, modal cancellation/no repeated auto-popup.
- Nine dedicated stations (eight newly generated plus the existing highway station).
- Food purchase debited cash and increased stamina, clearing exhaustion.
- All five new motorcycle/scooter variants produced finite geometry and two wheel meshes each.
- Traffic replenishment reached 28 nearby AI vehicles desktop and 20 mobile in the sampled Senthal runs; numbers vary by location, device setting and traffic congestion.
- Navigation graph had 141 nodes; a Senthal-to-Sunehri City route used 15 waypoints. Pin saved and restored, route cleared, minimap render exercised via mock.
- Latest browser UI, physical FPS, audio and touch behavior still require real-device testing. Local browser speech support remains device-dependent. Map routing is approximate, uses road centerlines and is not lane-level GPS.


## v2.3 Beta — cinematic rendering regression

- All seven captured shader programs compiled and linked on real Mesa OpenGL ES 2 (including material, sky, shadow, post-processing, particles and headlight shafts).
- All three mock regression runs passed: Desktop with derivatives and depth texture, mobile without depth texture, and desktop without derivative support. Includes the v2.2 banking, refill/tow, food purchase, vehicle mesh, GPS pin and mission saves.
- New checks: lake collision perimeter and accessible shore; freshwater mirror enabled on supported desktop in clear weather, disabled on mobile/low; long shadow geometry and headlight shaft geometry finite; matrix inverse multiplication within 0.003 identity tolerance; post depth attachment, motion strength on supported desktop, fallback and low-preset bypass.
- World contains 430 static chunks and approximately 343 new lots; retained original traffic and service locations. No snow state exists.
- Chromium executable was unavailable in this workspace (wrapper exists but binary missing); real WebGL browser appearance, actual GPU frame rate and mobile input/audio remain unverified. This does not claim photorealism, individually accurate object velocities or full volumetric light transport. Motion blur and reflected scene use bounded performance-oriented approximations.


## v2.3 Beta — Monsoon and light snowfall regression

- Shadow-map allocation and desktop gating, low fallback, local point-light geometry, lightning, splash conversion, umbrella geometry, seated NPC mesh, lakeside boats and visitors, palm material and chai stall covered by smoke tests.
- Separate snowfall state, duration, bounded lightweight falling particles, no rain spawn during stable snowfall, save/restore and weather-off behavior covered by smoke tests. There is no accumulating snow terrain or ice material.
- No reference photo was attached; the original GTB town and lake were retained. The sea/coastal layout was not recreated. No real-browser screenshot comparison or verified real-device FPS is available.

Results: all three mock configurations passed; sampled snowfall particle counts were 78, 41 and 82 (desktop, mobile, desktop fallback). All eight captured GLSL programs compiled and linked in Mesa GLES2. Sample warmed desktop mock CPU frame times: 138, 81, 110, 96, 74 and 63 ms; not browser GPU FPS. World: 475 chunks, about 53 MiB packed meshes. 

## v2.4 Beta — Advanced realism and starter supercar

- Three smoke-test configurations passed: desktop material/instancing/depth support, mobile fallback, desktop without derivatives/depth support. The starter Vortex GT is the nearest vehicle at the new spawn; entering it leaves the starting cash and wanted level unchanged. Driving and parked save/restore each retain exactly one starter car.
- Tested Ultra's second depth target and finite shadow matrix, High/Low gating, actual local building-height skyline bins, rigid object transform history and the shared-depth velocity framebuffer path including graphics-motion-off behavior.
- Nine captured GLSL programs compiled and linked on Mesa GLES2. Reproduce with `GTB_SHADER_DUMP=/tmp/gtb-shaders.json node tools/smoke-test.cjs` and `python tools/check-shaders.py /tmp/gtb-shaders.json` on a Linux Mesa/EGL system.
- Sample CPU-only mock: warmed desktop frames 110, 55, 46, 75, 44, 73 ms; 120,537 static triangles at the sampled desktop spawn and 75,651 mobile. These are mock CPU costs, not physical device FPS measurements. Real-browser rendering, motion quality, visual comparison and GPU performance remain unverified.
- Scope: height inferred from atlas luminance; nested local shadow ranges instead of full frustum cascades; local skyline is approximate (not an actual 360-degree scene capture); analytic ripple and wake equations; layered particle smoke rather than full volume simulation; rigid body-only motion with nearby intact NPCs/vehicles, not deforming mesh or wheel velocities. Existing gameplay and save regression checks pass.

## v2.5 Beta — Performance and 70% energy reduction

- Full desktop, mobile and derivative-free smoke test configurations cover exact collision/following equivalence for 80 vehicles, conservative AABB culling, adaptive decrease/recovery and idle-window rejection, starter-car locator/pin and full-map rendering suspension. Nine captured shaders compile/link through Mesa GLES2.
- Representative static scene submissions at the original spawn: 82,867 triangles desktop and 56,907 mobile, compared with v2.4's sampled 120,537 and 75,651 respectively. These are mock render submission counts (about 31%/25% fewer), not actual GPU FPS or guaranteed performance gains.
- Spatial grid candidates were approximately 2–3% of full scans in the sampled queries; exact collision and traffic following match the full scan results. This is a query candidate count, not an overall game speed measurement.
- Tested 1,000 world units of travel from full charge/tank: car 98.2%, EV 98.8%, heavy 97.6%, bike 98.65%; zero-distance consumption unchanged. All rates are 30% of v2.4, or 70% less usage per equal distance. Empty-tank roadside refill, tow, cash/UPI and service tests retained.
- Real device FPS, visual quality, WebGL rendering and audio are not verified on physical Iris Xe or mobile hardware. The cache budgets are soft accounting for streamed static meshes only.

## v2.6/v2.7 — Environment and audio regression
- Deterministic 6,744-height grid; spline continuity, height agreement, 98 sections, 650 vegetation instances with pairwise spacing and road clearance checked. Road graph reaches the new countryside (69 sampled route waypoints).
- Tested ground IK lengths, finite character/driver meshes, tree instance transforms, bounded GPU prefetch and old/new map navigation. Existing regression suite covers savings, jobs, fuel/EV, starter vehicle, traffic, mobile graphics, weather, rendering and graphics fallbacks.
- Mesa EGL/GLES2 compiled and linked all nine shader programs. Mock desktop, mobile and derivative-extension-disabled profiles test simulation and renderer logic; they are not real GPU performance benchmarks.
- Representative mock original-spawn static geometry: 82,867 desktop and 56,907 mobile submitted triangles. 475 packed chunks; approximately 54 MiB of CPU static geometry. GPU mesh loading remains budgeted and distance-limited.
- Offline measured all 82 clips: active speech RMS before -27.92 to -11.71 dBFS; after -20.69 to -20.23 dBFS. Player mean -20.46 dBFS, NPC mean -20.44 dBFS. Level/window algorithm documented in tools/normalize-voices.py.
- Browser screenshot and real-device FPS/audio listening could not be performed: local Chromium executable is missing. Intel Iris Xe / Android / iOS FPS, perceived mix, and visual artifacts still need device testing.

## v2.8 Beta — HD signboards
- Aspect-preserving texture layout, measured width fitting, 2048×256 showroom sign texture, distance LOD, extended sign distance, and GPU cache release verified in smoke tests.
- The mock suite checks texture cache budget in desktop, mobile, and WebGL derivative-disabled modes. Updated sign shader compiled with the existing GLES2 program suite.
- Real-device visual legibility and FPS remain unmeasured; perceived readability still depends on the board's screen-space size, distance, weather and render resolution.

## v2.9 Beta — Living streets and railways
- Three automated profiles passed: desktop with extensions, mobile configuration, and desktop without derivative/instancing support. All nine shader programs compiled and linked in Mesa EGL/GLES2.
- New checks: deterministic counts (170 facade details, 460 drain segments, 118 patches, 147 newly shaped trees, 27 railway props and 22 street props), separate streamed detail chunks, finite three rail meshes, crossing protection sampled every 0.1 seconds through the entire 70-second timetable, station waiting passengers, pickup/van mesh generation, collision ray clipping, first-person camera, weather types/save round-trip, and graphics presets.
- Existing tests continue to cover gameplay, car collision/traffic, missions, spending/ATM, fuel, starter vehicle, navigation, Hindi mix, and WebGL fallbacks.
- Representative first mock frame: 100,562 static triangles desktop, 72,268 mobile; packed CPU geometry approximately 58 MiB in 506 chunks. The previous v2.8 mock submitted 82,867 and 56,907 static triangles respectively. This is a visual-detail cost, not an FPS improvement. New fine facade chunks are range-limited.
- Observed desktop warmed **CPU-only mocked** frame times: 175, 75, 81, 83, 65, 73 ms, which include simulation and mesh construction but not actual browser GPU rendering. These are not player-device FPS measurements.
- Real interactive browser screenshot, hardware FPS, and subjective visual/audio validation remain unavailable because the workspace's Chromium executable is missing. No 30/60 FPS promise is made. Verify on Iris Xe and mobile, and use Very Low/Low if required.
- Known limits: generated asset meshes and procedural articulated poses, not complete skeletal humanoid rigs or photorealistic asset packs. Rail shuttle follows the original short straight track, not a citywide route. Sign names, existing gameplay, original maps and save format retained.

## v3.0 Beta — Action & Immersion

### Implementation and coverage
- Continued from the complete v2.9 archive without changing the save key/schema, mission paths, traffic rules, railway timetable, material atlases or Hindi voice recordings.
- Added action.js, integrated in index.html before game.js. Dynamic props use the existing blockIndex; an impact unregisters precisely that prop. No static building, pole or signal mesh is removed. Props are session-local and can restore when the player is distant and their original site is clear.
- Driving slip is an arcade approximation, not a full tire-force, traction-control or rigid-body model. Marks are short ground-conforming strips capped at 720 desktop/240 mobile and aged out at 42 active seconds. Weather particles retain their existing cap (200/80).
- The police car uses graph waypoints, traffic spacing, existing collision checks and reverse recovery. Civilian signal and lane rules are unchanged. Police coordination, roadblocks, additional responding units, destruction of existing static geometry and persistent street destruction are not implemented.
- Near/far vehicle meshes are cached; the measured example is an Executive sedan: 1,928 near triangles and 1,104 far triangles including glass and wheels (42.7% lower). This is a mesh-count comparison, not a GPU frame-rate measurement.
- Distance-driven gait and cabin details are procedural; they are not full skeletal rigs. No separate free-roam vehicle-selection screen, manual weather/time menu, new scenic waterfall, full city tour mode or full vehicle-body redesign is included. Existing environment, camera, lighting, rendering and weather systems from earlier releases remain.

### Automated checks
- All JavaScript source parses with Node; nine existing GLSL programs compiled and linked on Mesa EGL OpenGL ES 2.
- Full existing smoke test plus new checks: 117 registered props, exact removal from the collision list and spatial index, 10% collision speed loss, upward launch, rear-wheel track geometry and expiry, slip thresholds, arbitrary-start road routing, distance gait, audio mixer routing/mute and near/far triangle counts.
- Same static world mesh as v2.9: 506 chunks, about 58 MiB packed CPU triangles, 100,562 static triangles submitted at the desktop spawn and 72,268 at the mobile spawn in the mock. Warm mock desktop frame CPU samples were 153, 31, 39, 43, 41, 40 ms in one run; these are variable Node VM/mock-GL execution times, not measured browser FPS. Dynamic prop/vehicle triangles are not included in the static counters.
- Browser executable unavailable here; no full browser screenshots or real desktop/mobile GPU measurements. Confirm the real input response and audible sound on your devices.

### Manual smoke checklist
1. At Senthal, drive the starter sports car. Test straight braking vs steering with handbrake, wet/dry roads, wheel rotation and fading skid marks.
2. Drive into a spawned small cone, crate or bin. Confirm it tumbles and no longer blocks the car; a nearby permanent wall should still block the car.
3. Trigger the existing fictional wanted system; check the pursuit car follows roads, attempts recovery around traffic, flashes lights, and can still start the existing stop dialogue.
4. Compare near and distant vehicles, listen to tyre sounds while turning, and verify sound stops immediately when muted or paused.
5. Load an older save, inspect the showroom sign, complete a job, refuel, test Hindi replies, mobile controls, weather, and rail crossing. Measure actual FPS on the target Iris Xe laptop and mobile.

## v3.1 Beta — Human Motion

- All three Node VM/device-mock regression profiles passed (desktop with WebGL extensions, mobile, desktop without extensions). Nine GLSL programs compiled and linked under Mesa EGL GLES2; no shader changes required.
- Verified release label and synchronization helper, 96 walk/run/ground-offset IK pose combinations (both thigh and shin lengths), jump and landing poses, finite rig mesh vertices, cache identity, oriented vehicle footprint and bounded close-actor rig budget. Example high-detail rig: 2,748 triangles, including head and limb pieces.
- Player and up to five nearby NPCs on high desktop quality / two on mobile can use the new rig. Individual bone transforms reuse cached body-part meshes; the original renderer remains for special poses and distance/low-quality LOD. The rig is rigid articulated geometry rather than blended skin weights; foot contact and gait are approximations, not a full animation/ragdoll physics engine.
- On-foot vehicle footprint checks run on the existing movement path. No gameplay changes to entering/exiting, traffic signals, railway or vehicle collision bounds. Full visual collision and animation feel still need real-device review.
- Static world unchanged from v3.0: 506 world chunks, approximately 58 MiB packed CPU geometry. Desktop and mobile mock static submissions: 100,562 and 72,268 triangles. Example warmed desktop mock CPU frame times: 106, 32, 16, 35, 34, 23 ms; mock time is not browser FPS. No live browser/Iris Xe/mobile FPS or actual game screenshot verified here.
- Manual test: start the game and check 'V3.1 BETA · HUMAN MOTION' on the menu, walk and sprint on flat ground and scenic hills, jump and land, try punch, approach parked cars and enter/exit, inspect NPC clothing and gait, switch High/Low, verify railway passengers, weather, missions, save/export/import.
- For each future release, edit release.js then run `node tools/sync-release.cjs` (optional developer-only helper; no runtime dependency). Run `node tools/sync-release.cjs --check` before packaging.

## v3.2 Beta — Advanced Driving

- Existing regression suite plus new drivetrain tests: three-second acceleration ordering (sports car > sedan > truck), wet vs dry grip, braking before reverse, reverse speed cap, empty-fuel coast-down, steer/handbrake drift, gear/RPM, and all eight representative vehicle style/class meshes. All new vertex arrays were finite.
- Tested spring convergence, acceleration pitch and outside body roll, bridge ramp support height, wheel footprint sampling and lamp mount coordinates. Physics is a bounded arcade bicycle/longitudinal approximation, not a full rigid-body tire/suspension solver. Wheel height follows sampled terrain; spring motion applies to the visible body. AI traffic continues using its original lane/signal driving logic.
- Updated original sedan, hatch, utility and coupe body profiles and the bus/truck/tuk-tuk/bike/scooter details. Representative high-detail desktop sedan is now 3,504 triangles including wheels and glass (v3.1: 1,928), while the far example remains 1,104. Mobile near sedan is 3,184 with reduced wheel slices; models are cached and previous far LOD is retained. Added detail does increase near geometry.
- Static world unchanged (506 chunks, ~58 MiB); mock static submissions 100,562 desktop and 72,268 mobile. A warmed desktop mock CPU run sampled 122, 21, 44, 17, 16, 10 ms; these are not real browser/GPU FPS measurements.
- Nine existing GLSL programs compiled and linked in Mesa EGL GLES2. No new external assets or dependencies. Fuel/battery consumption formula and save key/schema were preserved.
- Manual test: compare starter supercar vs truck/tuk-tuk/scooter, accelerate, brake and reverse, observe gears and RPM, drift with steering + handbrake, drive over bridge/rural slopes, compare wet/dry roads, inspect stop/reverse/indicator lights and body motion. Verify fuel/service, tow, traffic lights, mobile controls and mission/save rules. Actual audio, visual quality and FPS still need real-device validation.

## v3.3 Beta — City Response

- All three Node VM/device-mock regression profiles passed (desktop with extensions, mobile configuration, desktop without derivative/instancing extensions); all nine existing GLSL programs compiled and linked in Mesa EGL GLES2. Every top-level JavaScript file passed syntax validation.
- New tests compare the A* path with the existing Dijkstra route (approximately 924 game units), spawn two responding units at three stars in a controlled setting, check pursuit displacement, two-car blockade placement, response cleanup, prop types and collision index idempotence. Existing tests cover saving, driving, jobs, dialogue, traffic, signals and rendering fallbacks.
- 117 interactive roadside props in the mock world; moving props capped at 30. Police response capped at three pursuit cars (two on mobile), plus one optional two-car formation. Blockade placement may be skipped when no appropriate road is clear. No full destruction of static buildings or persistent prop damage.
- Static world unchanged (506 chunks, approximately 58 MiB CPU geometry). Representative mock desktop frame submitted 100,562 static triangles; warmed mock CPU samples were 95, 18, 34, 14, 18, 21 ms. Mock timings are not actual FPS.
- Manual device checks still needed: wanted levels, police chase and fine, clear wanted, blockade passability, strikes on the new props, mobile graphics performance, save/load, missions and voice playback. No real Iris Xe/mobile frame rate or visual screenshots were measured in this workspace.

## v3.4 Beta — Scenic Drive

- Regression tests exercise all seven scenic route selections, 30 camera parameter samples (on foot, driving and reversing), invalid world settings, weather override, paused/resumed day clock and new/old-format save restore.
- Tested starter repaint and parked-car save restore, duplicate/same-colour rejection, ₹250 cash and UPI payments, wanted-level restriction, purchased vehicle slot identity, preservation of the utility van model and no duplicated purchased car on active-vehicle restore.
- New options are in the existing scrollable pause menu, accessible using mouse or touch. The scenic route pins the nearest road location; it does not drive the car automatically or create new map locations. Paint is a colour change on the existing model, not an extra physical tuning system.
- No additional renderer passes, geometry, textures or audio. Weather selections use the existing effects and quality setting; graphics settings still control effect detail.
- Three mock profiles and nine Mesa EGL/GLES2 shader programs checked. As in prior releases, physical Iris Xe/mobile performance, interactive screenshots, subjective visual/audio quality and manual play testing remain unverified.

## v3.5 Beta — Performance & Polish

- All three device-mock regression profiles (desktop extensions, mobile, desktop no extensions) passed the cumulative v3.1–v3.5 checks. All nine GLSL programs compiled/linked in Mesa EGL GLES2. Top-level JavaScript syntax and release labels checked; ZIP validated.
- 150 map/radius query combinations compare spatial index results with the full 506-chunk scan, including ordering. All match. Average candidate scan was 10% of the full list across the selected positions and radii, with 84/506 candidates at the representative Senthal spawn query. Nine countryside vegetation query comparisons also matched. These are candidate-selection counts, not a claim of a 90% total-frame speedup.
- Exact same world geometry and rendering eligibility retained. Desktop representative mock static triangle submission: 100,562; mobile: 72,268. Packed static CPU geometry remains approximately 58 MiB. Real GPU memory comprises additional textures, render targets and buffers not included in the debug mesh estimates.
- CPU cache caps: 220 character meshes, 110 vehicle mesh entries (LRU). Entity GPU cache target: 12 MiB / 180 entries on mobile, 26 MiB / 260 entries on desktop; active frame meshes are exempt, so this is not a hard cap. Tests verify LRU order, byte-target eviction and active-frame protection.
- Backup save tests cover current/previous valid records, invalid JSON, invalid shapes, corrupt primary recovery, reset backup, legacy format and preserving the previous valid backup when replacing a corrupt primary. Backup is best effort and does not replace exporting a save, since both records share the same local browser storage.
- Idle menu checks verify that repeated unchanged frames are skipped and settings changes trigger a redraw. The menu redraws about once a second rather than 10 times per second when unchanged. FOV synchronized for camera and sky/planar reflection.
- Example desktop warmed CPU-only mock frame sample: [89, 21, 18, 27, 16, 14] ms; timings include simulation/JS mesh work with mocked GL calls, not actual FPS. Compare cautiously with v3.4 sample [107, 18, 18, 23, 18, 18] ms; one run does not establish a real speedup.
- Interactive browser testing is unavailable in this executor: Chromium launcher exists but the actual executable and Playwright-managed browser are missing. Real Iris Xe, Android and iOS device performance, visual artifacts, audio, and playability still require manual testing. No guaranteed 30/60 FPS result or AAA photorealism claimed.

### Release checklist for the player/developer
1. Export your existing save before replacing files, then open the new index.html or deploy the complete archive.
2. Test a fresh game and a restored save: spawn car, cash, ATM/UPI, jobs, shops, fuel, tow and vehicle ownership.
3. Walk/run/jump, switch views, drive each vehicle type, use signals, try police pursuit and clear wanted, visit mela and rail crossings.
4. Try the new weather/time, GPS tour and paint controls; save/reload both on foot and driving a purchased car.
5. Verify portrait rotation prompts, landscape touch inputs, Hindi speech overlap/distance, and graphics modes under a real device's load. Use Auto/Medium and a 30 FPS cap if necessary.
6. Verify the current menu shows V3.5 BETA · PERFORMANCE & POLISH and README shows the entire combined update.

## v3.6 Beta — Realistic Vehicles & Flyovers

### Automated checks
- Three full Node VM regression profiles: desktop with extensions, simulated mobile, and desktop without derivative/instancing extensions. Includes earlier missions, traffic signals, energy, dialogue/mixer, character movement, graphics fallbacks, police, navigation, shop payments, ownership and save recovery tests.
- Per profile: 3,320 half-metre movement samples across all three bridges in both directions (six full traversals), continuous ramp heights, barrier rejection, prevention of midspan layer switching, stacked vehicle collision separation, camera slab query, elevated-to-ground navigation and police path planning, a complete simulated NPC truck traversal and elevated starter/active vehicle save restoration. The three profiles together execute 9,960 ramp samples.
- Existing tests generate finite geometry for eight vehicle types, confirm wheel geometry and compare near/far detail tiers. All nine material/sky/post/rendering shader programs compile and link using a real Mesa EGL GLES2 context. This is a shader check, not an interactive browser rendering test.

### Before and after (representative mock runs)
| Metric | v3.5 | v3.6 |
|---|---:|---:|
| Static chunks | 506 | 506 |
| Packed static CPU mesh, rounded | 58 MiB | 59 MiB (desktop) |
| Initial visible static triangles, desktop | 100,562 | 100,562 |
| Initial visible static triangles, mobile | 72,268 | 72,268 |
| Representative near car geometry, desktop | 3,504 | 3,856 |
| Representative near car geometry, mobile | 3,184 | 3,360 |
| Far car geometry | 1,104 | 1,104 |
| Desktop warmed mock CPU samples, ms | 89, 21, 18, 27, 16, 14 | 145, 22, 29, 21, 22, 14 |

Mock CPU timings are variable and include JS/game work, not GPU draws. Static triangle counts describe the original spawn area, not the additional bridge geometry visible near each bridge. No actual FPS or device performance guarantee is made.

### Files changed
- New: curved-vehicles.js (rounded ring loft and heavy vehicle geometry); flyovers.js (three layered road surfaces and traffic).
- Modified: game.js, vehicles.js, world-upgrade.js, characters.js, police.js, realism.js, action.js, index.html, release.js, assets/readme-badges.svg, tools/smoke-test.cjs, README.md, CHANGELOG.md, TESTING.md, ASSET_CREDITS.md.
- Removed project files: none. The obsolete profilePrism and beveledBody helpers have been replaced by curvedLoft. Existing runtime assets remain referenced.

### Known limitations and actual on-device checks still needed
- The curved panels are stylized original geometry, not photoreal CAD models. Existing face-derived shading, approximate collision envelopes, opaque heavy-vehicle glazing and older lightweight trim/interior details remain; no full mesh-normal overhaul or realistic deformation physics.
- Three straight, two-lane flyovers reuse the existing map. Their compressed ramps, especially the railway approach, are steeper than ideal real-world engineering. This is not a generalized multilevel interchange system. Ground crossing and deck navigation are separate, but intersection turning, pedestrian interactions, police behavior and traffic recovery are still arcade approximations. Only current/starter vehicle and player deck identity are persisted, not the entire NPC traffic state.
- No executable interactive Chromium installation was available here. Real screenshots, visual verification, traffic behavior during long sessions, touch controls, audio quality, browser console, and Iris Xe/Android/iOS FPS still require actual device testing. Use Auto or Medium with 30 FPS cap if High is too demanding.
- Export a save before replacing the previous release. Open index.html, test at each flyover (both directions, walk/drive, cars above and below, entering/exiting, police chase, save/reload), then check all vehicle types, Hindi dialogue, missions, shops and fuel/charge. Confirm v3.6 on home screen.

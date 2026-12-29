<div align="center">

<img src="assets/readme-banner.svg" alt="Grand Theft Bawal — Har mod pe bawal!" width="100%">

<br>

<a href="https://grand-theft-bawal.vercel.app/"><img src="assets/readme-play.svg" alt="PLAY GAME" width="266"></a>

<br>

<img src="assets/readme-badges.svg" alt="v3.6 Beta | Browser game | Free to play | Mobile + PC | Made in India" width="622">

**No download. No login. Just open the game and enjoy the bawal.**

</div>

---

## 🎮 Welcome to Grand Theft Bawal!

GTB is an original, free-to-play 3D open-world browser game inspired by everyday life in India. Explore the fictional Senthal and Bawal Nagar, drive through crowded streets, meet funny locals and earn in-game rupees. Every session can bring different surprises!

## ✨ What's new in v3.6 Beta? — Realistic Vehicles & Flyovers

- 🚗 **Curved vehicles:** original rounded cross-section bodywork for hatchbacks, sedans, SUVs, sports cars and police cars; more rounded scooter, motorcycle and tuk-tuk panels.
- 🚛 **Long-nose trucks and buses:** prominent bonnets, tall cabs, grilles, mirrors, shaped bumpers, wheel arches and animated wheels.
- 🛣️ **Three drivable flyovers:** Sunehri City Flyover, Gulmohar Bypass and Kisan Mandi Rail Overbridge, with ramps, concrete barriers, lane markings, pillars, streetlights and signs.
- 🚦 **Layer-aware traffic:** NPC drivers can cross elevated roads while ground traffic passes underneath. Collision checks, vehicle entry/exit, camera height, suspension, lights and shadows account for the deck.
- 🗺️ **Navigation:** flyovers are shown on the map; elevated road routes connect through their ramp endpoints, including police route planning.
- 💾 **Progress:** optional deck identity is saved for the player, starter and current vehicle; older saves still load.
- ⚡ **Performance:** lower-detail curved geometry at distance and on mobile, using the existing cached WebGL 1 pipeline. No new external assets or runtime dependencies.

See [testing and known limitations](TESTING.md). The live link may still serve an earlier version until this release is deployed.

<details>
<summary>📜 Previous versions — expand version history</summary>

<details>
<summary>⚡ v3.5 Beta — Performance & Polish (combined v3.1–v3.5)</summary>

**Combined update: all improvements from v3.1 Beta through v3.5 Beta.** No intermediate release is required.

### 🧍 v3.1 — Human Motion

- 🧍 **Articulated character rig:** original connected torso, head, arms, hands, legs and shoes with separately posed joints for the player and nearby people.
- 🚶 **Natural movement:** distance-driven walk/run rhythm, stance and swing phases, two-bone knee IK, ground-aware feet, jump and landing pose blending.
- 👕 **Character details:** varied skin, clothing, hair, blinking, subtle torso movement and police uniform details.
- 🚘 **On-foot collision:** player and nearby ordinary pedestrians avoid car footprints instead of walking directly through them.
- ⚡ **Performance:** cached body-part meshes, bounded nearby rig budget, and the original character renderer retained for distant actors, lower graphics, seated and impact poses.
- 🔢 **Correct version display:** home page and browser tab now read the current release from release.js. README version badge and static fallback are synchronized with an optional maintenance command.
- 💾 Existing map, vehicles, traffic, jobs, Hindi voices and saved progress remain. See [testing notes](TESTING.md).

### 🚗 v3.2 — Advanced Driving

- 🚗 **Vehicle handling:** differentiated acceleration, speed-sensitive steering, brake-before-reverse, automatic torque shifts, slope resistance and wet/off-road grip.
- 🛞 **Suspension:** sprung chassis pitch and roll, acceleration/braking load transfer, terrain-following wheels and bike lean.
- 🏎️ **Original car contours:** revised hatchback, sedan, SUV and sports-car body profiles; detailed wheel sidewalls, rims and five-spoke alloy geometry.
- 🚛 **Vehicle variety:** more detailed bus, truck, tuk-tuk, motorcycle and electric scooter models, including trim and cab/roof accents.
- 💡 **Functional lights:** brake/reverse, indicators and emergency lights track suspension movement; AI deceleration lights up brake lamps.
- 🎚️ **Drivetrain feedback:** compact gear/RPM or electric readout and RPM-linked engine sound.
- ⚡ **Performance:** near mesh detail uses cached parts and reduced mobile wheel segments; far geometry stays lightweight.
- 💾 Previous v3.1 character upgrade, map, voices, missions, fuel/battery rates and save compatibility retained.

### 🚔 v3.3 — City Response

- 🚔 **Police response:** up to three pursuing police cars on desktop (two on mobile), scaling with wanted level on the existing five-star system.
- 🗺️ **Smarter pursuit:** A* navigation on the existing road network, last-seen tracking, traffic spacing and stuck-car recovery.
- 🚧 **Arcade barricades:** at three stars or higher, a temporary two-car formation may appear on suitable wide roads, with map markers and a passable gap.
- 💥 **Interactive roadside objects:** added bollards and barricades alongside cones, crates and bins; vehicle-footprint impacts, dust and tumbling feedback.
- ⚡ **Bounded physics:** at most 30 moving props; distant, clear prop sites can restore after an impact.
- 💾 Existing missions, Indian streets, Hindi voice mix, fuel, traffic signals, graphics settings and save compatibility retained.

### 🎥 v3.4 — Scenic Drive

- 🎥 **Cinematic driving view:** smoother speed-sensitive framing, gentle camera drift, look-ahead and the existing obstacle protection. Press V or tap View.
- 🗺️ **Scenic routes:** choose from seven Indian-world destinations in the pause menu, including Senthal, the mela, Sunehri City, the lakeside and rural markets.
- 🌅 **World settings:** choose sunrise, midday, golden hour, blue hour or night; optionally hold the time of day and select any existing weather or automatic weather.
- 🎨 **Personal vehicle paint:** select eight original colours at a service stop for ₹250 in-game cash or UPI; applies to your starter supercar and showroom purchases.
- 💾 **Better ownership persistence:** starter paint and the identity of purchased vehicles survive save/reload, including when a purchased car is being driven away from its parking space.
- ⚡ Existing traffic, physics, police response, Hindi voices, saves and adaptive graphics remain; no new assets or rendering passes required.

### ⚡ v3.5 — Performance & Polish

- 🗺️ **Faster world selection:** spatial indexing of terrain chunks for main rendering, reflection, shadow and predictive-loading passes, plus countryside vegetation selection. The same eligible geometry is retained.
- 🧠 **Memory management:** least-recently-used character and car mesh caches; inactive entity GPU buffers are released toward mobile/desktop memory targets while geometry used in the current frame is protected.
- 🔋 **Reduced background work:** a static pause menu redraws about once a second or immediately when world/graphics settings change; rendering is skipped when the document is hidden.
- 🌅 **Camera polish:** sky perspective now uses the same field of view as the cinematic camera and reflected scene.
- 💾 **Save protection:** stores the previous valid local save, automatically recovers it when the primary save is unreadable, rejects malformed imports and resets the backup with a confirmed new game. Existing save format and export/import support remain.
- 📊 **Optional debug diagnostics:** see candidate chunk counts, entity GPU mesh estimates, world mesh memory, adaptive render scale and FPS using F2.
- 🧪 **Tested release:** 150 exact-match world queries, all three simulated device profiles and all nine shader programs passed. Real Iris Xe/mobile FPS and visual/audio quality still require on-device testing.

</details>

<details>
<summary>🎥 v3.4 Beta — Scenic Drive</summary>

- 🎥 **Cinematic driving view:** smoother speed-sensitive framing, gentle camera drift, look-ahead and the existing obstacle protection. Press V or tap View.
- 🗺️ **Scenic routes:** choose from seven Indian-world destinations in the pause menu, including Senthal, the mela, Sunehri City, the lakeside and rural markets.
- 🌅 **World settings:** choose sunrise, midday, golden hour, blue hour or night; optionally hold the time of day and select any existing weather or automatic weather.
- 🎨 **Personal vehicle paint:** select eight original colours at a service stop for ₹250 in-game cash or UPI; applies to your starter supercar and showroom purchases.
- 💾 **Better ownership persistence:** starter paint and the identity of purchased vehicles survive save/reload, including when a purchased car is being driven away from its parking space.
- ⚡ Existing traffic, physics, police response, Hindi voices, saves and adaptive graphics remain; no new assets or rendering passes required.

</details>

<details>
<summary>🚔 v3.3 Beta — City Response</summary>

- 🚔 **Police response:** up to three pursuing police cars on desktop (two on mobile), scaling with wanted level on the existing five-star system.
- 🗺️ **Smarter pursuit:** A* navigation on the existing road network, last-seen tracking, traffic spacing and stuck-car recovery.
- 🚧 **Arcade barricades:** at three stars or higher, a temporary two-car formation may appear on suitable wide roads, with map markers and a passable gap.
- 💥 **Interactive roadside objects:** added bollards and barricades alongside cones, crates and bins; vehicle-footprint impacts, dust and tumbling feedback.
- ⚡ **Bounded physics:** at most 30 moving props; distant, clear prop sites can restore after an impact.
- 💾 Existing missions, Indian streets, Hindi voice mix, fuel, traffic signals, graphics settings and save compatibility retained.

</details>

<details>
<summary>🚗 v3.2 Beta — Advanced Driving</summary>

- 🚗 **Vehicle handling:** differentiated acceleration, speed-sensitive steering, brake-before-reverse, automatic torque shifts, slope resistance and wet/off-road grip.
- 🛞 **Suspension:** sprung chassis pitch and roll, acceleration/braking load transfer, terrain-following wheels and bike lean.
- 🏎️ **Original car contours:** revised hatchback, sedan, SUV and sports-car body profiles; detailed wheel sidewalls, rims and five-spoke alloy geometry.
- 🚛 **Vehicle variety:** more detailed bus, truck, tuk-tuk, motorcycle and electric scooter models, including trim and cab/roof accents.
- 💡 **Functional lights:** brake/reverse, indicators and emergency lights track suspension movement; AI deceleration lights up brake lamps.
- 🎚️ **Drivetrain feedback:** compact gear/RPM or electric readout and RPM-linked engine sound.
- ⚡ **Performance:** near mesh detail uses cached parts and reduced mobile wheel segments; far geometry stays lightweight.
- 💾 Previous v3.1 character upgrade, map, voices, missions, fuel/battery rates and save compatibility retained.

</details>

<details>
<summary>🧍 v3.1 Beta — Human Motion</summary>

- 🧍 **Articulated character rig:** original connected torso, head, arms, hands, legs and shoes with separately posed joints for the player and nearby people.
- 🚶 **Natural movement:** distance-driven walk/run rhythm, stance and swing phases, two-bone knee IK, ground-aware feet, jump and landing pose blending.
- 👕 **Character details:** varied skin, clothing, hair, blinking, subtle torso movement and police uniform details.
- 🚘 **On-foot collision:** player and nearby ordinary pedestrians avoid car footprints instead of walking directly through them.
- ⚡ **Performance:** cached body-part meshes, bounded nearby rig budget, and the original character renderer retained for distant actors, lower graphics, seated and impact poses.
- 🔢 **Correct version display:** home page and browser tab now read the current release from release.js. README version badge and static fallback are synchronized with an optional maintenance command.
- 💾 Existing map, vehicles, traffic, jobs, Hindi voices and saved progress remain. See [testing notes](TESTING.md).

</details>

<details>
<summary>🏎️ v3.0 Beta — Action & Immersion</summary>

- 🏎️ **Driving feedback:** steering-dependent grip loss, controlled handbrake sliding and tyre tracks that follow rear wheels and fade after 42 seconds.
- 🔊 **Tyre audio & particles:** an original filtered tyre-scrub sound and short dust/spray puffs linked to slip; the shared audio limiter and mute controls remain.
- 🚧 **Interactive street furniture:** cones, crates and bins can tumble when struck; their collisions are removed and restored only when the area is clear.
- 🚔 **Police chase AI:** the pursuit car uses the existing road graph, checks traffic and solid collisions, and attempts a short reverse when stuck. Emergency lights flash only during the active chase.
- 🚘 **Vehicle realism:** rotating wheels follow actual travelled distance and wheel size, with curved arch trim, added cabin details and a simpler cached distant model.
- 🚶 **Walking animation:** gait responds to actual displacement rather than just a clock; nearby idle characters have subtle breathing.
- 💾 Existing map, missions, traffic rules, saves, Hindi audio and HD signs are retained. See [testing notes](TESTING.md) for actual validation and limitations.

</details>

<details>
<summary>🚆 v2.9 Beta — Living Streets & Railways</summary>

- 🏘️ **More detailed Senthal:** 170 façades with shop shutter, window, roof, drainpipe or balcony details, 460 roadside drainage details and 118 road patches.
- 🌳 **Natural foliage:** new tapered branches, irregular leaf clusters and additional street landscaping with power poles and cables.
- 🚆 **Living railway:** an original locomotive with passenger or freight coaches, a timed halt, smoothly moving gates, warning lights, rail audio and waiting passengers.
- 🚙 **Vehicle variety:** Kisan pickup and Parcel van models, visible nearby drivers and distinct handling for the new body styles.
- 🧍 **Character detail:** improved hair, fingers, shoes and occasional standing phone poses on the existing articulated human mesh.
- 🌫️ **Weather:** light rain, thunderstorms, winter fog and dusty haze join existing weather, plus moonlight sky detail.
- 🎥 **Camera:** height-aware obstacle avoidance and a fifth view (first person on foot / hood in vehicles).
- ⚙️ **Optimization:** distance-culling for façade detail, plus Very Low and Custom graphics settings.
- 💾 Existing shops, missions, controls, Hindi voices, saves and v2.8 HD signs remain. See [asset credits](ASSET_CREDITS.md) and [testing notes](TESTING.md).

</details>

<details>
<summary>🪧 v2.8 Beta — HD Signboards</summary>

- 🪧 **HD shop and road signs:** sharper lettering, natural text proportions, high-contrast outlines, and up to 2048px textures.
- 🏪 **Better distance visibility:** storefronts, Faizan Enterprises, the mela, and other signs remain visible farther away, with mipmapping and optional anisotropic filtering.
- 📖 **Simplified changelog:** all older updates are inside one expandable version-history section.


</details>

<details>
<summary>🔊 v2.7 Beta — Balanced Audio</summary>


- 🔊 **Equal dialogue loudness:** all 82 bundled Hindi recordings are normalized, including 24 player replies. Real distance attenuation keeps faraway vendors quieter.
- 🚗 **More audible engines:** stronger vehicle engine sound that changes with speed/type, plus three pooled nearby traffic engine sources.
- 🎚️ **Controlled audio mix:** a shared safety compressor helps prevent clipping, with gentle background dialogue ducking during conversations.

</details>

<details>
<summary>🌿 Previous update (v2.6 Beta — Natural Open World)</summary>

- 🏞️ **Scenic highway:** new southern countryside with layered Perlin elevations, 98 connected spline road sections, roadside lamps, curved pavements and guardrail details. Map and pin routing extend into this area.
- 🌳 **Natural vegetation:** 650 deterministic Poisson-spaced trees, shrubs, grasses and rocks; four shared instanced meshes, gust-driven foliage and rooted grass.
- 🎨 **Terrain materials:** multi-way procedural grass, earth and rock blending, wet soil, restrained localized snowfall, and improved lake depth tint and ripple refraction approximation.
- ☁️ **Atmosphere:** layered moving clouds on higher desktop quality, Rayleigh/Mie-inspired sky and soft procedural cloud shadows.
- 🚶 **Ground-aware animation:** two-bone foot placement on the new hills, terrain-following vehicle pose and player car steering-hand IK on higher detail.
- ⚡ **Streaming:** predictive, bounded idle-time GPU chunk uploads; existing frustum, eviction, and adaptive resolution systems remain.
- 🛠️ Actual browser / Iris Xe FPS has not been verified. Terrain and world collision remain single-layer, and the cloud and water optical effects are lightweight approximations.

</details>

<details>
<summary>📜 Previous updates (v2.5 Beta — Performance & Driving Quality of Life)</summary>

- ⛽ **70% slower fuel and battery drain:** all vehicles consume 30% of their v2.4 per-distance energy; idle use remains zero. Refill prices and charging behavior are unchanged.
- ⚡ **Smarter rendering:** world chunks and shop signs outside the camera frustum are skipped, including mirrored views and shadow-map chunks where applicable.
- 🚦 **Traffic optimization:** a nearby-vehicle spatial grid avoids scanning distant cars during small physics steps while retaining the existing exact collision checks, following rules and signals.
- 🎚️ **Adaptive resolution recovery:** scale drops under sustained pressure and recovers gradually when frame rates stabilize. Menus and the full map do not influence adaptation.
- 🧠 **GPU cache management:** stale static meshes and sign textures are released; the renderer avoids unnecessary canvas resizing and limits its internal pixel budget.
- 🏎️ **Find My Car:** the map highlights your saved Vortex GT; the My car button centers on it and pins a road route when it is far away. Existing saves without a starter do not get overwritten.
- 🗺️ **Efficient full map:** the game pauses its 3D rendering while the full map is open.
- 📊 **Optional debug HUD (F2):** view FPS, adaptive scale, submitted chunk draws and streamed static mesh memory.
- 🎮 All earlier features remain included, including the new starter supercar, original weather, advanced graphics and Hindi dialogue.

</details>

<details>
<summary>📜 Previous updates (v2.4 Beta — Advanced Realism)</summary>

- 🏎️ **Your own supercar:** a free red Vortex GT waits beside the player when starting a new game. Full fuel and condition, with ₹20,000 cash unchanged. Its parked position and condition are saved; older saves are not overwritten.
- ✨ **Clearcoat and metallic flakes:** layered vehicle paint, subtle close-up sparkle and glossy Fresnel highlights.
- 🪞 **Dynamic reflections:** existing mirrored lake and road reflections, plus position-dependent HDR environment lighting with approximate nearby building silhouettes.
- 🧱 **Parallax occlusion:** near-field relief on asphalt, paving, brick and shutter textures, derived from the procedural color atlas.
- 🌳 **Procedural detail:** roof parapets, vents, solar panel details, translucent/backlit moving foliage.
- 🌑 **Two shadow ranges:** Ultra uses nested near/far directional depth maps with soft transition; High uses a single map and lower settings retain simpler shadows.
- 💧 **Ripple effects:** animated rain impact rings and boat wakes on the park lake.
- 💨 **Smoke and atmosphere:** layered sprite-density smoke, depth-aware heat shimmer and subtle screen-space sun shafts.
- 🎥 **Object motion blur:** nearby rigid vehicle and pedestrian meshes contribute to a separate velocity pass on supported desktop High/Ultra, with depth rejection. Turn motion off in advanced graphics settings.
- 📱 **Performance:** costly additions are bounded or skipped on lower/mobile presets; existing light snow remains. No external assets or services.

</details>

<details>
<summary>📜 Previous updates (v2.3 Beta — Cinematic Realism & Monsoon)</summary>

- 🌅 **Cinematic sky:** warm evening highlights, pink-tinted clouds, cooler shadow tones and sky-matched procedural environment reflections.
- 🌳 **Directional soft shadows:** compatible desktop High/Ultra supports real depth shadow mapping; lighter projected/contact shadows are used as fallbacks.
- 🌊 **Green Belt lake:** a freshwater park lake with animated ripples and Fresnel reflections. High/Ultra desktop renders the mirrored surroundings when nearby; lower settings and mobile use environment reflections.
- 💡 **Headlight shafts:** tapered, depth-tested light beams in rain and evening haze, alongside existing ground glow.
- 🎞️ **Filmic finishing:** subtle vignette, fine film grain and restrained warm-highlight/cool-shadow grading.
- 🚘 **Driving motion blur:** depth-reprojected camera motion on compatible desktop High/Ultra settings, with a protected focus region around the player's vehicle. Toggle in advanced graphics settings.
- 🌧️ **Monsoon atmosphere:** ground rain splashes, drifting mist, palm movement, sparse distant lightning and umbrellas on some pedestrians.
- 💡 **Living nights:** nearby streetlights illuminate road surfaces, vehicles and people; storefront signs and lamps appear in supported reflections.
- 🌊 **Lakeside life:** shoreline foam, fishing boats, benches, seated pedestrians, a chai stall and a balloon seller.
- ❄️ **Occasional light snowfall:** gently drifting flakes for 70–120 seconds, after cloudy weather. Snow disappears at ground contact; buildings, roads, trees and vehicles keep their original materials. No ice, frozen lake or city-wide snow coverage. Weather effects can be disabled in graphics settings.

</details>

<details>
<summary>📜 Previous updates (v2.2 Beta — Open World, Fuel & Navigation)</summary>

### Open World & Realism

- 🗺️ **3.2× larger world bounds:** nine new districts, connected roads, markets, villages, farmland, industrial area, a railway crossing and a raised road bridge.
- 🌆 **Sunehri City:** luxury high-rise district, glass towers, wide boulevards and new missions.
- 🎡 **Senthal Mela:** buy virtual tickets for the animated giant wheel, carousel or flying swings; explore food and clothing stalls.
- 🚘 **More vehicles:** hatchbacks, sedans, SUVs, buses, trucks, scooters, bikes and e-rickshaws; original Vortex GT and Falcon R supercars, 16 paint colors.
- 🚦 **Disciplined traffic:** left-hand lanes, red/amber stopping rules and turn indicators. Intentional wrong-side behavior removed.
- 🛞 **Better driving:** vehicle-specific acceleration, braking, grip, animated wheels, suspension movement and collision feedback.
- 🚶 **Improved characters:** articulated walking and running, different appearances and clothing, with distance-based detail.
- 🎥 **Camera and performance:** smoother follow camera, speed-sensitive field of view, cinematic view, proximity traffic, chunk streaming, geometry batching and GPU instancing where supported.
- ⚙️ **Custom graphics:** Auto, Low, Medium, High and Ultra with saved preferences and advanced settings.

### Fuel, traffic & navigation update

- ⛽ **Longer trips:** petrol and electric battery use is approximately 22–29× slower than before; no energy drain while stationary.
- 🔋 **Refill and recharge:** nine dedicated fuel/EV locations, plus the garage and showroom. Green map pins mark service points. Stop and press Q (or tap the refill button); pay virtual cash or UPI to restore 100%. When empty, a roadside refill popup appears. Tows take you to the nearest accessible dedicated fuel/EV station.
- 🚗 **Busier streets:** nearby traffic is replenished around the player, with more cars, buses, trucks, scooters, bikes and e-rickshaws; density scales for mobile and graphics settings.
- 🏍️ **Original two-wheelers:** Classic 350, City Commuter and Street Sport motorcycles; Volt Urban and Volt Max EV scooters. Different silhouettes, tanks/fairings, lights, mirrors, wheels and seats.
- 🍵 **Food and drinks:** walk up to a vendor and use the Buy food / drinks button or E/B; select an item, pay and gain stamina immediately.
- 📍 **Navigation:** click/tap the full map to set a destination. The purple route follows connected roads and reroutes while moving. The minimap rotates with your heading, keeping the player arrow pointing up. Clear pin to stop navigation.

### Rendering upgrades

- 🎨 **PBR materials:** metallic/roughness Cook–Torrance shading, normal maps and improved glass, paint, metal and asphalt.
- 🌤️ **Procedural HDRI lighting:** HDR radiance map follows the sun, sky, clouds and weather without downloading assets.
- 🌧️ **Planar reflections:** actual mirrored scene rendering on wet roads in desktop HD; lightweight sky reflections on mobile and lower settings.
- 🌫️ **Volumetric-style fog:** height-dependent atmospheric scattering and warm sun haze.
- 🌑 **Soft shadows:** feathered contact shadows on vehicles and pedestrians, plus the existing baked building shadows.
- 💨 **Particle effects:** world-space rain, dust, and damaged-vehicle smoke with adaptive limits.
- 🎞️ **Color grading:** warmer sunset colors, richer contrast and subtle saturation.

</details>

<details>
<summary>📜 Previous updates (v2.1, v2.0.1, v2.0 & v1.9)</summary>

### Street combat from v2.1

- 💵 **NPC cash drops:** NPCs can drop random virtual cash when hit. Walk over the money to collect it; collected cash is saved automatically.
- 🚘 **Three-hit vehicle impacts:** Distinct vehicle strikes count toward a permanent non-graphic NPC defeat for the current session.
- 👊 **Mouse combat:** Left-click to punch while walking, or use J. Mobile players can use the existing Punch button.

### Weather and time improvements from v2.0.1

- 🕰️ **Slower time:** A full in-game day now lasts 48 minutes of active play (one game hour equals two real minutes).
- 🌦️ **Natural weather:** Clear skies last 6–10 minutes, cloudy conditions 4–6 minutes, and rain 2–4 minutes. Clouds, rain, fog, road wetness and lighting fade smoothly instead of changing instantly. Weather progress is saved.

### Banking and police improvements from v2.0

- 🏧 **ATMs:** Explore 13 possible ATM locations across Senthal and Bawal Nagar. Look for the blue ATM pins on the map; walk up and press E (or K).
- 💵 **Wallet and bank:** New games start with ₹20,000 cash and ₹10,000 virtual bank money. Withdraw or deposit ₹500, ₹1,000 or ₹5,000; existing cash saves are preserved.
- 📲 **UPI:** Select Cash or UPI before buying snacks, groceries or vehicles. UPI spends virtual bank funds only.
- 🚨 **Arcade ATM heists:** A purely fictional optional game event. Nearby witnesses can shout and alert the police; each ATM has a five-minute cooldown.
- ⭐ **Five-star wanted level:** Grey outline stars remain visible; active wanted stars glow yellow.
- 👮 **Walking police:** Look for khaki-uniformed officers patrolling sidewalks, markets and the police chowki. A nearby officer can respond to a witnessed crime and stop a wanted player.
- 💾 **Save compatibility:** Bank funds and ATM cooldowns now persist locally. Older saves receive the starter bank balance once when upgraded.

### Visual improvements from v1.9

- 🛣️ **Sharper textures:** 2048 × 1024 procedural road, wall, brick, grass and metal textures, plus surface bump and roughness detail in HD.
- 🌅 **Improved atmosphere:** warm sunlight, world-facing clouds, sunset, nighttime and softer distance haze.
- 🚗 **Vehicle finish:** refined body details, sky-based paint and glass reflections, and simulated night headlight glow.
- 🌧️ **Rain effects:** wet asphalt sheen and more believable lighting in rainy weather.
- 🏘️ **Town detailing:** improved trees, building trim, rooftop tanks and shop/street materials.
- 📱 **Adaptive graphics:** HD is the default; Medium, Low and Potato remain available for slower devices.

> Graphics are original and stylized, not a photorealistic replica. Actual FPS depends on your device and browser.

</details>

</details>

## 🗺️ What can you do?

| | Gameplay |
|---|---|
| 🚘 | Walk, drive hatchbacks, sedans, SUVs, supercars, bikes, scooters, buses, trucks and tuk-tuks. |
| 🏙️ | Explore Senthal, local mohallas, the railway station, bazaar, countryside and Sunehri City. |
| 🛺 | Pick up passengers, visit busy tuk-tuk addas and earn fares. |
| 💸 | Complete simple missions, earn rupees, buy snacks or an electric scooter. |
| 🗣️ | Hear funny Hindi NPC conversations, greetings, arguments and local vendor calls. |
| 🚦 | Navigate left-hand traffic, signals, indicators, jams and unexpected events. |
| 🚨 | Encounter fictional police checks, pursuits and in-game challans. |
| 🛍️ | Visit Faizan Enterprises, roadside shops, food stalls and local markets. |
| 🎡 | Buy a virtual ride ticket and enjoy Senthal Mela. |
| 🌦️ | Experience changing weather, day/night cycles and spontaneous street events. |
| 🧭 | Open the interactive map, zoom, locate yourself and follow mission markers. |
| 💾 | Save your progress locally or export a backup. |

## 🕹️ How to play

### 💻 Laptop / PC

| Key | Action |
|---|---|
| **W A S D** | Walk / drive |
| **Mouse** | Look around (click the game first) |
| **Shift / Space** | Run / jump or brake |
| **F / E** | Enter or exit vehicle / interact with a mission, ATM or Mela ride |
| **K** | Direct ATM interaction |
| **G / B** | Talk / browse nearby shops |
| **P / V** | Open map / cycle five camera views |
| **H** | Horn |
| **J / Left mouse click** | Punch on foot |
| **C / Q / R / T** | Outfit / refill or charge / repair / tow stranded vehicle |
| **Esc** | Pause |

### 📱 Mobile

1. Open the [game link](https://grand-theft-bawal.vercel.app/).
2. Rotate your phone to landscape.
3. Use the on-screen joystick and action buttons. Drag the screen to look around.

## ⚙️ Graphics settings

Choose **Auto** for adaptive performance, or **Low / Medium / High / Ultra** to set your preferred quality. Advanced controls change render resolution, texture detail, shadows, reflections, view distance, population, vegetation, anti-aliasing, post-processing, optional driving motion blur, weather and FPS limit. Supported desktop settings enable wet-road planar reflections; mobile uses lightweight environment reflections. For integrated graphics, start with Auto or Medium and a 30 FPS cap. Actual frame rate depends on hardware. These are original procedural visuals with arcade physics, not a photorealistic GTA V replica. See [TESTING.md](TESTING.md) for verification and limitations.

## 💾 Your progress

Progress is saved in your browser, with a best-effort previous-save fallback in the same browser. Use **Export save** before switching browsers, devices or extracted ZIP versions; then **Import save** in the game to recover supported progress. All money and purchases are virtual, not real.

<details>
<summary>🛠️ Play offline / developer information</summary>

Extract the complete project and open `index.html`, or use a local static server. No build step, account, paid assets or external asset downloads. Game visuals and sound are bundled. Some additional Hindi dialogue uses the browser's installed Hindi voice when available.

Static deployment works with Vercel or Netlify. See [CHANGELOG.md](CHANGELOG.md) for previous versions and [TESTING.md](TESTING.md) for test coverage.

</details>

---

<div align="center">

**Created with ❤️ in India by Faizan Ali**

[Portfolio](https://dev-faizan.vercel.app/) · [GitHub](https://github.com/FaiizanAly) · [Instagram](https://www.instagram.com/faiizanaly/)

</div>

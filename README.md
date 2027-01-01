# CROSS AGAIN

**Original concept, game design and creative direction by [dinoen252](https://github.com/dinoen252)**

The featured Meshy model is the golden dragon dirt bike. It appears in the garage and on the track. Coach Rudi is the supporting rider.

A browser motocross game for one player and 15 computer-controlled rivals.

## Play offline

Extract the entire ZIP and open index.html in Chrome or Edge with WebGL 2 and hardware acceleration. Keep the files together. No downloads, account or server are required. Landscape is recommended on phones. For GitHub Pages, put the extracted files and folders at the publishing root so that index.html is at the top level.

## Sound

Click **PLAY NOW** or **Enable audio** once. The menu music starts after your first interaction. During the race intro the engine takes over. Engine pitch follows your speed, and you hear the crowd when you cross the finish line. **♪ ON** means sound is enabled. Click **♪ OFF** to restore it.

If all three sounds are silent, check the browser tab and system volume mixer. If you updated the game on GitHub Pages, refresh with Ctrl+F5. Keep the updated scripts together when replacing an older build.

## How to race

Select PLAY NOW, a bike livery, one of eight Coach Rudi kits, a track and a mode. The opening camera shows your bike and rider before the countdown. Select SKIP INTRO to go straight to the countdown.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | W or Up | GAS |
| Brake | S or Down | BRAKE |
| Steer | A/D or Left/Right | Left and right arrows |
| Backflip | Space | FLIP |
| Pause | P or Escape | PAUSE |

The camera follows the course. Steer across the track to counter drift in bends. Keep off the shoulders and avoid wet dark patches. The gold dot on the map is you, orange dots are opponents and the red square marks the line. Hold the throttle beyond the starting line and complete the full circuit.

Approach a crest above 72 km/h to perform a no-hander. Tap FLIP just before or at takeoff for a backflip. A complete rotation earns a short speed boost. Starting too late can cause a crash. A hard impact can throw both riders off their bikes. Recovery takes 2.65 seconds, followed by a brief period of protection.

Single Race ends after one circuit. In Championship Cup, win all five circuits in sequence, starting with your chosen track. Select NEXT ROUND after each win or RETRY ROUND after a loss. The champion can return to the main menu. Cup progress lasts for the current page session.

| Track | Distance | Ramps |
| --- | ---: | ---: |
| Merapi Ridge | 3.23 km | 12 |
| Red Mesa | 3.48 km | 13 |
| Alpine Rush | 3.64 km | 14 |
| Coral Bay | 3.32 km | 15 |
| Ash Valley | 3.89 km | 16 |

## Credits and files

| Contribution | Credit or location |
| --- | --- |
| Game creator and designer | dinoen252 |
| Main motorcycle model | Meshy AI · `assets/original/` |
| Supporting model | Coach Rudi · `assets/supporting/` |
| Development assistance | ChatGPT (Codex) |
| 3D rendering | Three.js with GLTFLoader |
| Typography | Anton and Barlow Condensed |
| Editable game code | `src/source.js` |
| Browser scripts | `assets/scripts/` |
| Third-party notices | [Licenses](licenses/THIRD-PARTY-NOTICES.txt) |

## Game Usage Policy

© 2027 dinoen252. All rights reserved.

Everyone is welcome to play CROSS AGAIN, share the game and post gameplay content, including videos and screenshots on social media.

You may not claim this game as your own creation, remove the original creator’s credits or falsely represent yourself as its developer.

**Original Creator** · [dinoen252](https://github.com/dinoen252)

Third-party components and generated assets remain subject to their applicable licenses and terms.

## Assets and implementation

- The supplied Meshy golden dirt bike GLB is included unchanged. Imperial Dragon uses its original finish. The other 17 liveries use color, stripe and emblem shaders on the same geometry. They have identical performance. At runtime, the wheel triangles are grouped around two separate axles. The angles are calculated from distance and tire radius. Small seam artifacts can appear where the original fused mesh meets the forks or chain.
- The rider uses the original coach_character_lite.glb from the tennis project. The eight options are different race kits and helmets for the same Coach Rudi. The game reuses the 52-bone hierarchy from the Royal Commander in The Last Rescue. New skin weights and procedural poses fit Rudi’s body, hand grips and fingers. The original tennis cap is visible in the garage. The racing helmet replaces it on the track. Opponents use lighter geometry for performance.
- Track geometry, terrain, cameras and arcade physics run locally. The sky, foliage, soil and menu background use generated image textures. The original instrumental menu music, motor and crowd effects were generated with OpenAI Sound. The engine pitch varies with speed. It is a synthesized sound design.
- coach.js embeds the unmodified coach model, its simplified racing mesh and the skeleton hierarchy. models.js contains the embedded bike, lighter meshes and texture data for offline loading. race.js is the browser bundle. source.js contains the editable gameplay source. The original GLB is retained separately for archival use. Changing it alone does not change the embedded model.
- The game bundles all three audio clips from `src/embedded-audio.js` into `assets/scripts/race.js`. The MP3 originals are archived in `assets/audio/`. The game uses Web Audio with an HTML audio fallback.
- To rebuild race.js from the source, install Node.js, run `npm install three@0.169.0 esbuild@0.28.2` in this directory, then run `npx esbuild src/source.js --bundle --minify --outfile=assets/scripts/race.js`. This is only necessary for developers editing the source.
- Three.js, Anton and Barlow Condensed license notices are included. Retain the original asset credits and combined third-party notices file with this build.

## Panduan singkat

Ekstrak ZIP sepenuhnya dan buka index.html di Chrome atau Edge. Tekan PLAY NOW, pilih motor, setelan Coach Rudi, lintasan dan mode. Tahan W untuk gas, A/D untuk mengarahkan motor, S untuk rem. Saat motor lepas dari tanjakan, tekan Spasi untuk salto atau biarkan pembalap melepas tangan otomatis. Tekan P untuk jeda. Hindari lumpur dan kurangi kecepatan menjelang tikungan tajam. Di Cup, menangkan kelima ronde tanpa menutup atau memuat ulang halaman.


### Suara game

Klik **PLAY NOW** atau **Enable audio** untuk memulai musik menu. Mesin terdengar sejak adegan sebelum start. Sorakan terdengar setelah melewati garis finis. Jika tertulis **♪ OFF**, klik untuk mengaktifkan suara. Jika semua suara masih hilang, cek apakah tab browser atau volume browser di Windows dimatikan. Untuk versi lama di GitHub Pages, perbarui semua file lalu tekan Ctrl+F5.

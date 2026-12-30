# Pippo Poppi MX

Motocross physics in the browser. The bike and the rider are separate masses: one thumb rides the bike, the other moves your body. Plain HTML, CSS and JavaScript with a local copy of Three.js. No build step, no account, no server.

![Riding a berm](docs/screenshots/berm.jpg)

## Play

Choose **Ridge Valley MX** (1777 m outdoor), **Pippo Poppi Circuit** (1056 m original) or **Training area**. Both circuits save separate personal bests and sector times.

## V3 · Dynamic terrain

Choose **Settings → Terrain** from the main menu or while paused. The default is **Optimal / Realistic**, with a fresh surface. Try **Damp / High** with **Pre-rutted start** for an immediate look at the grooves. Choose **Optimal / Off** on a fresh track for the original surface physics.

- **Moisture** changes grip, rolling drag, soil softness, colour, dust and clods. Sand firms up when damp. Wet grass becomes slippery.
- **Evolution** controls how quickly grooves develop. Off freezes the existing shape. Low, Realistic and High scale wear by 0.45, 1 and 2.35.
- **Pre-rutted start** lays down two initial lines. Toggling it rebuilds the active surface and returns the bike to the start. Other venues apply the selected preset when opened.
- **Reset terrain** restores the selected starting surface on the active track. Disable pre-rutting for a clean grade. Ordinary bike resets and restarts keep the ruts.
- **Peak wear** reports the deepest grid displacement reached this session. Conditions are saved locally. Each track keeps its own wear in memory until the page reloads. Best laps remain per circuit across conditions.

Publish the extracted contents at the root of your GitHub Pages branch. No build step. Run `npm test` with Node to include the surface and mesh checks.

### Touch (hold the phone sideways)

| Control | Action |
| --- | --- |
| Left stick up / down | Throttle / both brakes |
| Left stick sideways | Steer and lean |
| Right stick up / down | Body forward / back |
| Right stick sideways | Body left / right |
| Rear brake (top left) | Rear brake only, for sliding and for lowering the nose in the air |
| Clutch (top right) | Pull the clutch |
| Stand, Reset, Camera, Pause | Sit or stand, get back on, change view, pause |

Settings, Touch: stick size, sensitivity, dead zone, curves, floating sticks, swapped sticks, a body stick that stays where you leave it, and a four-finger layout with separate throttle and front brake.

### Keyboard and gamepad

W/S throttle and brakes, A/D steer, arrows body, Space rear brake, Shift clutch, C sit or stand, V camera, R reset, P or Esc pause, M mute, T slow motion, F2 telemetry.

Standard gamepad: left stick steers, right stick moves the body, right trigger throttle, left trigger front brake, A rear brake, LB clutch, B reset, X sit or stand, Y camera, Start pause.

### Riding tips

- Body back keeps the front light over bumps and off jumps. Body forward keeps it down when accelerating uphill.
- In the air, throttle lifts the nose and the rear brake drops it.
- Stand for jumps and rough ground, sit for corners.
- If you crash too often, choose **Beginner** in Settings, Riding.

| Riding help | What it does |
| --- | --- |
| Beginner | Strong balance help, limits lean to the available grip, limits wheelies, wheelspin and wheel lock |
| Simulation (default) | Weaker balance help and limits; the rear wheel can lock and slide |
| Expert | Small low-speed balance help and partial slide correction only |

## Publish on GitHub Pages

1. Put the contents of this folder in the root of a repository (`index.html` must be at the top level).
2. In Settings, Pages, choose *Deploy from a branch*, `main`, `/ (root)`.

All paths are relative, so any repository name works. If you publish somewhere else, change the `og:` addresses in `index.html`.

To run it locally, use a web server, because browsers block JavaScript modules opened from a file: `python3 -m http.server 8000`, then open `http://localhost:8000`.

## On a phone

Needs WebGL 2 (iOS 15 or later, any recent Android Chrome). On iPhone, *Add to Home Screen* removes the browser bars. The game lowers its resolution if frames are late; Settings, View has Low, Medium and High.

## Engineering mode

Settings, Engineering: live telemetry, force vectors and collision points, slow motion, autopilot, and a 120 Hz recording you can download as CSV.

## Configuration

Every physical parameter is in `js/config.js`, in SI units: `BIKE` (mass, geometry, suspension, brakes), `RIDER`, `ENGINE`, `GEARBOX`, `SURFACES`, `TIRE`, `ASSISTS`, `STEERING`, `CRASH`. The track is in `js/track/trackDefinition.js`. The equations are in [PHYSICS.md](PHYSICS.md).

## Tests

`npm test` (Node 18 or later, nothing to install) runs the 12 physics tests and the ride tests. The latest physics results are in [docs/VALIDATION.md](docs/VALIDATION.md); `node tests/physicsTests.js --write` updates them.

## Known limitations

- Fences, trees and banners are scenery: you ride through them.
- The ground does not form ruts.
- Parameters are plausible for a 250 four-stroke but were not fitted to a real bike.
- The first-person view shows the front of the bike but no hands or handlebar controls.

## Privacy

The best lap and settings stay in the browser. The page also loads a GoatCounter visit counter (no cookies); on `github.io` the menu shows the play count. The game runs without it: delete the two scripts at the end of `index.html` to remove it.

## Licence

MIT, Pippo Poppi Games. Three.js r170 is MIT, see `vendor/three.LICENSE.txt`.

## Suspension setup

Open Settings → Suspension from the menu or while paused. Changes apply when riding resumes, including during a jump. Restart at the same spot for a clean comparison.

- Stock restores the original forces. Soft reduces spring rates and compression damping for bumps, with less bottoming margin.
- Jump uses 85% fork rebound, 85% shock compression and 135% shock rebound. The fork extends more freely and the rear extends more slowly.
- Custom holds the last slider settings locally. Selecting a preset keeps Custom until you edit a slider on that preset. Restore defaults clears Custom too.

Each end has independent spring rate (both polynomial coefficients), preload offset in N, compression, fast compression and rebound damping. Rear values refer to the wheel. Fast compression scales the slope above 1.6 m/s in addition to the compression setting. Bump stops, travel, tyre model, assists and crash criteria are unchanged.

Run `node tests/setupTests.js` for repeated jumps on the second Training ramp. The rider stands with 25% throttle from x=68 m and z=15 m. Speeds are initial speeds, not takeoff speeds. Pitch is measured in degrees from horizontal on the first grounded step. The drift trials add lateral velocity to both rider and chassis after 0.4 s in flight. They do not model every possible landing angle.

## V2 · Riding and tracks

Upload the extracted files to the publishing directory on GitHub Pages with index.html at the root. No build required. Run npm test locally with Node to check the physics and both tracks.

Ridge Valley starts with a long straight. The following speeds in km/h at the lip are starting points for practice. They come from scripted runs in Simulation with the rider standing, using the stock setup. Body position, throttle and the line through the approach all matter.

| Jump | Suggested lip speed | Distance from lip to first contact in test |
|---|---:|---:|
| Skyline | 70 | 22 m |
| Drop | 71 | 22.7 m |
| Ridge double | 59 | 18.2 m |
| Valley flight | 81 | 29.2 m |

Run node tests/flights.js to repeat the sweep. Output columns are jump, lip speed (km/h), approximate horizontal distance along the track (m), peak rider preparation and crash reason. Run node tests/launch.js for step throttle tests. It prints throttle fraction, largest change in sampled clutch torque over one 120 Hz step in the first half second (Nm), speeds at 0.1, 0.2, 0.5, 1 and 2 s (km/h), and crash flag.

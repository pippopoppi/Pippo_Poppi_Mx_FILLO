# Pippo Poppi MX

Motocross physics in the browser. The bike and the rider are separate masses: one thumb rides the bike, the other moves your body. Plain HTML, CSS and JavaScript with a local copy of Three.js. No build step, no account, no server.

![Riding a berm](docs/screenshots/berm.jpg)

## Play

Tap **Ride the circuit** for a 1056 m lap with a timer and a saved best lap, or **Training area** for jumps, drops and open space.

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

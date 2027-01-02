# Interactive 3D Badge

An interactive portfolio card for **[Dehemi Wijesuriya](https://www.linkedin.com/in/dehemiwijesuriya)**. Drag the badge and let it swing on its lanyard, then double-click either edge to flip it over and scan the LinkedIn QR code.

**[Try the live demo ↗](https://dehemi-badge.onrender.com/)** · [Controls](#controls) · [Run locally](#run-locally) · [How it works](#how-it-works)

| Front · Profile and contact links | Back · LinkedIn QR code |
| :---: | :---: |
| ![Front of the badge showing Dehemi’s photo, name, role and contact icons](docs/images/badge-front.png) | ![Reverse of the badge showing a scannable LinkedIn QR code](docs/images/badge-back.png) |

## Controls

| Action | Mouse | Touch |
| --- | --- | --- |
| Move the badge | Click and drag | Touch and drag |
| Let it swing | Release the mouse button | Lift your finger |
| Stop the motion | Click the badge or background | Tap the badge or background |
| Flip left or right | Double-click the corresponding half | Double-tap the corresponding half |
| Zoom | Scroll the wheel | Pinch with two fingers |

### First visit

A translucent hand demonstrates the gestures directly on the badge. It lifts and releases the card, then taps twice on each side to reveal the QR code and return to the front. Click, touch or scroll at any time to take control.

The guide runs once per browser profile and skips playback when reduced motion is enabled or local storage is unavailable.

## Run locally

Use Node.js 24, npm, Git and a WebGL-capable browser. The app runs entirely in the browser and requires no backend or API keys.

```bash
git clone https://github.com/dehemi21nova/interactive-3D-badge-dehemi.git
cd interactive-3D-badge-dehemi
npm ci
npm run dev
```

Open the URL printed by Vite, typically [localhost:5173](http://localhost:5173).

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint |
| `npm run build` | Type-check the project and build the static site in `dist/` |
| `npm run preview` | Serve the production build locally |

<details>
<summary>Replay the first-visit guide during testing</summary>

Open the browser console on the running site and run the following commands. They clear only the guide’s saved flag and reload the page.

```js
localStorage.removeItem("badge-guide-seen")
location.reload()
```

</details>

## How it works

The project uses **React, TypeScript and Vite**. React Three Fiber renders the Three.js scene, Drei provides camera controls and lighting, and Rapier simulates the hanging badge.

- **Card faces.** [InteractiveBadge](src/components/badge/InteractiveBadge.tsx) converts the React layouts into textures with `html-to-image`. [BadgeCard](src/components/badge/BadgeCard.tsx) keeps the GitHub, LinkedIn and email links clickable on the front.
- **Identity and QR code.** [Profile configuration](src/config/badgeConfig.ts) supplies the contact details. [LinkedInQR](src/components/badge/LinkedInQR.tsx) renders a QR code generated from the LinkedIn URL.
- **Lanyard.** [BadgeLanyard](src/components/badge/BadgeLanyard.tsx) shapes a ribbon around the simulated rope joints. A [canvas texture](src/utils/createLanyardTexture.ts) adds the woven pattern and lettering.
- **Interaction.** [BadgePhysics](src/components/badge/BadgePhysics.tsx) handles dragging, momentum and directional flips. [GhostHand](src/components/badge/GhostHand.tsx) calls the same controls during the first-visit demonstration.

## License

© 2026 [Dehemi Wijesuriya](https://github.com/dehemi21nova). All rights reserved.

Published for portfolio, demonstration and evaluation purposes. See the [license](LICENSE) for terms of use.

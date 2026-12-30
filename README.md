# 🪪 Interactive 3D Badge

> A digital identity card that behaves like a physical badge.

An interactive 3D web experience featuring a two-sided identity badge, a physics-driven lanyard and responsive pointer interaction. The project combines React-rendered card designs with Three.js and Rapier physics.

**Status:** Portfolio demonstration · Source available · Live demo not currently documented

[Developer profile](https://github.com/dehemi21nova)

---

## Contents

- [Features](#features)
- [Interaction controls](#interaction-controls)
- [How the 3D experience works](#how-the-3d-experience-works)
- [System architecture](#system-architecture)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Installation](#installation)
- [Configuration and customization](#configuration-and-customization)
- [Validation](#validation)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

- Interactive front and back badge designs.
- Physics-based lanyard with natural drag and release movement.
- Click-to-stabilize and background reset.
- Directional double-click flip with smooth 180-degree rotation.
- Dynamic textures generated from the front and back React components.
- QR code and social information components.
- TypeScript source and reusable 3D scene components.

## Interaction controls

| Interaction | Result |
| --- | --- |
| Drag the card | Move the card and its attached lanyard |
| Release | Allow natural swinging motion |
| Single click | Stabilize the badge |
| Left-side double click | Flip the badge in one direction |
| Right-side double click | Flip the badge in the opposite direction |
| Click the scene background | Reset toward a stable position |

## How the 3D experience works

### 1. Badge design and texture generation

`BadgeFront.tsx` and `BadgeBack.tsx` render the visual identity-card layouts. `InteractiveBadge.tsx` waits for the card content (including the QR code), converts the rendered layouts to images with `html-to-image`, and makes those images available as textures for the 3D scene. A mutation observer monitors relevant card changes so textures can be refreshed.

### 2. 3D scene

React Three Fiber provides a React interface to Three.js. `BadgeScene.tsx` configures the scene and physics context. The card, clip and lanyard are implemented as separate components, separating rendering from interactive physics.

### 3. Physics and pointer input

`BadgePhysics.tsx` uses Rapier rigid bodies, a fixed anchor and connected lanyard segments. Pointer movement drives the drag state; release velocity is bounded and the physics engine determines the resulting movement.

The component tracks pointer interaction, click timing and rotation to distinguish dragging, stabilization and directional flipping.

### 4. QR and profile data

Badge configuration is maintained in `src/config/badgeConfig.ts`. `useQRCode.ts` and the QR generation utility support the badge's QR display. Review public-facing identifiers and links before changing the card.

## System architecture

```mermaid
flowchart TD
    A[Badge configuration] --> B[Front and back React layouts]
    A --> C[QR generation]
    C --> B
    B --> D[HTML to image textures]
    D --> E[Three.js badge scene]
    F[Pointer input] --> G[Rapier physics and interaction state]
    G --> E
    E --> H[WebGL canvas]
```

## Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI | React, TypeScript | Card layouts and interaction state |
| Build | Vite | Local development and production build |
| 3D renderer | Three.js, React Three Fiber | Rendering and scene management |
| Scene helpers | React Three Drei | 3D development utilities |
| Physics | React Three Rapier | Rigid bodies and physical constraints |
| Texture generation | html-to-image | Convert HTML card layouts to image textures |
| QR | qrcode | Generate the badge QR image |
| Lanyard geometry | meshline | Line rendering utilities |

See [package.json](package.json) for exact dependency versions.

## Project structure

```text
interactive-3D-badge-dehemi/
├── public/images/
├── src/
│   ├── components/badge/
│   │   ├── BadgeFront.tsx
│   │   ├── BadgeBack.tsx
│   │   ├── BadgeCard.tsx
│   │   ├── BadgeClip.tsx
│   │   ├── BadgeLanyard.tsx
│   │   ├── BadgePhysics.tsx
│   │   ├── BadgeScene.tsx
│   │   ├── BadgeSocials.tsx
│   │   ├── InteractiveBadge.tsx
│   │   └── LinkedInQR.tsx
│   ├── config/badgeConfig.ts
│   ├── hooks/useQRCode.ts
│   ├── utils/generateQRCode.ts
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── LICENSE
```

## Installation

Requirements: Node.js 24 (recommended; matches the proposed CI workflow), npm, Git and a WebGL-capable browser.

```bash
git clone https://github.com/dehemi21nova/interactive-3D-badge-dehemi.git
cd interactive-3D-badge-dehemi
npm ci
npm run dev
```

Open the local URL shown by Vite (normally `http://localhost:5173`).

## Configuration and customization

| Change | Source location |
| --- | --- |
| Identity and social links | `src/config/badgeConfig.ts` |
| Front and back appearance | `BadgeFront.tsx` / `BadgeBack.tsx` |
| Physics and flip behavior | `BadgePhysics.tsx` |
| Scene and lanyard | `BadgeScene.tsx` / `BadgeLanyard.tsx` |
| QR generation | `useQRCode.ts`, `utils/generateQRCode.ts` |

No server-side credentials are necessary for the core local 3D experience.

## Validation

```bash
npm run lint
npm run build
npm run preview
```

The build script invokes TypeScript and Vite. For production output, see the generated `dist/` directory after a successful build. Review the [proposed CI workflow](https://github.com/dehemi21nova/interactive-3D-badge-dehemi/pull/3) and its results; it has not been merged into the default branch at the time of this documentation review.

### Manual interaction checklist

- Test both card faces and the QR display.
- Drag and release the card several times.
- Verify single-click stabilization, both flip directions and background reset.
- Confirm the scene renders on the intended browser and viewport.

No recorded screenshots or benchmark results are asserted here. Add actual screenshots or a screen recording after verifying the running demonstration.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Blank or unavailable scene | Verify WebGL is enabled and inspect browser console errors. |
| Missing badge texture | Verify profile image paths and that the QR/content finishes loading. |
| Unexpected drag behavior | Review pointer events and physics state in `BadgePhysics.tsx`. |
| Build error | Use the locked dependencies with `npm ci` and review TypeScript errors. |

## Developer

**Dehemi Wijesuriya** · [GitHub](https://github.com/dehemi21nova)

## License

Copyright © 2026 Dehemi Wijesuriya. All rights reserved.

This project is published for portfolio, demonstration and evaluation purposes. Unauthorized reuse and republication are prohibited. Refer to [LICENSE](LICENSE) for the existing terms.

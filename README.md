# Derry Parmanto — The Multiversal Portfolio

> **Datawise & Design · Millennia World School**  
> The Multiversal Archive — Vol. 01 | Semester 1, 2026–2027

An interactive creative portfolio combining visual design, digital media, data reporting, professional development, and cinematic web experiences. Inspired by the TVA, Doctor Doom, and the multiverse, the site presents professional work through four interconnected realities.

![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black) ![React](https://img.shields.io/badge/React-19.2.4-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Three.js](https://img.shields.io/badge/Three.js-3D-black) ![Opening](https://img.shields.io/badge/TVA_Opening-V3-16834a)

## Cinematic experience

- Interactive TVA opening with a loading sequence and **Click to Enter the Portfolio** entry control.
- Scroll-driven storytelling, animated timeline branches, retro TVA control room, and Miss Minutes dialogue with voice-over.
- Sustained impact shaking, archive breach warning, and animated steel lockdown doors with TVA and Earth-616 identifiers.
- Emerald portal transition into the portfolio, without enlarging a low-resolution Doom background.
- Doctor Doom STL hero, orbital elements, gold typography, and Latverian visual identity.
- Interactive masked/unmasked profile portrait with emerald glow and reveal sound effects.
- Subtle scroll reveals and floating application icons.
- Multiversal Collapse finale featuring colliding worlds and a return to the opening sequence.

## Behind the mask

**Derry Parmanto — Datawise & Design**

A creative professional working across visual design, photo and video editing, audio production, and digital content development, transforming ideas into engaging and accessible visual experiences.

| Professional milestones | |
| --- | ---: |
| Years of learning | 7+ |
| Projects built | 100+ |
| Professional certifications | 10+ |
| Hours of training | 1,000+ |

### Creative toolkit

| Discipline | Applications |
| --- | --- |
| Video editing | CapCut, Adobe Premiere Pro, Filmora |
| Photography | Adobe Lightroom |
| Visual design and retouching | Adobe Photoshop |
| Development and version control | GitHub |
| Audio production | FL Studio (FruityLoops), Cubase |

## Portfolio sections

| Reality | Focus |
| --- | --- |
| Social Media | Channel performance, reach, engagement, audience insights, and semester reporting |
| Scope | Creative responsibilities, design production, and documentation |
| Highlights | Digital projects, content planning, training, and professional achievements |
| Gallery | Selected visual designs, photography, and media projects |

### Featured work

- **MWS LensFlow Media Hub:** a school documentation hub for teacher photography requests, scheduling, classroom photo albums, and video submissions.
- **Well-Organized Content Plan:** Trello-based creative workflow and project documentation.
- **Canva Trainer:** practical Canva training for teachers and staff, including training documentation and available grading resources.
- **Professional Development:** pilot drone certification and workplace stress training, alongside other professional achievements.

### LensFlow semester snapshot

Reporting period: 1 July–8 December 2026.

| Metric | Count |
| --- | ---: |
| Documentation requests after filtering | 112 |
| Requests not explicitly identified as video | 108 |
| Unique photo album links | 107 |
| Unique teacher video contribution links | 39 |

The 108 non-video requests are a proxy for photography/documentation demand, not a verified count of photography bookings. Requests do not necessarily represent completed sessions.

## Technology

Next.js App Router, React, TypeScript, Three.js, React Three Fiber, Drei, Motion, CSS Modules, and Web Audio / HTML audio. Deployment is designed for Vercel.

## Getting started

Use Node.js 20.9 or later (Node.js 22 LTS recommended).

```bash
git clone https://github.com/derry-ops/derry-portfolio-3d-baru.git
cd derry-portfolio-3d-baru
npm ci
npm run dev
```

Open http://localhost:3000. To check a production build:

```bash
npm run build
npm start
```

## Project structure

```text
app/                         Next.js routes and layout
components/derry/            Portfolio, profile, cinematic scenes and content
  intro.tsx                  TVA opening controller
  intro.module.css           Opening animation and layout
  tva-scene.ts               TVA scene rendering
  about-me.tsx               Interactive profile and skills
  lensflow.tsx               LensFlow highlight
  collapse.tsx               Finale sequence
constants/                   Portfolio content
public/                      Images, models, audio and media assets
package.json                 Dependencies and scripts
```

## Deployment and maintenance

Import the repository into Vercel using the Next.js preset and repository root. Keep the lockfile and use the default build settings unless the project requires otherwise. The original portfolio configuration does not require environment variables for its core experience.

Before publishing, run a production build and check desktop and mobile navigation, audio after user interaction, portrait reveal, thumbnail permissions, and the full opening and finale. Reduced-motion preferences are respected by the V3 opening. External media availability depends on the source provider and access permissions.

## Update history

| Update | Changes |
| --- | --- |
| TVA Opening V3 — 14 Dec 2026 | Entry label changed to Click to Enter the Portfolio; retains sustained impact, lockdown doors, Miss Minutes dialogue and portal transition |
| TVA opening refinements | Retro control room, panning, steel doors, dialogue placement, smoother portal and stronger breach effects |
| Portfolio refinements | English copy, profile description, mobile navigation improvements, LensFlow layout spacing |
| Content expansion | LensFlow reporting, Trello previews, Canva Trainer, professional development and project media |
| Interactive profile | Mask reveal, application logos, skill descriptions, animated milestones and soft portrait edges |
| 3D theme | Doctor Doom hero, Latverian emblem, loading bar and multiversal finale |

The V3 opening patch updates `components/derry/intro.tsx`, `components/derry/intro.module.css`, and `components/derry/tva-scene.ts`. The history above describes the accumulated portfolio updates; it is not a record of independently verified production deployments.

## Credits and licensing

The original 3D foundation is adapted from [HasnainIrfan/3d-portfolio](https://github.com/HasnainIrfan/3d-portfolio), originally distributed under the MIT license (source commit `dd0c9b18902c0d96144d62038652848b442795ef`). Retain the upstream `LICENSE` and `NOTICE` files.

Marvel-inspired characters, branding, and visual references belong to their respective rights holders. School media, portraits, audio, and third-party assets are subject to their own permissions and are not automatically covered by the source-code license. Confirm publication rights and student-media consent before making the portfolio public. This is an independent portfolio, not an official Marvel or TVA product.

---

**Derry Parmanto** · Datawise & Design  
The Multiversal Archive · Vol. 01

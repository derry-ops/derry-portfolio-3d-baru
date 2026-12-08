V38 - Subtle Skill Motion & Profile

Upload ONLY the components folder from this ZIP to the root of your GitHub repository.
Files: components/derry/about-me.tsx and components/derry/about-me.module.css.

Changes:
- Behind the mask remains the section heading. The profile contains only Derry Parmanto and Datawise & Design.
- Photoshop description: Desain visual dan retouching.
- Eight app icons float gently up to 4px, at staggered speeds (5.4-6.5 seconds per cycle).
- Animation pauses for the selected, hovered or keyboard-focused icon and when the orbit is outside the viewport; reduced motion disables it.
- The selected app description stays beside its icon, with no bottom detail panel. Narrow screens use a responsive list.
- Existing V32 portraits and audio, V33 scroll attributes, counters, and centered navigation styles are retained. No changes to Trello, Canva Trainer, portfolio data, public assets, or other components.

Compatibility: exact live V35 AboutMe source was not accessible. This patch is based on the verified V34 component and recreates the adjacent skill detail layout from the latest screenshot. Existing profile-logos.json is retained. The patch may differ slightly in spacing from the live V35 layout.
Verification: TypeScript syntax transpilation, CSS parsing, and isolated Chromium HTML/CSS layout test (1440, 1024, 960, 390, 320 px), including skill selection and reduced motion. This is not a full Next.js build or live deployment test.

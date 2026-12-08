V32 - Emerald Identity Reveal

Update an existing V31 installation. Extract this ZIP and upload the components and public folders at the root of the existing GitHub repo. Overwrite matching files and commit. No new project or dependencies required.

The two user-supplied full portraits are used exactly, with matching square dimensions and the existing feathered oval crop. The images supplied with .png filenames contain WebP data; they are copied unchanged with correct .webp extensions. The mask is no longer a separate pasted overlay. Crossfade is 1.05 seconds, with a brief green glow only on reveal. Small differences between the two source images remain. Reduced motion disables the pulse and transition.

The supplied 9.432-second vocal MP3 is copied unchanged. Click to reveal plays it once. Click to mask cancels it. The effect temporarily reduces the music volume (up to 10%) and restores the previous volume on completion/cancel/error. It does not restart paused music. Collapse starts by stopping the reveal effect to avoid concurrent ducking. On browsers that do not permit programmatic volume control or audio playback, results may vary.

V31 centered navigation, skills, stats, 3D scene, original audio and collapse design remain intact. The portfolio component has only a stopRevealSound import and calls before reset/collapse. Prior V31 and earlier assets remain required.

Checks: TSX transpilation and CSS parse; MP3 and image validation; isolated Chromium HTML preview using the same CSS and transpiled audio helper tested reveal, repeated click, remask, audio playback/cleanup and volume restoration. Full Next.js build and Vercel deployment not tested. No change to STL.

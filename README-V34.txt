V34 - Skill detail layout & Highlights additions

Based on V33 about-me.tsx, V32 about-me.module.css and the original V21 data.ts (unchanged by V22-V33 patches).
Extract and upload the components folder at the root of derry-ops/derry-portfolio-3d-baru. Commit to main, then verify Vercel deployment.

Changes:
- Desktop/tablet: skill logo, category/name, and description occupy a single row. At widths up to 540px, description wraps below the name for legibility.
- Highlights > Professional Development & Achievements: adds the title Pilot Drone Certification.
- Highlights > Projects & Courses: adds the title Mitigating Workplace Stress.
- Adds titles without links, using the existing unavailable-link text treatment. No certification completion, issuer, date, or credential details have been inferred.
- The existing portfolio JSON is not replaced. Existing data is preserved; identical existing entries are not duplicated.
- Google Drive folder Semester 1 2026-2027 could not be accessed. No Drive thumbnails or certificate files were added or changed. Add the actual assets/links only after reviewing them and confirming publication permission.
- V33 animation attributes, reveal, sound and nav preserved; no image/audio/model changes.

Checks: TypeScript transpilation (not a full typecheck/build), CSS parse, isolated Chromium layout checks at 1324/768/540/390/320px, original 14 blocks preserved, both additions and duplicate protection verified. Full Next.js build, live repository and Vercel deployment not verified.

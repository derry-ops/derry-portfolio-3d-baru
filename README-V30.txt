V30 - Soft Edge Identity Reveal

Update only the components and public directories at the repository root.
Keep the existing profile-logos.json, 3D scene, audio, and collapse files.

The exact new supplied portrait is used as the permanent base, with a repositioned transparent mask layer from V26. The original upload is a WebP despite its .png filename; its bytes are unchanged. The edge fade is applied in CSS, not baked into the portrait. The AI-assisted portrait is labeled in the interface. The mask changes opacity and position; the armor, pose and image framing do not change.

Files to upload:
components/derry/about-me.tsx
components/derry/about-me.module.css
public/images/doom-profile-v30.webp
public/images/doom-mask-v30.webp

No new npm dependency. Full Next.js build and live Vercel deployment are not verified.

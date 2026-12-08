V39 - MWS LENSFLOW MEDIA HUB

UPLOAD GITHUB WEB
Extract ZIP. Upload the components and public folders to the root of the same repository.
Do not upload the README. Commit changes. Wait for Vercel to finish.
This patch uses data.ts and content.tsx from derry-trello-SIAP-UPLOAD.zip (the last user-provided source of those two files). It adds only LensFlow routing and the optional Block.lensflow property. If you have edited those files since then, merge those small additions instead of overwriting. The current constants/derry-portfolio.json, About Me, Trello, Canva Trainer, 3D model, audio, and portfolio.tsx are NOT included or replaced.

DATA
Source: MWS LensFlow.xlsx; 1 July through 8 December 2026 inclusive.
Request_Dokumentasi: 118 unique request IDs. Exclude 5 explicit DEMO/TEST entries and one unclear title 'd' (6 excluded). 112 remain. Four titles explicitly mention video/shooting/recording/podcast; 108 do not, including 17 explicitly mentioning photo/foto/photoshoot. There is no media type field in this request sheet; do not interpret 108 as a verified photo-only count. Non-video status: 81 approved including Setuju/OK, 25 pending, 2 rejected. The chart groups by request timestamp, not event date. Request counts are not completed sessions.
Album_Foto: 107 unique album links with dated entries in this period; album ID values are not unique. All 107 event titles/dates included in archive, no album links included.
Kontribusi_Guru: 39 unique video links with media type Video in the period. 35 grouped date/caption rows, with five Sweet Potato gardening clips on the same date grouped. One caption 'OK' is unclear and labelled accordingly. Staff names omitted from captions where not needed. The four explicit video bookings are a separate metric, not added to the 39 contributions.

MEDIA
6 swipeable cards: supplied LensFlow website screenshot and five actual stills from publicly accessible Drive videos listed in Kontribusi_Guru (Thematic Trip G8, Grade 5 Cooking, Gardening Sweet Potato, PBL G3, Class Meeting). All local WebP. Direct Google Photos cover downloads failed in this environment, so no unverified photos or broken external cover links are used. No full video files or private links are included. Confirm permission and student media consent before publishing. No individual student records, staff contact details, webhook URLs, or spreadsheet credentials are included.

CHECKS
Data adapter typechecked against latest provided Trello JSON, first Highlights block and preservation of all other blocks verified. TS/TSX syntax checked. Static CSS preview tested at 1440, 390 and 320 px for horizontal scrolling and page overflow. Full React/Next.js build and live deployment not tested (dependencies unavailable). The current live repo has not been verified.

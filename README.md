# Monk Media One events website

```
pnpm install
pnpm dev
```

Everything shown on the site is edited at `/admin` (sign in at `/admin-login`).

- Locally, without a database, edits are kept in `data/live.json`. The starting content is `data/seed.json`.
- On Vercel, set the values listed in `.env.example`. The three tables, `events_content`, `events_media` and `events_enquiries`, are created when first needed.
- Public pages are static. Saving in the admin rebuilds them, so visits do not use the database.
- Photos are uploaded in the admin. Clips are given by address: put the MP4 in `public/clips` or on a video host.
- One idea runs through the site: an event drawn in greys, with only our software in colour. Keep the brand colours to small highlights; no coloured bands, backgrounds or full screens.
- The coloured drawings are in `media/scene`. `python media/scene.py` makes the grey pictures and the see-through colour layers in `public/scene`; the outline of each of our screens is listed in that script. What moves, and what each piece on Home is called, is in `src/lib/pictures.ts`. Before the hall appears, a short film follows one guest from signing up to the live report; its scenes, words, timing and the hall around them are in `src/lib/film.ts`. The Home title is `src/components/Title.tsx`, the other headings, each with its own quiet motion, are `src/components/Heading.tsx`, and every button's look is `src/components/Face.tsx`; the word that is struck out, and the one written in its place, are set in the admin panel under Pages and contact. Visitors who prefer less motion get the still pictures.
- The Software page shows four steps, each as a drawing that moves (`src/lib/scenes.ts`, `src/components/Moving.tsx`): signing up, coming in, taking part, reading the results. The pictures in `public/scene` are cut from our own drawings in `media/scene`. Nothing from any client belongs there.
- Screens on event pages carry sample names. Never publish a real guest's name, number or badge code.
- An event page lists everything we made for it by name, in groups, and shows one thing at a time (`src/components/EventStory.tsx`). The group is a field of each activity; without one the names stand in a plain list.
- The Gallery is a set of columns with uneven heights (`src/components/Pins.tsx`) that can be narrowed down to one event. Check who and what a picture shows before naming it.
- Home shows a moving drawing and the logo for each event, then four drawings for how we work. They are in `src/lib/home-scenes.ts`, by the id of the event or step; an event without one shows only its logo. After changing a drawing, run the site and `python media/home_stills.py` to take its still picture again. The drawing the film ends in is repaired by `python media/wide_fix.py` from the first version in `media/scene`. Software explains the parts under its chart. Events opens on the event with the most activities, with the logos on top to change between them (`src/components/EventView.tsx`). Photos are only in the Gallery, and no drawing is used twice. The festival’s logo was rebuilt from the booth’s screen (`media/asf_logo.py`); upload the original in the admin when it is available.
- The Contact form saves to `events_enquiries`, or to `data/enquiries.json` without a database. Read them at `/admin/enquiries`. No email is sent.
- Reels are not shown on the site. The films and how they were made are in `media/reels` and `media/motion`.

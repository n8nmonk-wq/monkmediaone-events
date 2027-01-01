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
- One idea runs through the site: an event drawn in greys, with only what guests enjoy in colour. Keep the brand colours to small highlights; no coloured bands, backgrounds or full screens.
- The coloured drawings are in `media/scene`. `python media/scene.py` makes the grey pictures and the see-through colour layers in `public/scene`; the outline of each of our screens is listed in that script. What moves, and what each piece on Home is called, is in `src/lib/pictures.ts`. Before the hall appears, a short film shows three things guests enjoy, a game, a race and a photo booth, on one stage that never moves; its scenes and timing are in `src/lib/film.ts`. The words for them in the Home text light up as they play. The Home title is `src/components/Title.tsx`, the other headings, each with its own quiet motion, are `src/components/Heading.tsx`, and every button's look is `src/components/Face.tsx`. The word in blue is set in the admin panel under Pages and contact. Visitors who prefer less motion get the still pictures.
- The Experiences page (`/experiences`; `/software` leads there) shows what guests can enjoy at any event, made to order, never what one client got. Each part is a drawing that moves (`src/components/Moving.tsx`): one ride through three worlds (`custom` in `src/lib/home-scenes.ts`), then four from `src/lib/scenes.ts`. In the saved data it is still called `software`. The pictures in `public/scene` are cut from our own drawings in `media/scene`. Nothing from any client belongs there.
- Event pages never show screenshots of our software, only our own drawings of it. The real screenshots are kept in `media/event-screens`, which is not published.
- An event page shows its logo, one line, then what we made for it in groups (`src/components/EventStory.tsx`), one drawing each (`src/lib/event-scenes.ts`, by the id of the activity). A new activity without a drawing uses the picture set in the admin. The group is a field of each activity.
- Photos stand at the end of each event page, in columns of uneven heights (`src/components/Pins.tsx`); there is no separate gallery page, and `/gallery` leads to Events. Check who and what a picture shows before naming it.
- Home lists the events by logo and name with a small drawing beside each, then four drawings for how we work. They are in `src/lib/home-scenes.ts`, by the id of the event or step; an event without one shows only its logo. After changing a drawing, run the site and `python media/home_stills.py` to take its still picture again. The drawing the film ends in is repaired by `python media/wide_fix.py` from the first version in `media/scene`. Events opens on the event with the most activities, with the logos of all events on top to change between them (`src/components/EventView.tsx`). What we set up is one list, in two columns on wide screens, with the chosen item shown beside it; three or fewer simply stand side by side (`src/components/EventStory.tsx`). No drawing is used twice. The festival’s logo was rebuilt from the booth’s screen (`media/asf_logo.py`); upload the original in the admin when it is available.
- The Contact form saves to `events_enquiries`, or to `data/enquiries.json` without a database. Read them at `/admin/enquiries`. No email is sent.
- Reels are not shown on the site. The films and how they were made are in `media/reels` and `media/motion`.

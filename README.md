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
- The home page says what we do (`Hero`), lets a visitor try each service (`Services`, sample data only, nothing is sent), shows the games in a row that moves with the scroll (`Reel`, taken from activities with a clip or photo) and ends with the events. All its words are edited under Pages and contact.
- The Software page shows one job per section with one still from real footage. A client's own screens, names and numbers appear only under that client's event.
- The Gallery is made from each event's cover and gallery photos. Mark a photo as wide to give it two places. `media/stills.py` takes stills from the event footage and `media/gallery.py` sizes them.
- The Contact form saves to `events_enquiries`, or to `data/enquiries.json` without a database. Read them at `/admin/enquiries`. No email is sent.
- Reels are not shown on the site. The films and how they were made are in `media/reels` and `media/motion`.
- The three bars are always equally wide, on the ribbon and in the footer. On phones each scene of an event page is one sheet of colour (`data-tone`).

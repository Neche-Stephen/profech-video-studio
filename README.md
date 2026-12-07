# Profech Video Studio

Short vertical social videos (9:16, 15–30s) for **Profech Schools IT**, made by chatting with Claude Code. [Remotion](https://remotion.dev) does the rendering.

You say things like *"suggest 5 topics"*, *"make 3 videos from the backlog, music only, WhatsApp CTA"*, *"make the hook shorter on website-myths"*, *"approved"*. Claude writes the Script, renders the Video, writes the Post Copy for each platform and hands it to you for Review. You do the posting.

- **What words mean:** [CONTEXT.md](CONTEXT.md)
- **How Claude runs the workflow:** [CLAUDE.md](CLAUDE.md)
- **Topics waiting:** [BACKLOG.md](BACKLOG.md)
- **Setup:** [laptop](docs/setup-laptop.md) · [cloud sessions](docs/setup-cloud.md) · [Google Drive](docs/setup-google-drive.md)

## Templates

| Template | Use it for |
|---|---|
| `portfolio-showcase` | A school site we built, scrolling in a phone, with callouts |
| `pain-point` | A Proprietor's problem → our fix |
| `tips-stats` | "3 things…" lists and numbers |
| `talking-head` | The owner on camera (or a photo), with Captions |
| `feature-spotlight` | One strength of our service, or one section of a school site |
| `before-after` | A school's old presence vs the site we built |
| `myth-fact` | Handling objections |
| `seasonal-promo` | Admissions season, resumption, offers with a deadline |

## To do before going live

- [ ] Replace the placeholder logo (`public/brand/logo.svg`), colours and fonts in `public/brand/brand.json` with the real Brand Kit
- [ ] Fill in the real WhatsApp number, website, demo link and phone number in `brand.json`
- [ ] Add a few royalty-free Music Tracks to `public/music/` and list them in `library.json`
- [ ] Add your photos and footage to `public/media/`
- [ ] Record your Portfolio Sites (`npm run record -- <url> <slug>`)
- [ ] Choose the AI Voiceover provider (ElevenLabs or OpenAI) when you want to use AI Voiceover
- [ ] Set up Google Drive delivery (optional)

## Licences

- Remotion is free for individuals and companies with up to 3 people. Larger companies need a [company licence](https://remotion.dev/license).
- Poppins (placeholder font) is under the SIL Open Font License (`public/brand/fonts/OFL.txt`).

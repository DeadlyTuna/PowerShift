# The Power Shift

Landing page for the free live masterclass by Manisha Agrawal. Built with Next.js 16, Tailwind CSS 4, shadcn/ui (Radix), Motion (Framer Motion) and three.js.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a production check, run `npm run build`, then `npm run start`.

## Before going live

| What | Where | Without it |
|---|---|---|
| Sign-ups | `KIT_FORM_ID` and `KIT_FIELDS` in `src/lib/content.ts`. In Kit, add custom fields "Phone Number" and "Current Job Designation". | Phone and designation answers are dropped by Kit. |
| Analytics | `NEXT_PUBLIC_CLARITY_ID` environment variable, from clarity.microsoft.com | No heatmaps or visit recordings. |
| Admin lock screen | `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` environment variables. Open `/admin`, or the lock button on `/register`. | `/admin` says sign-in isn't set up. |
| Analytics on `/admin` | `CLARITY_API_TOKEN` environment variable (Clarity > Settings > Data Export) | `/admin` shows only the links to Clarity, Kit and Meta. |
| Meta Pixel | `NEXT_PUBLIC_META_PIXEL_ID` environment variable | No visits or Reserve clicks are reported to Meta. |
| Site address | `NEXT_PUBLIC_SITE_URL` environment variable | Link previews on WhatsApp and elsewhere point at localhost and show no image. |
| Date and time | `MASTERCLASS_STARTS_AT` in `src/lib/content.ts`, for example `"2026-12-05T19:00:00+05:30"` | The page shows the coming Sunday at 10:30 am IST, and the desktop pill counts down to it. |

The site has no database. Every Reserve button opens the registration page at `/register`, which sends the answers to Kit.

## Changing things

- **Words:** the landing page's copy is in `src/lib/content.ts`, and the legal pages' business details in `src/lib/legal.ts`.
- **Colours and type:** tokens and type classes are in `src/app/globals.css`. Each section sets its colours through `data-stock`.
- **Regenerating the hero crop and share image:** `node scripts/make-assets.mjs`.
- **Turning WebGL off:** set `NEXT_PUBLIC_HORIZON_WEBGL=0`. The sun then shows as a static SVG, as it already does for reduced-motion users and slower devices.

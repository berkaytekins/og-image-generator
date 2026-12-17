# OG Image Generator

Generate branded Open Graph images for blog posts, one at a time or in bulk from a CSV. Built with Next.js and `next/og`. Change one config file to make it yours.

![Example OG image](docs/example-og.png)

![Next.js 15](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8) ![License: MIT](https://img.shields.io/badge/License-MIT-green)

## Features

- **Single generation:** fill in title, author, category and date, and get a 1200x630 PNG with a live preview.
- **Bulk CSV:** upload a CSV, check the rows, and download every image in one ZIP.
- **API endpoint:** `GET /api/og` returns a PNG on the fly. `POST /api/og` also accepts an author photo as base64.
- **Author avatar:** an optional round author photo. Without a photo, the card shows the author's initials.
- **Category colors:** each category gets a stable badge color from a deterministic palette.
- **One config file:** brand name, logos, colors and form defaults all live in `lib/brand.ts`.

![The generator UI](docs/app.jpg)

## Getting started

```bash
git clone https://github.com/berkaytekins/og-image-generator.git
cd og-image-generator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Make it yours

1. **Logos.** Put two SVG versions of your logo in `public/brand/`: one for dark backgrounds (shown on the card) and one for light backgrounds (shown in the app header). The defaults are `logo-white.svg` and `logo-dark.svg`, simple placeholder shapes you can overwrite.
2. **Brand config.** Edit `lib/brand.ts`:

   ```ts
   export const brand = {
     name: "Acme",
     logo: {
       onDark: "/brand/logo-white.svg",
       onLight: "/brand/logo-dark.svg",
       cardHeight: 48,
     },
     colors: {
       background: "#0F172A",
       accent: "#6366F1",
       accentSecondary: "#22D3EE",
       text: "#FFFFFF",
     },
     defaults: {
       title: "How We Ship a Feature From Idea to Launch",
       author: "Alex Morgan",
       authorTitle: "Product Marketing",
       category: "Product",
     },
   };
   ```

   `background` is the card color, `accent` drives the glow, the avatar ring and the first category color, and the top line fades from `accent` to `accentSecondary`.
3. **Category palette (optional).** The other badge colors are in `lib/category-colors.ts`.
4. **Font (optional).** The card uses Inter, self-hosted in `public/brand/`. To use another font, replace the TTF files and update `loadFonts` in `app/api/og/route.tsx`.

Tip: logos inside the card should be drawn with shapes or outlined text. SVG `<text>` elements do not render reliably in `next/og`.

## CSV format

Download the sample CSV from the Bulk CSV tab, or write your own:

```csv
title,author,authorTitle,category,date,authorImage,slug
How We Ship a Feature From Idea to Launch,Alex Morgan,Product Marketing,Product,2026-03-15,https://picsum.photos/seed/alex/96/96,ship-a-feature
A Practical Guide to Writing Release Notes,Product Team,Engineering,Guides,2026-03-10,,writing-release-notes
```

| Column | Required | Notes |
|---|---|---|
| `title` | Yes | Post title. Long titles are truncated at about 80 characters |
| `category` | Yes | Badge text |
| `author` | No | Author name. Hidden if empty |
| `authorTitle` | No | Author's job title (`author_title` also works) |
| `date` | No | `YYYY-MM-DD`, shown as `dd/mm/yy` |
| `authorImage` | No | A public `https://` image URL (`authorImageUrl` also works) |
| `slug` | No | Output file name. Generated from the title if missing |

## API

### GET

```
GET /api/og?title=Your+Title&author=Name&authorTitle=PM&category=Product&date=2026-03-15&authorImage=https%3A%2F%2Fexample.com%2Fauthor.png
```

Returns `image/png` at 1200x630.

### POST, with an uploaded author photo

```bash
curl -X POST http://localhost:3000/api/og \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Hello World",
    "author": "Alex Morgan",
    "authorTitle": "Product Marketing",
    "category": "Blog",
    "date": "2026-03-15",
    "authorImage": "data:image/png;base64,..."
  }' \
  --output og.png
```

### Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `title` | string | `"Untitled Post"` | Post title |
| `author` | string | `""` | Author name |
| `authorTitle` | string | `""` | Author's job title |
| `category` | string | `"Blog"` | Badge text |
| `date` | string | `""` | Any parseable date |
| `authorImage` | string | none | A public HTTPS URL for `GET`, or `data:image/...` for `POST` |

Remote author photos are fetched with a 5 second timeout, and only `https://` image responses are accepted.

## Deployment

Deploy to Vercel with zero configuration:

```bash
npx vercel
```

Or connect the repo to Vercel for automatic deployments. Previews are generated on demand, not on every keystroke, to keep serverless usage low.

## Project structure

```
og-image-generator/
├── app/
│   ├── api/og/route.tsx    # OG image endpoint (GET and POST)
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # UI: single and bulk
│   └── globals.css         # Tailwind imports
├── components/
│   ├── forms/              # Form fields, CSV upload, date picker
│   └── og/og-preview.tsx   # Image preview
├── lib/
│   ├── brand.ts            # Brand config: name, logos, colors, defaults
│   ├── category-colors.ts  # Deterministic category colors
│   ├── csv.ts              # CSV parsing
│   ├── slugify.ts          # File name slugs
│   └── validate.ts         # Row validation and types
└── public/brand/           # Logos and fonts
```

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Rendering | [`next/og`](https://nextjs.org/docs/app/api-reference/functions/image-response) (Satori and Resvg) |
| CSV | [Papa Parse](https://www.papaparse.com/) |
| ZIP | [JSZip](https://stuk.github.io/jszip/) |
| Font | [Inter](https://rsms.me/inter/) (SIL Open Font License) |

## License

[MIT](LICENSE)

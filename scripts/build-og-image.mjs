/**
 * Builds the link-preview card (Open Graph / Twitter) as a static 1200×630
 * JPEG: a real photograph from the site, the dealer's logo on a white badge,
 * one large headline and one line of contact detail. Slack, iMessage,
 * Facebook and email clients show this image when a link to the site is
 * shared, often at 300–400px wide, so nothing on it is small.
 *
 *   node scripts/build-og-image.mjs
 *
 * Reads `og` below and writes `public/og-image.jpg`, which `app/lib/seo.ts`
 * puts on every page (listing pages use their own home's photo instead).
 * Re-run it after changing the photograph, logo or words, and commit the
 * output; keep the alt text in `app/lib/seo.ts` in step with `og.alt`.
 */
import { createRequire } from "node:module";
// sharp comes with Next.js (an optional dependency of next), so it is loaded
// through next rather than added to package.json.
const sharp = createRequire(createRequire(import.meta.url).resolve("next/package.json"))("sharp");
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const og = {
  // The homepage hero: the Heritage on the lot under the live oak (its
  // listing cover, which app/components/Hero.tsx shows).
  photo: "public/homes/heritage/0.jpg",
  /** Focus of the crop, 0 = top/left, 1 = bottom/right. */
  focusX: 0.5,
  focusY: 0.6,
  logo: "public/WFHC-WAYCROSS-logo.png",
  headline: ["Mobile homes for sale", "in Waycross, Georgia"],
  detail: "2072 Brunswick Hwy  ·  (912) 283-6062",
  alt: "Wayne Frier Home Center of Waycross — mobile homes for sale in Waycross, Georgia",
};

const W = 1200;
const H = 630;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function main() {
  const photoMeta = await sharp(join(root, og.photo)).metadata();
  const scale = Math.max(W / photoMeta.width, H / photoMeta.height);
  const sw = Math.round(photoMeta.width * scale);
  const sh = Math.round(photoMeta.height * scale);
  const left = Math.max(0, Math.min(sw - W, Math.round((sw - W) * og.focusX)));
  const top = Math.max(0, Math.min(sh - H, Math.round((sh - H) * og.focusY)));
  const photo = await sharp(join(root, og.photo))
    .resize(sw, sh)
    .extract({ left, top, width: W, height: H })
    .toBuffer();

  // Logo on a white badge, top left.
  const logoH = og.logoH ?? 92;
  // Trim any blank margin around the logo first.
  const logo = await sharp(await sharp(join(root, og.logo)).trim().toBuffer())
    .resize({ height: logoH })
    .png()
    .toBuffer();
  const logoW = (await sharp(logo).metadata()).width;
  const padX = 26;
  const padY = 18;
  const badgeW = logoW + padX * 2;
  const badgeH = logoH + padY * 2;
  const badge = Buffer.from(
    `<svg width="${badgeW}" height="${badgeH}" xmlns="http://www.w3.org/2000/svg">
       <rect width="${badgeW}" height="${badgeH}" rx="18" fill="#ffffff"/>
     </svg>`,
  );

  const lineH = 76;
  const detailY = H - 56;
  const lastHeadY = detailY - 62;
  const headlines = og.headline
    .map((line, i) => {
      const y = lastHeadY - (og.headline.length - 1 - i) * lineH;
      return `<text x="60" y="${y}" class="h">${esc(line)}</text>`;
    })
    .join("");

  const overlay = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
       <defs>
         <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
           <stop offset="0" stop-color="#000" stop-opacity="0"/>
           <stop offset="0.35" stop-color="#000" stop-opacity="0.15"/>
           <stop offset="1" stop-color="#000" stop-opacity="0.82"/>
         </linearGradient>
         <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
           <stop offset="0" stop-color="#000" stop-opacity="0.25"/>
           <stop offset="1" stop-color="#000" stop-opacity="0"/>
         </linearGradient>
         <style>
           .h { font-family: 'Inter'; font-weight: 800; font-size: 68px; fill: #ffffff; letter-spacing: -1.5px; }
           .d { font-family: 'Inter'; font-weight: 600; font-size: 32px; fill: #ffffff; fill-opacity: 0.92; }
         </style>
       </defs>
       <rect width="${W}" height="200" fill="url(#top)"/>
       <rect y="${H - 340}" width="${W}" height="340" fill="url(#shade)"/>
       ${headlines}
       <text x="60" y="${detailY}" class="d">${esc(og.detail)}</text>
     </svg>`,
  );

  const out = await sharp(photo)
    .composite([
      { input: overlay, top: 0, left: 0 },
      { input: badge, top: 40, left: 48 },
      { input: logo, top: 40 + padY, left: 48 + padX },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  writeFileSync(join(root, "public", "og-image.jpg"), out);
  console.log(`public/og-image.jpg  ${W}×${H}  ${(out.length / 1024).toFixed(0)} KB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


# Headless WordPress (blog)

The blog is written in WordPress at **https://cms.nobledeshines.com/wp-admin/** and shown on
nobledeshines.com by the Astro site.

## How it works

- `src/lib/blog.ts` reads published posts from `${WP_URL}/wp-json/wp/v2/posts` (with author,
  featured image, categories and tags) and caches them for 60 seconds.
- The homepage, `/blog`, `/blog/[slug]`, `/404` and `/sitemap-blog.xml` render on request
  (`export const prerender = false`), so a published post appears within about a minute.
  Every other page is prerendered at build time.
- If `WP_URL` is not set or WordPress cannot be reached, the local posts in
  `src/data/posts.ts` + `src/content/blog/*.md` are used, so the blog never goes blank.
- The site runs as a Hostinger **Node.js app** (`npm run build`, entry `dist/server/entry.mjs`)
  with the environment variable `WP_URL=https://cms.nobledeshines.com`.

## Writing a post (what each field does)

| WordPress field | On the site |
| --- | --- |
| Title | Article title |
| Featured image | Cover on the blog, homepage cards and link previews (landscape, 1200px+ wide) |
| Excerpt | Intro line under the title and the Google description (about 150 characters) |
| Category | Label above the title (first category only) |
| Tags | Shown at the end of the article |
| Author | Author card. Idowu, Ruth and Levi use their team photo and bio. |
| Body | Use Heading 2 for sections, paragraphs, lists, quotes and bold text |

## Homepage media (wp-admin > Homepage)

- **Hero image**, **Showreel video** and **Showreel cover image** are picked from the media library on
  the Homepage screen added by `mu-plugins/noble-home.php`.
- The site reads them from `/wp-json/noble/v1/home` (`src/lib/home.ts`, 60 s cache). The showreel plays
  silently on a loop in the homepage video section and full size in the play-button lightbox.
- If nothing is chosen or WordPress is down, the built-in hero photo and the old static reel image are used.
- Video: MP4 (H.264), 1920 x 1080, ideally under 15 MB.

## Files

- `mu-plugins/noble-headless.php`: installed in `wp-content/mu-plugins/` on the CMS. Sends CMS
  front-end visits to nobledeshines.com, points "View post" at the live article, turns off
  comments and adds a writing guide to the dashboard.
- `mu-plugins/noble-home.php`: the Homepage screen and its API. On first load it registered the files in
  `wp-content/uploads/noble/` as media (already done on 2026-11-28).
- `mu-plugins/noble-seed.php` + `noble-seed.json`: the one-time import of the original 7 posts
  (already run on 2026-11-28; the server copies are empty stubs). **Do not run again**: it would
  duplicate posts if the `noble_seeded` option were ever removed.
- `.secrets` (git-ignored): the WordPress admin login. Never commit it.

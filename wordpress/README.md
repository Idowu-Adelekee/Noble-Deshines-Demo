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

- **Showreel video** and **Showreel cover image** are picked from the media library on the Homepage
  screen added by `mu-plugins/noble-home.php`.
- The site reads them from `/wp-json/noble/v1/home` (`src/lib/home.ts`, 60 s cache). The showreel plays
  silently on a loop in the homepage hero, with the "View Our Work" button on top.
- If no video is chosen or WordPress is down, the hero shows the built-in cover image instead.
- Video: MP4 (H.264), 1920 x 1080, ideally under 15 MB.

## Featured Works and Testimonials (wp-admin > Featured Works / Testimonials)

- `mu-plugins/noble-content.php` adds both lists. Each item has a title, an image ("Cover image" or
  "Photo" in the right column), a few fields, and an **Order** number (lower shows first).
  Only published items appear.
- Featured Works feed the homepage Works section. Testimonials feed the homepage, About and Services
  pages (Services shows Dino Smith, Jason Fred and Yusuf Akorede, or the first three if those are gone).
- The site reads `/wp-json/noble/v1/works` and `/wp-json/noble/v1/testimonials` (`src/lib/content.ts`,
  60 s cache) and falls back to `src/data/projects.ts` and `src/data/testimonials.ts`.
- The 4 works and 4 testimonials were imported once on 2026-11-29 from `noble-content-seed.json`
  (the server copy is now an empty stub; the `noble_content_seeded` option blocks re-runs).

## About page (plugin `plugins/noble-about`)

- A normal plugin (upload the zip under Plugins > Add New > Upload, then Activate). On activation it
  fills in the current content: the 4 project photos and the 3 team members with photos and bios.
- **About Page** screen: the 4 project photos at the top. **Team**: one entry per person with name,
  role, bio (blank line between paragraphs), photo and position (Middle, Left or Right).
- The site reads `/wp-json/noble/v1/about` (`src/lib/about.ts`, 60 s cache). Until the plugin is
  active, or if WordPress is down, the built-in copy in `src/lib/about.ts` is used.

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

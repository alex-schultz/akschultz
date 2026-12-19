# akschultz.com

Skills-first personal portfolio. A single, readable page: expertise, approach,
community involvement, interests, and contact.

Plain HTML, CSS, and JavaScript. No framework, no build step, no dependencies.

## Files

- `index.html`: the whole page, including all copy. By design it contains no
  employer names or dates.
- `styles.css`: design tokens (dark slate, green accent) and all styling,
  including the hover and scroll-reveal transitions.
- `script.js`: the name that starts above the hero headline and docks into the
  header on scroll, the arrow buttons for the testimonials row, the mobile menu, the current-section highlight in the nav, the
  moving WebGL gradient behind the hero, scroll reveals, the pointer glow on
  cards, and the footer year. The page reads fine without it, and motion is
  switched off for visitors who ask for reduced motion.
- `assets/alex-schultz.webp` and `alex-schultz-320.webp`: hero photo at 640 and
  320 pixels wide. The browser picks one through `srcset`.
- `assets/alex-schultz-og.jpg`: the 1200x630 picture shown when the link is
  shared.
- `assets/fonts/`: Bricolage Grotesque, Barlow, and Barlow Condensed (Latin
  subsets, SIL Open Font License), declared at the top of `styles.css`. Nothing
  loads from Google Fonts.
- `favicon.svg`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`:
  icons.
- `404.html`: shown by GitHub Pages for any address that does not exist.
- `robots.txt`, `sitemap.xml`: for search engines.

## Search engines

- The `<script type="application/ld+json">` block in the head of `index.html`
  describes who the page is about (name, role, city, degree, skills, profile
  links). When the copy changes, change it there too, and add new public
  profiles to `sameAs`.
- When the page content changes, set `dateModified` to the full ISO 8601 timestamp
  of the edit, including the time zone (e.g. `2026-12-12T08:50:35-06:00`).
  Use the corresponding date (`2026-12-12`) for `lastmod` in `sitemap.xml`.
- Each section label ("Expertise", "Approach") sits inside its `<h2>` so the
  heading names the section. Keep that pattern for new sections.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000   # http://localhost:8000
```

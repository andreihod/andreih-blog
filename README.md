# andreih.com

Source for [andreih.com](https://andreih.com), my personal site and blog. It's a static site built with [Astro](https://astro.build), set in Fraunces and Geist Mono, with light and dark themes.

## Running it

You need Node 22 or newer.

```sh
npm install
npm run dev       # dev server at http://localhost:4321
npm run build     # static build in dist/
npm run preview   # serve the build locally
```

## Writing a post

Add a Markdown or MDX file to `src/content/posts/`. The file name becomes the URL: `my-post.md` is served at `/blog/my-post/`.

```md
---
title: Plotting a line chart with Rust's GTK+3 bindings
date: 2020-06-08
description: Shown in search results and link previews.
tags:
  - Rust
  - GTK
emphasis: GTK+3   # optional: part of the title set in green italics
seed: 42          # optional: picks the thumbnail pattern
draft: true       # optional: only shown by the dev server
---
```

To give a code block a file name in its header, add a title: ` ```rust title="src/main.rs" `.

Each post gets an abstract dithered image, drawn on a canvas from a seed. The seed comes from the file name unless you set one.

## Where things live

- `src/pages/` has the routes: home, blog, tags, posts, about, resume and 404.
- `src/data/site.ts` has the site title, description and profile links, and `src/data/resume.ts` has the resume.
- `src/styles/global.css` holds the colour tokens for both themes.
- `src/scripts/dither.ts` draws the dithered images and runs the hover animation.
- `src/lib/shiki.mjs` sets up syntax highlighting and the code block header.

## Deploying

`npm run build` writes a fully static site to `dist/`. Copy that folder to any static file server. The site is self-hosted, and publishing is a build followed by an rsync of `dist/` to the server.

## License

The code is under the [MIT license](LICENSE). The posts, page text and resume are mine, all rights reserved; please ask before republishing them.

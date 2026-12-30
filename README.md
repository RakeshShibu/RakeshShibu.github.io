# Rakesh Shibu, portfolio

My portfolio: one screen, six pages, and 7,200 glowing dots that fly into a new picture for each page.

It is a static site. Every address is turned into a ready-made HTML file when it is built, so it can be hosted anywhere that serves files.

Built with Angular 21, TypeScript, Tailwind CSS 4 and a plain 2D canvas. There is no animation library.

## Start

You need Node.js 20.19 or newer.

```bash
npm ci
npm start
```

Open http://localhost:4200. The page reloads when you save a file.

## Build

```bash
npm run build
```

The finished site is in `dist/portfolio-site/browser`. Upload that folder. If your host can, let unknown addresses show `index.html`; the site then opens the homepage.

## Publish

Every push to `main` is tested, built and published to https://rakeshshibu.github.io by `.github/workflows/publish.yml`. In the repository settings, Pages must use "GitHub Actions" as its source.

## Test

```bash
npm test
```

This runs the unit tests, and runs them again each time you save. Use `npm test -- --watch=false` to run them once.

## Addresses

| Address            | Page                                                           |
| ------------------ | -------------------------------------------------------------- |
| `/`                | Home                                                           |
| `/experience`      | Experience                                                     |
| `/projects`        | All projects                                                   |
| `/projects/<name>` | One project in full, for example `/projects/trip-management`   |
| `/skills`          | Skills, ending with one click followed through the whole stack |
| `/contact`         | Contact                                                        |

Move with the tabs, the wheel, a swipe, the arrow keys or Page Up and Page Down. Escape leaves a project.

## Folders

| Folder               | What is in it                                                                 |
| -------------------- | ----------------------------------------------------------------------------- |
| `src/app/data`       | The words: projects, skills, contact links. Change text here                  |
| `src/app/pages`      | One component for each page                                                   |
| `src/app/shared`     | The tabs, the animated heading and what shows or hides a page                 |
| `src/app/state`      | `PortfolioStore`: which page, project and skill is showing                    |
| `src/app/navigation` | Wheel, swipe and keyboard, and the link between the address bar and the store |
| `src/app/scene`      | The dots: engine, pictures, the shape for each page and where things sit      |
| `public`             | Logos and the site icon                                                       |

## How it fits together

- The store is the only place that knows where the visitor is. Tabs, keys and the address bar all change the store, and everything else reads it.
- The scene draws one frame at a time. It asks the store to move on, works out the place of each dot, and tells the pages where their cards and logos go.
- All pages stay in the document, because the dots and the text move from one page to the next. The routes only look after the address, the history and the title.

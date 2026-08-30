# gsearch — GitHub Profile Searcher

**Live demo:** _\<paste your Vercel/Netlify URL here after deploying — see below\>_

A small web app that looks up any GitHub username and shows their profile
picture, name, bio, follower/following counts, and their five most recently
updated public repositories — built with the public GitHub REST API.

![status](https://img.shields.io/badge/status-complete-brightgreen)

## Features

- 🔍 Search any GitHub username via a terminal-styled input
- 🖼️ Displays avatar, name, bio, location, follower/following/repo counts
- 📦 Lists the 5 most recently updated public repos (stars, language, last update)
- ⚠️ Clear "user not found" state for invalid usernames, plus handling for
  rate-limit and network errors
- ⏳ Loading state while data is being fetched
- ♿ Keyboard-navigable, respects `prefers-reduced-motion`, responsive down to mobile

## Tech stack

Plain HTML, CSS, and JavaScript — no build step, no frameworks, no dependencies.
Data comes straight from the [GitHub REST API](https://docs.github.com/en/rest).

## Project structure

```
github-profile-searcher/
├── index.html   # markup
├── style.css    # design system + layout
├── script.js    # fetch logic + rendering
└── README.md
```

## Running it locally

No build tools or installs needed — it's static HTML/CSS/JS.

1. Clone the repo:
   ```bash
   git clone https://github.com/<your-username>/github-profile-searcher.git
   cd github-profile-searcher
   ```
2. Open `index.html` directly in a browser, **or** serve it locally (recommended,
   avoids any browser file:// quirks):
   ```bash
   # Python 3
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```
3. Type a GitHub username into the search bar and hit Enter.

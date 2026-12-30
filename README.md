# Personal Website

A WebOS styled personal portfolio! 
Built with vanilla HTML, CSS, and JavaScript.

![alt text](image.png)

## Features

- WebOS
- Windows98 Classic UI with beveled 3D borders.
- About, projects, and club sections (adding more!)
- Socials
- Live coding time from Hackatime
- Github activity map
- Live Spotify now-playing and recently-played data (Doesn't work wo a subscribtion rn)
- Works for small screens aswell

## Project structure

```text
index.html          Page structure and app windows
style.css           Desktop interface and responsive styles
index.js            Window controls, clock, project stats, etc.
Assets/             Profile image
api/                Spotify API
```

## Run locally

The interface itself can be opened directly from `index.html`. The Spotify routes require a server because they keep the Spotify credentials outside the browser.

For the full site, use a local serverless development environment such as Vercel:

```bash
npx vercel dev
```

Then open the local URL printed by Vercel.

## Spotify setup

Create a Spotify app and set these environment variables:

```text
SPOTIFY_CLIENT_ID
SPOTIFY_CLIENT_SECRET
SPOTIFY_REFRESH_TOKEN
```

The routes use the refresh token to request an access token and query Spotify's current-player and recently-played endpoints.

The frontend is available at:

- `/api/spotify/now-playing`
- `/api/spotify/last-played`

If no track is currently playing, the Spotify card falls back to the last played track.

## Included projects

- [GothOS](https://github.com/OjasQwQ/GothOS)
- [Martian Guide](https://github.com/OjasQwQ/Martian_Nav)
- [Agentic AI Orchestra](https://github.com/OjasQwQ/Orchestration_Framework)
- [T1D Education Chatbot](https://github.com/OjasQwQ/T1D_Bot)

(Not my best ones but wtv!)

## AI Use

AI was used in this project for debugging, adjusting the positions on the elements when the dev couldn't and also for guidance for connecting the Spotify API.
# Watermark Remover: Remove AI Video Watermarks in Your Browser

> Strip the corner watermark from AI-generated videos entirely on your own device. WebCodecs processing means nothing is ever uploaded, there is no backend, no build step and no environment variables. Upload, then download.

[![WebCodecs](https://img.shields.io/badge/WebCodecs-In_Browser-success?style=for-the-badge)](https://developer.mozilla.org/docs/Web/API/WebCodecs_API)
[![No Backend](https://img.shields.io/badge/Backend-None-blue?style=for-the-badge)](#)
[![Static Site](https://img.shields.io/badge/Build_Step-None-lightgrey?style=for-the-badge)](index.html)
[![Privacy First](https://img.shields.io/badge/Privacy-100%25_Local-9cf?style=for-the-badge)](#)

## What it does

AI video tools stamp a watermark in the corner of every clip. Most removal services want you to upload your video to their servers, which is a privacy problem and a bandwidth problem.

This tool does the whole job in the browser using the WebCodecs API. Your video is decoded, processed and re-encoded on your own machine. Nothing is transmitted anywhere.

## Supported resolutions

| Resolution | Orientation |
|---|---|
| 1280 x 720 | Landscape |
| 720 x 1280 | Portrait |
| 1920 x 1080 | Landscape |
| 1080 x 1920 | Portrait |

## Features

- **Fully local**: no upload, no server, no account, no tracking
- **One flow**: upload, then output, there are no settings to get wrong
- **Fast**: hardware-accelerated decode and encode through WebCodecs
- **No build**: plain HTML, CSS and JavaScript, deploy the folder as is
- **Deploy anywhere**: configs included for Vercel, Netlify, Cloudflare Pages, GitHub Pages and Docker with nginx

## Run locally

Serve from the folder root, since asset paths are relative and `file://` will not work:

```bash
npm run dev
```

Then open [http://localhost:8012](http://localhost:8012).

## Deploying

See [DEPLOY.md](DEPLOY.md) for the full guide. The short version: this is a static site with no backend and no build, so upload the folder to any static host over HTTPS. HTTPS is required because WebCodecs is only available in a secure context.

Included configuration:

| File | Host |
|---|---|
| `netlify.toml` | Netlify |
| `_headers` | Netlify and Cloudflare Pages |
| `.nojekyll` | GitHub Pages |
| `Dockerfile`, `nginx.conf` | Docker and self-hosting |

## Browser support

Requires a browser with WebCodecs: Chrome, Edge, Opera or another recent Chromium-based browser. Safari and Firefox support is still limited.

## Design

Neo-brutalist "stickers on paper": white canvas, lime accent, hard offset shadows, Satoshi at weights 500 and 700, pastel bands and wavy dividers.

## Note on usage

Use this on content you own or have the right to edit. It removes a visible branding mark only, and does not touch invisible provenance signals.

## Tech stack

Vanilla JavaScript, WebCodecs API, Canvas, HTML and CSS. No framework, no dependencies.

## License

See the repository license file.

## Author

**Anubhav Chaturvedi**, founder of [NetHyTech](https://www.youtube.com/@NetHyTech), a developer community of 30,000+ members.

[![YouTube](https://img.shields.io/badge/YouTube-NetHyTech-FF0000?style=flat-square&logo=youtube&logoColor=white)](https://www.youtube.com/@NetHyTech)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/anubhav-chaturvedi-/)

If this project saved you time, a star on the repo helps other people find it.

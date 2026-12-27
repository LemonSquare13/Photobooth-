# Snapbooth

A modern photobooth that runs in your browser. No build step and no dependencies to install.

## Features
- Countdown and flash, with 3 or 4 photos per strip
- Natural, Mono, Sepia and Warm filters
- Custom frame color and caption
- Download the strip as a PNG
- Photos stay on your device and are never uploaded

## Run locally
The camera needs `localhost` or HTTPS.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Deploy with GitHub Pages
1. Push these files to a repository.
2. Go to **Settings → Pages**.
3. Choose **Deploy from a branch**, then `main` and `/ (root)`.
4. Your site appears at `https://<username>.github.io/<repo>/`.

## License
MIT

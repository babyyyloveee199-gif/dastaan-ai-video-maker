# Dastaan Studio

A mobile-first, browser-based Hindi story-to-video editor.

## Features
- Hindi/English story input with scene splitting and a scene list preview.
- Browser speech preview for the typed script.
- Microphone narration recording or narration audio upload.
- Optional image uploads; without images, animated cinematic gradient scenes are rendered.
- Optional background music mixed underneath narration.
- 9:16 vertical and 16:9 landscape formats.
- Slow zoom/pan animation, cinematic or clean subtitle styling.
- WebM export using the browser's Canvas, MediaRecorder and Web Audio APIs.
- Story-aware cinematic backgrounds (water, forest, night, desert, space, fire and mountain themes) when no photos are supplied.
- Downloadable SRT subtitles and plain-text script.
- Installable PWA shell with a service worker for offline app-shell caching.
- Silent video export is also supported.

## Use
Open the hosted GitHub Pages site in a current Android Chrome or desktop Chrome browser. On supported browsers, use the browser menu's **Install app** or **Add to Home screen** option. Enter a story, optionally record/upload narration and music, optionally add photos, choose the format, then tap **वीडियो बनाएं**. The resulting `dastaan-video.webm` downloads to the device.

For microphone recording, allow microphone permission. If the browser cannot decode a selected audio format, convert it to MP3 or WAV and try again.

## Honest limitations
- This is a client-side editor, not a cloud AI generator.
- It does not generate AI images or AI voice narration automatically.
- The voice preview uses voices supplied by the browser; the exported video's narration comes from a recording or uploaded audio file.
- Export is WebM, not MP4. Convert WebM to MP4 in a separate video converter/editor if required.
- Export performance depends on the device and browser; keep the app in the foreground during rendering.
- GitHub Pages hosting requires the repository's Pages setting to publish from the intended branch/folder.

## Privacy
Story text, photos and audio are processed locally in the browser by this app; the app has no backend upload endpoint.

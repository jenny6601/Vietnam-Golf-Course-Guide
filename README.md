# Hanoi Golf Guide

Mobile-first PWA for three Hanoi-area golf courses:

- BRG Legend Hill Country Club — Legends Course
- Vân Trì Golf Club
- BRG Kings Island Golf Resort — Lakeside Course

## Development and release policy

- Active development branch: `development`.
- The formal `main` branch is kept unchanged unless explicitly approved.
- No formal deployment is performed as part of development work.
- Run `index.html` through a local static HTTP server or a dedicated development preview. Service workers require a secure context (HTTPS or localhost).

## Current implementation

- Three-course selector and 18-hole navigation for each course.
- Tee selection and displayed hole yardages.
- Local round scoring: strokes, putts, OUT / IN / TOTAL.
- IndexedDB storage for round data and hole notes.
- Service-worker precache for the PWA shell, course data and 54 hole images.
- Hole-image paths are mapped independently in each course data file:
  - Legend Hill: `images/legend-hill/hole-01.webp` through `hole-18.webp`.
  - Vân Trì: `images/van-tri/hole-01.jpg` through `hole-18.jpg`.
  - Kings Island: `images/kings-island/hole-01.webp` through `hole-18.webp`.

## Asset verification status

Repository checks on the `development` branch confirmed:

- Each course image directory contains exactly 18 numbered image files.
- Each course JSON file contains 18 hole records with image paths matching its own course directory.
- The service worker references 54 unique hole-image paths.
- The Kings Island directory contains the latest supplied red-tee image set; the redundant nested `images/` directory has been removed.

These are repository-level checks only. Browser rendering, mobile layout and offline operation still require runtime testing on the development preview or a local HTTPS/localhost server.

## Strategy and map calibration

- Do not place tactical landing markers until the relevant tee position, hole direction, map scale and hazards have been verified.
- The 200-yard first-shot target applies to Par 4 and Par 5 holes only; Par 3 holes are excluded.
- A target that conflicts with a hazard or safe landing zone must be flagged rather than placed automatically.
- Legend Hill's dual-green A/B distinction must be retained.
- Missing or uncertain course facts remain marked pending rather than being guessed.

## Data provenance

- Vân Trì official page: https://vantrigolf.com.vn/golf/
- Kings Island Lakeside official page: https://kingsislandgolf.vn/2/250/Lakeside-Course
- Legend Hill Legends Course: https://legendhillcountryclub.vn/2/250/Legends-Course

Community strategy contributions must remain attributed as community experience and must not be presented as official course facts.

## Image rights

The course diagrams and hole images were supplied for this guide. Confirm permission and repository visibility before making the repository public or distributing the app.

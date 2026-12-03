# Hanoi Golf Guide

Mobile-first PWA for three Hanoi-area golf courses:
- BRG Legend Hill Country Club — Legends Course
- Vân Trì Golf Club
- BRG Kings Island Golf Resort — Lakeside Course

## Development
- Active development branch: `development`
- Formal `main` branch is not changed by this work.
- Start from `index.html` using a local static server or GitHub Pages preview.
- PWA shell and app modules are in `css/main.css`, `js/app.js`, and `service-worker.js`.

## Current development features
- Three-course and 18-hole navigation
- Tee selection and displayed yardages
- Local round scoring: strokes, putts, OUT / IN / TOTAL
- Local IndexedDB round storage and hole notes
- PWA service-worker caching
- Kings Island Lakeside JSON points to 18 JPG map assets: `images/kings-island/hole-01.jpg` through `hole-18.jpg`.
- The 18 source JPGs have been normalized to these filenames and packaged as `kings-island-jpg-assets.zip`; binary files still need to be added to the GitHub repository because the available GitHub file-writing action only accepts UTF-8 text.

## Pending before user acceptance
- Upload the 18 supplied Kings Island JPG images to `images/kings-island/hole-01.jpg` through `hole-18.jpg`.
- Calibrate Red Tee and White Tee pin coordinates individually on each hole image before drawing the markers.
- Complete full scorecard history / round selector and export.
- Verify all 54-hole data, tee labels, Par, yardages, special rules and image rights.
- Add SVG tactical overlays only after tee and hazard positions are verified.

## Data provenance
- Vân Trì official page: https://vantrigolf.com.vn/golf/
- Kings Island Lakeside official page: https://kingsislandgolf.vn/2/250/Lakeside-Course
- Legend Hill Legends Course: https://legendhillcountryclub.vn/2/250/Legends-Course

Missing data is intentionally left blank or marked pending. Community strategy contributions remain attributed as community experience and are not silently converted into official course facts.

## Course image rights
The user-provided course diagrams are intended for the private guide. Confirm permission and repository visibility before making the repository public or distributing the app.

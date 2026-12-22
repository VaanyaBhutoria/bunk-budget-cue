# Bunk Budget for CUE
![Bunk Budget panel](docs/screenshot.png)
A Chrome extension that adds a panel to the CHRIST University CUE attendance page. For every subject, it shows how many hours you can still skip, or must attend in a row, to stay at **85%** or **75%**.

> Unofficial student project. Not affiliated with or endorsed by CHRIST (Deemed to be University).

## Features

- Reads the attendance already shown on your screen (works with both the card and table layouts)
- Shows the skip budget or catch-up hours for 85% and 75%
- Colour-coded risk (red, orange, yellow, green), with the most urgent subjects sorted to the top
- Runs entirely in your browser and sends no data anywhere

## How it works

| File | Job |
|---|---|
| `manifest.json` | Tells Chrome when and where to run the extension |
| `math.js` | The skip and attend maths, using whole numbers only to avoid rounding errors |
| `content.js` | Reads the page and builds the panel inside a Shadow DOM |
| `test.html` | Open in a browser to run the tests for `math.js` |

To stay at `P%` with `a` hours attended out of `h` held:

- hours you can skip: `floor((100a - P*h) / P)`
- hours you must attend: `ceil((P*h - 100a) / (100 - P))`

## Install (developer mode)

1. Download this repo (green **Code** button, then **Download ZIP**) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Log in to the CUE portal, open the attendance page and click **Bunk Budget**.

## Run the tests

Open `test.html` in a browser. Every line should say PASS.

## Limitations

- It depends on how the portal lays out the page, so a portal redesign can break it.
- Numbers are in hours, as the portal shows them.

## What I learned

- Chrome extension basics (Manifest V3, content scripts)
- Reading pages that render late, using a MutationObserver
- Shadow DOM for CSS isolation
- Deriving and testing the attendance maths
- Using `textContent` instead of `innerHTML` for untrusted page text

## Author

Built by [VaanyaBhutoria](https://github.com/VaanyaBhutoria)

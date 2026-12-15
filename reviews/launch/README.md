# Landing page browser evidence

The PNGs are Chromium renders of the static website with a synthetic watch illustration.
They do not show a real device or real vehicle data.

The runner checked 320, 390, 768 and 1440 pixel viewports for horizontal overflow,
keyboard skip-link activation and focus transfer, headings and the illustration's
accessible description. External requests were blocked. Screen reader testing
and a full accessibility audit remain open.

Run `python -m http.server 18876 --bind 127.0.0.1` at the repository root and
run `node tests/home-browser.cjs` in another terminal with Playwright and Chromium
available. Set `SCREENSHOTS_DIR` to capture mobile and desktop screenshots.

The charging calculator capture uses fictitious user-entered values at 390 pixels.
Chromium verified the result, validation message, accessible status output, and no
horizontal overflow. The calculator uses no provider or watch data.

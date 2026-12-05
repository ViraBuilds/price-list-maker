# Price List Maker

A free, private, browser-only **printable price list / menu maker**. Build a clean A4 price list for your shop window or counter, print it or save it as PDF, and share it with customers as a simple link — all without an account, a download, or a server.

Live demo: https://virabuilds.github.io/price-list-maker/

## What it does

Type your business details and services, pick a currency and a look, and watch a real A4 preview update as you type. When it looks right, hit **Print / Save as PDF** — the app prints *only* the price list, never the editor. Everything is saved automatically in your browser as you go.

## Who it is for

- Barbers and hairdressers whose prices live on a faded sheet of paper in the window
- Salons, nail techs, baristas and cafés that need a tidy menu board
- Market stalls, repair shops, cleaners, dog groomers — anyone with a list of services and prices

If you've ever been tempted to pay for a "menu maker" subscription, this does the job for free.

## How to use

1. Open the live demo (or `index.html`, see below).
2. Start from the barber or café sample, or just edit the details already on screen.
3. Fill in your business name, tagline, opening hours, phone and address.
4. Add services with a name, optional description, price and optional category (e.g. Hair, Beard, Drinks). Use the ↑ ↓ buttons to reorder; the preview groups items by category in the order categories first appear.
5. Choose a currency (£, $, €, and more) and one of four themes.
6. **Print / Save as PDF** for a paper copy, or **Copy share link** to send customers a read-only version that opens on their phone.

### The share link

Your whole price list is packed into the link itself (in the part after `#`). Nothing is uploaded to a server, because there is no server — the link *is* the data. It is perfect for WhatsApp, text messages, QR codes and Instagram bios. Anyone opening it sees a clean read-only list with a print button and a "Make your own free" link.

## Features

- Business header: name, tagline, hours, phone, address
- Unlimited services with add / edit / delete / reorder
- Optional descriptions and category sections with dotted price leaders
- 8 currencies (£ GBP, $ USD, € EUR, AUD, CAD, CHF, SEK, ZAR)
- 4 themes: **Barber Classic** (dark + gold), **Clean Minimal**, **Café Warm**, **Workshop Bold**
- True A4 print layout — only the price list prints, with print colours preserved
- Shareable read-only link encoded in the URL hash, with graceful handling of broken or oversized links
- Autosaves to your browser (`localStorage`) — close the tab and your list is still there
- Export / import as JSON for backups or moving between devices
- Barber and café samples preloaded so the first screen already looks finished
- Fully responsive, works at 390px phone width with no horizontal scrolling
- Accessible labels, keyboard focus states, semantic HTML
- No signup, no backend, no tracking, no external requests — works offline

## Run it locally

Clone or download this repository, then either:

- Double-click `index.html` — it works straight from the file system, or
- Serve the folder with any static server, e.g. `python3 -m http.server` and open http://localhost:8000

There is no build step and nothing to install: just `index.html`, `styles.css` and `app.js`.

## Screenshots

Real renders of the live demo (via microlink.io):

![Price List Maker on desktop](https://api.microlink.io?url=https%3A%2F%2Fvirabuilds.github.io%2Fprice-list-maker%2F&screenshot=true&meta=false&embed=screenshot.url&viewport.width=1280&viewport.height=800)

![Price List Maker on mobile](https://api.microlink.io?url=https%3A%2F%2Fvirabuilds.github.io%2Fprice-list-maker%2F&screenshot=true&meta=false&embed=screenshot.url&viewport.width=390&viewport.height=844)

## Honest limits

- Your data lives only in your browser (`localStorage`) and in share links you copy. Clearing site data deletes your saved list — export JSON if you want a backup.
- Share links get long when you have many items, because the whole list travels inside the URL. Very long lists are better printed or exported.
- Print-to-PDF depends on your browser's print dialog. For the themed backgrounds to appear, enable "Background graphics" if your browser asks.
- Prices are display text, not a till: there is no ordering, payment or booking built in.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 ViraBuilds.

## Donate

Price List Maker is free and always will be. If it saved you a subscription and you'd like to say thanks, a small donation is appreciated:

- TON: `UQAdlJHWw-2wkhmYEQDVb-bfsNdwKEFfF5T4MtuBSw5GJrdD`
- EVM: `0xf38cAF0757B611fD625cA2c392b24D79025D62c9`

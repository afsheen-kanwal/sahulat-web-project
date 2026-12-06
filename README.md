# Sahulat – Everyday Services Frontend

A responsive front-end web app for **Sahulat**, a home-services booking platform. Users can browse service providers, filter them, view a provider profile, book a service and track their bookings.

Built for **FemHack 2026 × Sahulat** (Task paper MWAD-B) by **Afsheen Kanwal**.

- **Live link:** _add your GitHub Pages / Netlify / Vercel link here_
- **Demo video:** _add link here (optional)_

---

## Features

### Core tasks
1. **Landing page:** header, hero with search box, 4 service category cards, footer.
2. **Provider listing:** cards from `providers.json` (name, service, areas, rating, Verified badge). Filter by search text, category and area. Shows 9 cards at a time with a **See more** button.
3. **Provider profile:** modal with experience, price range in PKR, areas served and a **Book Now** button.
4. **Booking form:** name, phone (optional), provider, area, date, time slot and notes. Every field is validated with clear error and success messages.
5. **My Bookings:** saved in `localStorage`, with status chips (**Pending, Confirmed, Completed, Cancelled**), a status filter and Confirm / Complete / Cancel buttons.
6. **Fully responsive:** tested for 375px (mobile), 768px (tablet) and 1280px (desktop) with no horizontal scrolling.

### Stretch goals
- **Urdu / English toggle** with right-to-left layout for Urdu (choice is saved).
- **Dark theme** with readable contrast (choice is saved).
- Accessibility: form labels, keyboard focus styles, screen-reader text for the search box.

---

## Tech stack
- HTML5, CSS3, JavaScript (ES6, no framework)
- Bootstrap 5.3 (grid, navbar, modal)
- Google Fonts: Inter (English) and Noto Naskh Arabic (Urdu)
- Git & GitHub

## Design system
Sahulat Green `#1E7A3E`, Fresh Green `#2E9B4F`, Sahulat Blue `#1D5FA8`, Ink `#0F2A4A`, Mint Surface `#F3F8F4`, White `#FFFFFF`. Font: Inter, radius 8–12px, spacing in steps of 8px.

---

## How to run
The provider data is loaded with `fetch()`, so the page **must be served by a local server** (opening `index.html` directly with `file://` will not load providers).

1. Download or clone this repository.
2. Open the folder in **Visual Studio Code**.
3. Install the **Live Server** extension.
4. Right-click `index.html` → **Open with Live Server**.

## Project structure
```
index.html            page structure
css/style.css         custom styles (light, dark and Urdu/RTL)
js/script.js          providers, filters, booking form, My Bookings, language, theme
js/translations.js    all English and Urdu text
data/providers.json   provider dataset supplied in the task pack
screenshots/          screenshots for mobile, tablet and desktop
```

---

## Screenshots

| Mobile (375px) | Tablet (768px) | Desktop (1280px) |
|---|---|---|
| ![Mobile](screenshots/mobile-375.png) | ![Tablet](screenshots/tablet-768.png) | ![Desktop](screenshots/desktop-1280.png) |

_Add your screenshots to the `screenshots/` folder with these file names._

---

## AI tools used
In line with the event rules, I am declaring the AI tools I used:

- **Claude (Anthropic):** used as an assistant for reviewing my code against the task paper, improving the CSS styling, and for help with the My Bookings status filter and buttons, the Urdu/English toggle, the dark theme and the "See more" button. _Edit this section to say exactly what you used it for and list any other AI tools._

I have read and understand the code in this repository and can explain it.

## Known issues
- Needs a local server (Live Server) because of `fetch()`; it will not work from `file://`.
- Bookings are saved only in the current browser (`localStorage`). There is no backend, login or online payment.
- Provider names, services and areas come from the dataset, so they stay in English when Urdu is selected. Time-slot labels also stay in English.
- The booking date check compares against the UTC date, so between midnight and about 5 AM in Pakistan it can accept yesterday's date if typed manually (the date picker itself blocks past dates).
- Urdu layout and dark theme were checked on a few screens only; some small spots may need polish.

## Credits
Provider data: Sahulat synthetic data pack supplied for FemHack 2026. Colours are proposed for the task and are not official Saylani brand values.

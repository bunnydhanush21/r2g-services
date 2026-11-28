# R2G Services — Website Prototype

A multi-page prototype for **R2G Services** (event curation & artist management, London), built in the spirit of [e1ldn.co](https://www.e1ldn.co/) — black, minimal, sound-first.

No build tools, no frameworks. Just open the file.

---

## View it

Double-click **`index.html`** (or right-click → Open With → your browser). Everything works offline; fonts load from Google Fonts when you're online.

## What's inside

```
R@G/
├── index.html      Home — hero, what we do, upcoming events, roster + gallery teasers
├── events.html     Events — filterable Upcoming / Past grid
├── artists.html    Roster — managed artists + management services
├── gallery.html    Gallery — photo grid with click-to-enlarge lightbox
├── about.html      About — studio story, how we work, partner venues
├── contact.html    Contact — enquiry form + contact details
├── css/style.css   All styling (one design system)
├── js/main.js      Nav, mobile menu, scroll reveals, filters, lightbox, forms
└── README.md       This file
```

---

## Make it yours

**Accent colour** — one line in `css/style.css`:
```css
:root { --accent: #e8ff58; }   /* swap for your brand colour */
```

**Brand name / tagline** — search-and-replace `R2G` and the hero line "Events, Curated." in the `.html` files.

**Real photos** — every grey gradient block is a placeholder:
```html
<div class="ph" data-variant="1"></div>
```
Replace with an image (keeps the same hover/scale behaviour):
```html
<div class="ph"><img src="img/your-photo.jpg" alt="" /></div>
```
Create an `img/` folder for your files.

**Events, artists, content** — all hard-coded in the HTML with clear, repeating blocks. Copy a block, change the text. The event filter works off `data-when="upcoming"` / `data-when="past"`.

**Social links** — Instagram and Resident Advisor are already wired to your real pages. SoundCloud (`href="#"`) and the `hello@r2g.services` / `management@r2g.services` emails are placeholders — update them.

**Contact form** — currently a prototype: it shows a confirmation but doesn't send. To go live, point it at a no-backend form service (Formspree, Basin, Getform) or your own endpoint, and remove the `data-mock` attribute.

---

## Placeholder content to replace

Everything below was invented to make the prototype feel real — **none of it is your actual data:**

- Event names, dates (July–Aug 2026), venues and prices
- Artist names and genres on the roster
- The stats (40+ events, 12 artists, 9 venues)
- Email addresses and founding details

---

## Going live (suggested next steps)

1. Swap placeholders for real photos, events and roster.
2. Wire the contact + newsletter forms to a real service.
3. Add a favicon and an `og-image.jpg` for link previews.
4. Host it free on **Netlify**, **Vercel** or **GitHub Pages** — drag the folder in, done.
5. Point your domain (e.g. `r2g.services`) at the host.

---

*Prototype built to demonstrate direction and structure. Design language references E1 London; all copy and data are placeholders for R2G to replace.*

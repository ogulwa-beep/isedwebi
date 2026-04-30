# Isedwebi — Odwa Gulwa

> *Zibekezelele. Be patient with yourself. Endure. Stay.*

Personal website for **Odwa Isedwebi** — emergency physician, ballpoint naturalist, and visual artist based in Johannesburg, South Africa.

## About

Odwa Gulwa draws African wildlife, faces, and flora exclusively in ballpoint pen on raw cardboard and found surfaces, under the name **Isedwebi**. The site is designed to feel like his artwork: cardboard-textured ground, crosshatch overlays, the recurring artist stamp, the yellow wall, and the single red eye accent.

## Structure

```
isedwebi/
├── index.html        # Single-page site
├── css/
│   └── style.css     # Full design system — Gulwa visual language
├── js/
│   └── main.js       # Scroll reveal, lightbox, nav behaviour
├── images/
│   ├── loerie.jpg    # O.G. Loerie, 07/2025
│   ├── hornbill.jpg  # Impangela yama Shing-Shing
│   ├── dolphin.jpg   # Chomi! Masiye E-Mall
│   ├── crane.jpg     # Blue Crane Study
│   ├── elder.jpg     # Untitled Elder (Abantu series)
│   └── inkosazana.jpg
└── README.md
```

## Sections

- **Hero** — Full-screen split: Loerie artwork + name and Zibekezelele
- **Origin** — The prescription card story. The Zibekezelele philosophy.
- **Works** — Asymmetric gallery wall with lightbox. Click any work to enlarge.
- **Series** — Iinyoni Zethu · Botha's Lark · Abantu · Ukuphila · The Art Journey to Kwantu
- **Statement** — Full artist statement
- **Contact** — Enquiry types and social links

## Design Language

| Token | Value | Source |
|-------|-------|--------|
| `--card` | `#D2C4AE` | Raw cardboard tan |
| `--ink` | `#161210` | Deep ballpoint ink |
| `--red` | `#8B1A1A` | The red eye — single accent |
| `--yellow` | `#C8A828` | The yellow wall |
| `--gold` | `#B8902A` | Artist stamp gold |
| `--penblue` | `#2A2040` | Ballpoint blue-black |

Fonts: `IM Fell English` (display/stamp) · `Cormorant Garamond` (body) · `DM Mono` (labels/nav)

## Deploy in 5 Minutes (Netlify)

1. Go to [netlify.com](https://netlify.com) and sign up with Google
2. Click **Add new site → Deploy manually**
3. Drag and drop this entire folder
4. Site goes live at `https://isedwebi.netlify.app`
5. In **Site settings → Change site name** → type `isedwebi`

To connect your own domain: add `isedwebi.com` in Netlify's **Domain settings**, then update your domain's nameservers to point to Netlify.

## Adding New Works

Replace any image in `/images/` with a new artwork photo. Keep the same filename, or update the `src` attribute in `index.html`. Recommended: JPEG at 1400px wide, quality 82–88.

## Contact

ogulwa@gmail.com · [@isedwebi](https://instagram.com/isedwebi) · Johannesburg, South Africa

---

*"The same hand that saves lives draws the endangered ones."*

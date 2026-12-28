# Siddhanthkalkonde.github.io

Interactive personal portfolio — Embedded & Robotics Engineer.

Live at: https://siddhanthkalkonde.github.io

## About

Clean, modern, interactive portfolio showcasing embedded systems, robotics, PCB design, firmware, and machine learning projects.

## Features

- **Interactive UI** — Custom cursor, smooth scroll, scroll-reveal animations
- **Charts** — Chart.js pie (work distribution), bar (interest levels), radar (skill proficiency)
- **Projects** — Filterable gallery with detailed modals (specs, tech stack, highlights)
- **Work Areas** — Embedded Systems, Robotics, PCB Design, ML, Firmware & IoT
- **Interests** — Autonomous Navigation, Embedded ML, Flight Systems, Agri-Tech
- **Experience** — Interactive timeline (Defence Forge, Team Volta, Suhrudh, Freelance)
- **Skills** — Hardware, Software, Soft skills grouped with tags
- **Contact** — Working contact form + direct email/phone/social links
- **Responsive** — Mobile-friendly with collapsible navigation

## Sections

01 About — Background, location, stats  
02 Work Areas — Pie chart + domain cards  
03 Interests — Bar chart + interest cards  
04 Projects — Filterable grid + detail modals  
05 Experience — Timeline  
06 Skills — Radar chart + grouped tags  
07 Contact — Form + direct contact details

## Tech stack

- HTML5
- CSS3 (CSS variables, grid, flexbox, backdrop-filter, animations)
- Vanilla JavaScript (IntersectionObserver, custom cursor, Chart.js, feather-icons)
- Chart.js — pie, bar, radar charts
- GitHub Pages hosting

## Images

Place your images in `/assets/images/` and update the `src` attributes in `index.html`:

| Placeholder ID | Suggested image |
|---|---|
| `profileAvatar` | Profile photo |
| `aboutImg` | About / PCB photo |
| `proj1Img` – `proj6Img` | Project screenshots |

Each image has an `onerror` fallback to an SVG icon if missing.

## Local development

```bash
# Python 3
python3 -m http.server 8000
# visit http://localhost:8000
```

## Deploy

Push to `main` branch. GitHub Pages serves from root automatically.

```bash
git add .
git commit -m "Update portfolio"
git push origin main
```

## License

MIT

# Siddhanthkalkonde.github.io

Personal portfolio website — Embedded & Robotics Engineer.

Live at: https://siddhanthkalkonde.github.io

## About

Clean, modern portfolio showcasing embedded systems, robotics, PCB design, firmware, and machine learning projects.

## Sections

- **Home** — Hero with stats & contact chip
- **About** — Background & location
- **Projects** — Filterable project cards (Robotics, Embedded, ML, PCB, Aerospace)
- **Freelance** — Client project highlights
- **Experience** — Timeline (Defence Forge Industries, Team Volta, Suhrudh Consultants, Freelance)
- **Skills** — Hardware, software, and soft skills
- **Leadership** — Workshops, funding, sponsorships, mentorship
- **Contact** — Contact form + direct links

## Tech stack

- HTML5
- CSS3 (CSS variables, grid, flexbox, backdrop-filter)
- Vanilla JavaScript (IntersectionObserver scroll reveal, mobile menu, project filter)
- GitHub Pages hosting

## Local development

Open `index.html` in your browser, or serve with a local server:

```bash
# Python 3
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Adding images

Replace the fallback SVG placeholders in `index.html` with real images:

- `assets/images/profile-avatar.*`
- `assets/images/pcb-circuit.*`
- `assets/images/hero-banner.*`
- `assets/images/agriculture-robot.*`
- `assets/images/rocket-flight.*`
- `assets/images/jetson-ai.*`
- `assets/images/swerve-drive.*`

Each `` has an `onerror` handler that falls back to a CSS gradient placeholder if the image is missing.

## Deploy

Push to the `main` branch. GitHub Pages serves from the root automatically for `username.github.io` repositories.

```bash
git add .
git commit -m "Update portfolio"
git push origin main
```

## License

MIT

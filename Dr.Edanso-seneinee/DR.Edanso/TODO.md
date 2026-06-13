# TODO — Premium Humanitarian Foundation Website Restyle

## Plan (approved)
- Restyle the existing single-page website (index.html + style.css + script.js) to match the design brief.
- Use a predominantly light theme with provided palette.
- Apply typography (Playfair Display for headings, Inter for body).
- Enforce layout rhythm: max-width 1280px, ~120px top/bottom padding per section, 12-column responsive grid.
- Ensure only footer is dark; change all other sections from dark/gradient-heavy to warm ivory / white / light gray alternation.
- Replace icon usage (emoji + theme toggle remnants) with minimal institutional icon approach; keep content text but remove emoji characters.
- Update hero: real photo with soft navy overlay (30–40%) and airy editorial hierarchy.
- Update card/button systems: premium white cards, 24px radius, 1px border rgba(0,0,0,0.06), subtle shadow; mission green primary buttons.
- Improve navigation: transparent over hero; on scroll becomes white semi-transparent with blur; height ~88px.
- Update motion: keep subtle fade/fade-up; remove flashy animations and dark overlay effects.
- Ensure photography direction uses provided images (dr profile.jfif, dr in health program.jpeg, dr global reach.jpg) instead of placeholders.

## Steps
1. Inspect current files for theme/palette mismatches and dark section usage.
2. Implement palette + typography + global layout tokens in style.css.
3. Restyle navbar (88px), hero (photo + overlay), section backgrounds rhythm.
4. Restyle cards, buttons, quote design, stats, timeline to match premium editorial system.
5. Replace emoji icons with neutral line icons (Lucide/inline SVG) or simple typographic glyphs.
6. Update gallery tiles to use real images from repo.
7. Restyle footer to be the only major dark section.
8. Update script.js only if needed (remove theme toggle logic, keep scroll reveals/stats/carousel/form submit).
9. Run a quick local check (open index.html) for layout/visual regressions.


# JimsonLagare.dev — React + Tailwind CSS

Converted from the supplied `index.html` and `style.css` into a Vite + React project. The page uses React components and state for the intro screen, responsive navigation, scroll indicator and portfolio assistant panel. Tailwind CSS is configured and used for layout/utility styling, with a small custom stylesheet for the original visual identity, 3D-inspired effects and detailed animations.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Assets

Place your images in `public/assets/`:

- `public/assets/avatar.jpg` — profile photo
- `public/assets/setup1.jpg` — workspace photo

The uploaded HTML references `assests/avatar.jpg` (misspelled) and `assests/setup1.jpg`; this React version standardizes the folder to `public/assets/`.

## Notes

- The uploaded files did not include `script.js`, image assets, or the external services/pages referenced by the HTML. The React conversion recreates the visible page and local UI interactions, but does not reproduce missing Three.js scene logic, Gemini/API integration, live feed publishing, voice assistant backend, blog, wiki or services pages.
- The portfolio assistant currently answers basic questions using local portfolio content. Connect your preferred AI API in a backend before using it as a real AI chatbot; do not expose private API keys in frontend code.
- Update project descriptions, feed entries, links and images as your portfolio evolves.

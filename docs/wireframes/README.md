# Vocab Buddy Figma wireframe package

This package recreates Vocab Buddy as editable, low-fidelity SVG wireframes.
The screens follow the routes and interactions implemented in the app and use
mobile-sized frames because the current responsive interface is intentionally
narrow and centered.

## Figma design

[Open the Vocab Buddy Figma file](https://www.figma.com/design/KiYmENV5T9CyDEQiYg8SZ4/vocab-buddy?node-id=0-1&t=xA4Rry076jI7xY1E-1)

## Included files

```text
frames/
  00-user-flow.svg
  01-sign-up.svg
  02-sign-in.svg
  03-search.svg
  04-flashcards.svg
  05-review-prompt.svg
  06-review-answer.svg
  07-stats.svg
  08-settings.svg
  09-not-found.svg
```

## Import into Figma

1. Create or open a Figma Design file.
2. Drag every file from `frames/` onto the canvas.
3. Select **00-user-flow.svg** as the overview.
4. Keep each screen SVG together while arranging the page.
5. Right-click a screen and use **Ungroup** if you want to edit individual
   shapes or text.

Figma imports the SVG shapes and text as editable vector layers. The files do
not require images, fonts, or external plugins.

## Suggested Figma organization

- Page: `01 - Wireframes`
- Section: `Authentication`
  - 01-sign-up
  - 02-sign-in
- Section: `Learning flow`
  - 03-search
  - 04-flashcards
  - 05-review-prompt
  - 06-review-answer
  - 07-stats
- Section: `Account and fallback`
  - 08-settings
  - 09-not-found

## Core flow

Sign up → Sign in → Search → Save flashcard → Review → Reveal answer → Rate
recall → View stats

## Regenerating the SVGs

From the repository root:

```bash
node docs/wireframes/generate.mjs
```

The generator uses only Node.js built-ins and requires no package installation.

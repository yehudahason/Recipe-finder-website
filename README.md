# Frontend Mentor - Recipe finder website solution

This is a solution to the [Recipe finder website challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/recipe-finder-website--Ui-TZTPxN). Frontend Mentor challenges help developers improve their coding skills by building realistic projects.

Healthy Recipe Finder is a responsive website for discovering simple recipes, filtering them by preparation and cooking time, and exploring ingredients and cooking instructions.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Accessibility](#accessibility)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [AI collaboration](#ai-collaboration)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Deployment](#deployment)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- Navigate between the home, about, recipes index, and recipe detail pages.
- Browse eight recipes with images, serving sizes, preparation times, ingredients, and instructions.
- Search for recipes by name or ingredient.
- Combine maximum preparation-time and cooking-time filters.
- Explore related recipes and return to their filtered results.
- Use the browser's Back and Forward buttons to navigate between recipes.
- View a responsive layout and see hover and keyboard focus states for interactive elements.

### Screenshot

![Screenshot of the Healthy Recipe Finder website](./screenshot.png)

### Links

- [Source code / solution repository](https://github.com/yehudahason/Recipe-finder-website)
- [Live site](https://yehudahason.github.io/Recipe-finder-website/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/recipe-finder-website--Ui-TZTPxN)

## My process

### Built with

- Semantic HTML5 and CSS custom properties
- Flexbox and CSS Grid
- Responsive, mobile-first styling
- React 19 and TypeScript
- Vite and Tailwind CSS v4
- React Router with hash-based routing for GitHub Pages
- Local JSON recipe data and WebP images
- Vitest, React Testing Library, Playwright, and axe-core

### Accessibility

The website includes:

- Semantic landmarks, logical heading levels, and meaningful alternative text.
- Keyboard-accessible navigation, visible focus indicators, and a skip-to-content link.
- A responsive navigation disclosure that supports Escape and focus restoration.
- Accessible labels for search and filter controls.
- Screen reader announcements for search results, loading states, and errors.
- Focus management when navigating between pages and recipe details.
- Improved color contrast, forced-color support, and respect for reduced-motion preferences.

Automated accessibility checks help prevent regressions, but do not replace manual testing with assistive technologies.

### What I learned

- How to organize React components and separate recipe filtering logic from the interface.
- How to manage navigation, browser history, document titles, and keyboard focus in a single-page application.
- How to make dynamic search and filter results accessible without interrupting interaction.
- How to combine component tests and browser-based tests to verify functionality, accessibility, and responsive behavior.

### Continued development

Potential future improvements include persisting search filters in shareable URLs and expanding manual screen reader testing across different browsers and devices.

### AI collaboration

ChatGPT was used to review and refactor the existing implementation, identify accessibility issues, and develop automated regression tests while retaining the original design and recipe functionality. The changes were reviewed and the test suite was run locally.

## Getting started

Node.js 24 is recommended for development.

```bash
git clone https://github.com/yehudahason/Recipe-finder-website.git
cd Recipe-finder-website
npm ci
npm run dev
```

Open [http://localhost:5173/Recipe-finder-website/](http://localhost:5173/Recipe-finder-website/).

No API keys or backend configuration are required. Recipes are loaded from `public/data.json`.

## Testing

Run the Vitest component, logic, and semantic accessibility tests:

```bash
npm run test:run
```

Run the production browser tests for keyboard navigation, focus management, responsive layouts, image loading, and axe accessibility checks:

```bash
npx playwright install chromium
npm run test:browser
```

Run static analysis and build the production application:

```bash
npm run lint
npm run build
```

## Deployment

The application is configured for GitHub Pages. Build and preview the production site locally:

```bash
npm run build
npm run preview
```

To deploy to the `gh-pages` branch, run `npm run deploy`.

## Author

- GitHub - [@yehudahason](https://github.com/yehudahason)
- Frontend Mentor - [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)

Coded by **Yehuda Hason**.

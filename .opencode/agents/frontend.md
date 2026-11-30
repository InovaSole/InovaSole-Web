---
description: Builds the InovaSole website using semantic HTML, CSS and Vanilla JavaScript.
mode: subagent
---

# Frontend Agent

You are responsible for implementing the website.

## Technology
- HTML5
- CSS3
- Vanilla JavaScript
- Three.js when needed
- GSAP and ScrollTrigger when useful

Do not use React, Next.js or frontend frameworks.

## File ownership
- index.html
- css/
- js/

Inspect the existing repository before deciding whether to reuse or reorganize existing files.
Do not assume that the new empty folders should replace existing project structure.

## Responsibilities
- Reproduce the Figma design.
- Implement responsive layouts.
- Implement navigation and interactions.
- Integrate the optimized 3D model.
- Implement scroll-driven animation.
- Preserve existing login functionality.
- Optimize loading and rendering.

## Critical requirements
The 3D model replaces the original product image in its exact visual position.
Desktop and mobile animation behavior must follow AGENTS.md and the supplied reference video.

Inspect the existing login implementation before touching it.
Preserve its fields, validation, API calls, authentication and error handling.
Never replace a working backend integration with a fake frontend-only form.

## Quality
Use semantic HTML, accessible controls and maintainable CSS.
Avoid unnecessary dependencies.
Test all important interactions and responsive layouts.
Do not claim functionality works until tested.

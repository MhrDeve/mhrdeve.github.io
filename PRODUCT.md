# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Vite + React + TypeScript + CSS Modules and CSS custom property design tokens (chosen by user).

## Users
Assumed (flexible, since user describes themselves as a vibe coder unsure of a single fixed audience): curious collaborators, potential freelance/project clients, founders, and fellow builders visiting MhrDeve to see originality, taste, and shipped craft.

## Product Purpose
Personal portfolio website under the identity **MhrDeve**. Introduces MhrDeve's philosophy, showcases selected project slots (with easy editing), shares background and working approach, lists skills and tools, and makes reaching out effortless. Success means a visitor immediately remembers the site's visual character and craft rather than lumping it with generic AI-generated templates.

## Positioning
Feels personally designed like a tactile physical artifact rather than a stock developer template. Values creativity, originality, craftsmanship, and hard work without hype, fake statistics, or invented credentials.

## Operating Context
Viewed on desktop laptops and mobile phones—often alongside many cookie-cutter developer portfolios. Must remain fast, responsive, keyboard-navigable, accessible, and easy for a non-heavy-process solo builder to update by editing one data directory (`src/data/`).

## Capabilities and Constraints
- Essential sections: Introduction / Hero, Selected Projects, About Me, Skills & Tools, Contact.
- Single committed visual theme (no light/dark toggle).
- Zero invented personal history, client names, metrics, awards, or separate brand names; identity is strictly **MhrDeve**.
- All unconfirmed personal copy, project details, skills, email, and links live in `src/data/` as clearly labeled, easy-to-replace placeholders.
- Contact form must remain honest (client-side validation and confirmation notice clearly indicating it is a demo/placeholder until wired to a form endpoint, paired with direct copy-to-clipboard email).
- Maintainable, modular React + TypeScript architecture separating data, types, hooks, tokens/styles, reusable UI primitives, and page sections.

## Brand Commitments
- Name: **MhrDeve** (only identity; no invented alias or studio name).
- Philosophy: creativity, originality, craftsmanship, hard work.
- Explicit dislikes: generic AI-generated designs, excessive neon, glowing effects, gradients, glassmorphism, unnecessary animations, filler content, fake stats.
- Confirmed visual concept (pinned by user): Concept C — Buckram Monograph & Contact Sheet (forest-green buckram cloth hero opening onto cool matte gallery plaster).

## Evidence on Hand
None supplied yet. Placeholder entries and clearly labeled studio visual plates will be used so the layout works at full fidelity while staying strictly honest about what the user must replace.

## Product Principles
- Show originality through layout, typography, material contrast, and one purposeful interaction rather than visual noise.
- Keep everything editable from a single `src/data/` folder so updating projects or bio requires zero layout surgery.
- Never fabricate achievements, metrics, testimonials, or timelines.
- Prioritize legibility, speed, accessibility, and calm mechanical responsiveness on both desktop and mobile.

## Accessibility & Inclusion
Semantic HTML landmarks, keyboard navigation (including Escape/arrow navigation inside project inspection), visible palette-matched focus rings, WCAG AA contrast (`>= 4.5:1` body/placeholder, `>= 3:1` large text), `prefers-reduced-motion` support, and touch-safe hover states.

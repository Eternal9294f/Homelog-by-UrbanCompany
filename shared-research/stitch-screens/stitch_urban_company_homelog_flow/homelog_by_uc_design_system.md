---
name: "HomeLog by UC"
description: "Ultra-minimalist consumer utility design system for HomeLog by UC inside the Urban Company mobile app."
---

## Overview

HomeLog by UC is a calm, high-craft post-service upkeep, 30-day warranty, and household recall diary native to the Urban Company consumer mobile app. Inspired by Urban Company's crisp black-and-white brand identity and WeatherMood's atmospheric clarity, the interface prioritizes calm legibility, honest status signaling, and zero clutter—no promotional banners, no discount badges, and no dark-pattern booking nudges.

## Colors

The palette pairs Urban Company's high-contrast Jet Black and Pure Crisp White surfaces against a Cool Mist canvas, using Royal Indigo sparingly for active navigation, warranty highlights, and open upkeep windows, and Emerald strictly for verified healthy / anti-nudge states.

- **Canvas & Surfaces:** Cool Mist (`#F4F4F6`) canvas with Pure Crisp White (`#FFFFFF`) elevated cards bounded by `1px solid #E4E4E7` hairline borders.
- **Primary Ink & CTAs:** Jet Black (`#0F0F0F`) with `#FFFFFF` text for primary actions, wordmarks, and key headings.
- **Brand Accent:** Royal Indigo (`#6E42E5`) for active bottom navigation, warranty progress highlights, and upcoming care window indicators.
- **Verified Healthy:** Emerald (`#16A34A` dot / `#15803D` accessible text on `#ECFDF5` fill with `#BBF7D0` border) reserved exclusively for healthy appliance states and anti-nudge shields.

```yaml
colors:
  cool-mist: "#F4F4F6"
  crisp-white: "#FFFFFF"
  hairline-border: "#E4E4E7"
  jet-black: "#0F0F0F"
  on-jet-black: "#FFFFFF"
  royal-indigo: "#6E42E5"
  on-royal-indigo: "#FFFFFF"
  indigo-tint: "#F3EFFE"
  on-indigo-tint: "#5B21B6"
  indigo-border: "#DDD6FE"
  emerald-fill: "#ECFDF5"
  on-emerald-fill: "#15803D"
  emerald-dot: "#16A34A"
  emerald-border: "#BBF7D0"
  muted-ink: "#52525B"
  subtle-ink: "#63636E"
  light:
    primary: "#0F0F0F"
    on-primary: "#FFFFFF"
    accent: "#6E42E5"
    on-accent: "#FFFFFF"
    surface: "#F4F4F6"
    on-surface: "#0F0F0F"
    surface-card: "#FFFFFF"
    on-surface-card: "#0F0F0F"
    surface-muted: "#F4F4F6"
    on-surface-muted: "#52525B"
    outline: "#E4E4E7"
```

## Typography

All text uses **Plus Jakarta Sans** with ExtraBold (`800`) for primary headers, Bold (`700`) for card titles, SemiBold (`600`) for labels and controls, and `tabular-nums` on all dates, durations, and warranty countdowns.

```yaml
typography:
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 800
    lineHeight: 24px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 800
    lineHeight: 22px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 10px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.6px
```

## Layout & Spacing

Mobile-first `390 × 844 px` viewport with `16px` outer horizontal margins and an `8px` vertical rhythm (`4px` half-step for micro-alignments). Cards and sections stack in single-column CSS Grids or 2×2 preparation grids with `12px`–`16px` gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  page-margin: 16px
  section: 24px
```

## Elevation & Depth

Flat, hairline-defined hierarchy. Elevated cards sit on Pure Crisp White (`#FFFFFF`) with `1px solid #E4E4E7` borders and zero heavy drop shadows. Hierarchy is established through surface contrast (`#F4F4F6` canvas vs `#FFFFFF` cards), crisp typography weight, and generous negative space.

## Shapes

Consistent `12px` card border radius (`rounded-md`) across all elevated cards, `9999px` (`rounded-full`) for status pills, household chips, and toggle tracks, and `10px` (`rounded-DEFAULT`) for compact monogram badges and inner control tiles.

```yaml
rounded:
  sm: 8px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, quiet, and purposeful. Interactive taps and toggle switches respond within `120ms` using `ease-out`, while progress bars and view transitions settle smoothly without decorative looping.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, factual, and reassuring—like a well-kept home maintenance logbook. Never pushy, never promotional.
- **Capitalisation:** Sentence case for body copy, status descriptions, and notes; concise Title Case for screen titles, appliance names, and primary CTAs; uppercase micro-label (`BY URBAN COMPANY`) only for the brand sub-tag.
- **Numbers & dates:** Always use `tabular-nums` for dates, countdowns, durations, and prices (`₹599`, `16 days left`, `Dec 27`, `45 to 60 mins`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`

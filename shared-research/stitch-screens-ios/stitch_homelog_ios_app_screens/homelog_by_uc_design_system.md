---
name: "HomeLog by UC"
description: "Native iOS design system for HomeLog by Urban Company, matching Urban Company's crisp white-surface, 8px divider-band, and Jet Black / Royal Indigo visual language."
---

## Overview

HomeLog by UC is a private post-service home diary and upkeep timing experience embedded inside the Urban Company iOS app. The interface feels calm, trustworthy, and matter-of-fact: pure white content sections separated by 8px light-gray divider bands, crisp 1px hairline list rows with right chevrons, Jet Black primary actions, Royal Indigo accents for active follow-up windows, and Emerald status pills for healthy appliances that do not need service yet.

## Colors

The palette is strictly light-mode, matching the Urban Company iOS app. Pure `#FFFFFF` surfaces carry all content, separated by `#F5F5F7` 8px bands and `#EBEBED` 1px hairlines. Jet Black (`#0F0F0F`) anchors primary typography and primary CTAs. Royal Indigo (`#6E42E5`) highlights Help pills, HomeLog accents, and open follow-up windows. Emerald (`#16A34A` / `#ECFDF5`) communicates "Healthy: No Service Needed Yet" with zero promotional urgency.

```yaml
colors:
  primary: "#0F0F0F"
  on-primary: "#FFFFFF"
  accent: "#6E42E5"
  on-accent: "#FFFFFF"
  accent-soft: "#F5EEFF"
  on-accent-soft: "#370095"
  surface: "#FFFFFF"
  on-surface: "#0F0F0F"
  on-surface-muted: "#5F5E5E"
  surface-band: "#F5F5F7"
  hairline: "#EBEBED"
  healthy: "#16A34A"
  on-healthy: "#272727"
  healthy-surface: "#ECFDF5"
  on-healthy-surface: "#166534"
```

## Typography

A clean sans-serif hierarchy pairs **Wix Madefor Display** for crisp section titles and screen headers with **Instrument Sans** for body copy, list rows, and form controls, plus **Red Hat Mono** for dates, durations, and calendar check codes.

```yaml
typography:
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column layout (`390px` iOS viewport) with `16px` horizontal page padding. Major sections sit on full-bleed `#FFFFFF` bands separated by `8px` `#F5F5F7` horizontal divider bands rather than nested cards inside cards. List rows use `1px solid #EBEBED` bottom hairlines and `14px` vertical padding.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  band: 8px
```

## Elevation & Depth

Flat, native iOS hierarchy without drop shadows on content cards. Depth is communicated exclusively through `#F5F5F7` 8px section divider bands, `#EBEBED` 1px hairline borders, and dimmed `#0F0F0F` backdrops behind bottom sheets (Screen 3).

## Shapes

Crisp, understated radii matching the Urban Company iOS app: `8px` for inputs, service icon tiles, and Help pills; `10px` for primary buttons and status banners; `16px` top corners for bottom sheets; and `9999px` for status pills, toggles, and segment pills.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  sheet: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and calm. Tap states settle in `100ms`, and bottom sheets enter smoothly over `220ms` with standard deceleration. Nothing pulses, bounces, or loops.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  sheet-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone**: Calm, private, factual, non-promotional. Zero urgency, zero discounts, zero auto-booking, zero em-dashes (`—`). Use hyphens (`-`) or colons (`:`) instead of em-dashes everywhere.
- **Capitalisation**: Sentence case for descriptions and notes; concise title case for service names and screen titles.
- **Terminology**: Always say "HomeLog", "home diary", "Follow-Up Window Open", and "Healthy: No Service Needed Yet". Never imply automatic booking or promotional offers.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`

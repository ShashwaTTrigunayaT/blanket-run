---
name: "Blanket Run"
description: "Warm, high-clarity civic coordination system for student-led winter blanket, jacket, and food drives in India."
---

## Overview

Blanket Run coordinates winter relief drives run by student volunteers in India for people and street animals. The interface is built for speed, trust, and clarity under cold-weather field conditions: warm cream paper (`#FAF7F2`) reduces glare at night, crisp white cards (`#FFFFFF`) organize pickup details cleanly, and burnt-orange primary actions (`#D9570B`) guide volunteers to claim and complete deliveries in under 30 seconds.

The visual language is **Warm Civic Utility**: plain-spoken, high-contrast, touch-friendly (48px minimum tap targets), and bilingual-ready for English and Hindi (`Noto Sans`). Status and urgency are always communicated through both an icon and a text label—never color alone.

## Colors

The palette pairs warm off-white surfaces with deep navy ink (`#14213D`) for maximum legibility, burnt orange (`#D9570B`) for primary actions, and semantic urgency/status tones (`#B3261E` High/Error, `#8A5A00` Medium, `#1B7F4D` Success, `#5C677D` Low/Secondary).

```yaml
colors:
  background: "#FAF7F2"
  on-background: "#14213D"
  surface: "#FFFFFF"
  on-surface: "#14213D"
  surface-subtle: "#F3F0EB"
  on-surface-variant: "#5C677D"
  primary: "#D9570B"
  on-primary: "#171717"
  primary-tint: "#FFEDE7"
  on-primary-tint: "#7D2D00"
  success: "#1B7F4D"
  on-success: "#FFFFFF"
  success-tint: "#E7F5EE"
  error: "#B3261E"
  on-error: "#FFFFFF"
  error-tint: "#FDECEA"
  warning: "#8A5A00"
  on-warning: "#FFFFFF"
  warning-tint: "#FFF5DB"
  border: "#E5DED3"
  outline: "#5C677D"
```

## Typography

**Noto Sans** is used across all roles for clean Latin and Devanagari (Hindi) rendering. Sizes stay compact and scannable on 390px mobile viewports and scale comfortably to desktop.

```yaml
typography:
  title-lg:
    fontFamily: "Noto Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  section-md:
    fontFamily: "Noto Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
  body-md:
    fontFamily: "Noto Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  label-lg:
    fontFamily: "Noto Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  small-sm:
    fontFamily: "Noto Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  badge-sm:
    fontFamily: "Noto Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Mobile screens use a single-column fluid layout at `390px` width with `16px` horizontal page padding and `12px`–`16px` vertical rhythm between cards. Interactive controls (buttons, inputs, bottom nav items, filter chips) maintain a minimum `48px` height (`min-h-[48px]`) for reliable one-handed use.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  page: 16px
```

## Elevation & Depth

Cards sit on the `#FAF7F2` canvas with `#FFFFFF` fill, a `1px` `#E5DED3` border, and a light ambient shadow (`0 1px 3px rgba(20, 33, 61, 0.06)`). Bottom sheets and floating action buttons use a slightly stronger elevation shadow to separate from scrolling lists. No backdrop blur or heavy drop shadows.

## Shapes

Cards use `12px` corners (`rounded-card`), buttons and inputs use `8px` corners (`rounded-button`), and badges/chips use pill (`9999px`) or `8px` corners.

```yaml
rounded:
  sm: 4px
  button: 8px
  card: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated—interactive feedback lands in `100ms`, and bottom sheets enter in `220ms` with ease-out deceleration.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Short, plain, friendly English (and natural Hindi). No buzzwords, no stock photos of people, invented names only.
- **Urgency & Status:** Always show the word and an outline icon (e.g., `HIGH` + warning icon, `MEDIUM` + schedule/priority icon, `LOW` + info/arrow icon), never color alone.
- **Navigation:** Simple outline icons (`Material Symbols Outlined`), always paired with a text label in navigation.
- **Actions:** Verb-first labels (`Claim`, `Join team`, `Mark collected`, `Send for approval`), minimum 48px tap height.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

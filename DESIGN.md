---
name: .NET Interview Prep
description: A calm study tool for .NET interviews, built for reading on a laptop and quick practice on a phone.
colors:
  ink: "#18181b"
  ink-soft: "#3f3f46"
  muted: "#5f5f68"
  page: "#f7f7f8"
  surface: "#ffffff"
  subtle: "#f4f4f5"
  line: "#e4e4e7"
  line-strong: "#d4d4d8"
  accent: "#1d4ed8"
  accent-deep: "#1e40af"
  accent-wash: "#eff6ff"
  learned: "#15803d"
  level-basic: "#16a34a"
  level-intermediate: "#d97706"
  level-advanced: "#dc2626"
  code-bg: "#18181b"
typography:
  display:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 4.5vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  small:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.8125rem"
  code:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
rounded:
  sm: "8px"
  md: "12px"
  sheet: "20px"
  reel: "24px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "36px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
  topic-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    padding: "14px 18px"
  short-answer:
    backgroundColor: "{colors.accent-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  code-block:
    backgroundColor: "{colors.code-bg}"
    textColor: "#e4e4e7"
    rounded: "{rounded.md}"
---

# Design

## Overview

A quiet study desk. The content is the product, so the interface stays neutral, flat and predictable, and the one blue accent marks what you can act on. Nothing decorates for its own sake: no gradients, glows, glass, eyebrows, stat heroes or icon card grids. The mode is Read on topic pages and Operate in Reel mode and search.

## Colors

Zinc neutrals carry everything. `accent` (a confident royal blue) is the only brand color and marks links, focus rings, the primary button and the selected state. `accent-wash` tints the short answer and a linked question. The three level colors appear only as small dots next to counts, never as text. Each topic has its own badge color, chosen so white text on it reaches at least 4.5:1. All body text reaches 4.5:1 on `page`, `surface` and `subtle`.

## Typography

IBM Plex Sans for all interface and reading text, IBM Plex Mono only for code and keyboard keys. Six step scale from tokens `--fs-xs` to `--fs-2xl`. Weights are 400, 500 and 600, with 700 only on topic badges. Answers keep a 72ch measure. Headings use balanced wrapping, paragraphs use pretty wrapping, and numbers that line up use tabular figures.

## Layout

Single centered container, 1160px wide. The home page is a hero, then one bordered list per topic group, each row showing badge, title, blurb, level counts and progress. Topic pages use a 230px sticky topic nav beside the question list, and the nav becomes a horizontal scroller under 800px. Reel mode is a full screen scroll snap feed.

## Elevation & Depth

Flat. Surfaces separate by 1px borders, never by a border plus a wide shadow. Shadows appear only on layers that float above content: the search dialog, the filter sheet, toasts and the round reel action buttons. Headers are solid, with no blur.

## Shapes

8px radius on controls, 12px on lists and code, 20px on sheets, 24px on the reel card, pills for chips and counts. Topic badges are rounded squares at 28 percent.

## Components

Buttons are white with a 1px border and shrink to 97 percent on press. The primary button is solid accent. Topic rows tint on hover and their title turns accent. Questions are native details elements that expand smoothly where supported. The short answer sits in an accent wash box at the top of each answer. Every control has hover, focus visible, active and disabled states. Loading uses a skeleton and a thin top bar. Empty search and the end of a reel feed have their own screens. The 404 and error pages offer search and a way back.

## Do's and Don'ts

- Do keep one accent. Do let the question text lead.
- Do give motion a job and a reduced motion fade.
- Don't add gradients, glows, glass, side bars on boxes, eyebrows above headings, stat heroes or same size icon cards.
- Don't use monospace outside code and keys.
- Don't put gray text on colored backgrounds.

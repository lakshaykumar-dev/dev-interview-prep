# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mid level .NET developers, roughly 1 to 6 years in, preparing to switch jobs. They study on both devices. On a phone they run short sessions in Reel mode, one question at a time. On a laptop they read deeper before an interview, topic by topic.

## Product Purpose

A free interview prep site for .NET full stack developers. Each topic runs from Basic to Advanced with a short answer to lead with, a fuller explanation and code where it helps. Success means a developer walks into an interview able to answer out loud, not just recognise the answer.

## Positioning

Plain language answers written to be said out loud, covering the whole .NET full stack (C#, ASP.NET Core, EF Core, Angular, React, SQL, cloud, system design, coding problems and interview skills) in one place, with a swipeable Reel mode for practice on the phone.

## Operating Context

Commutes and short breaks on a phone, focused study at a desk on a laptop, often on slow or flaky internet. Users mark questions as learned and come back over days or weeks.

## Capabilities and Constraints

- Topic pages with level filters, search inside a topic and across all topics (Ctrl K), collapse all, hide learned.
- Reel mode with full screen swipe, saved position per topic and level, start over, share.
- Progress is stored in localStorage on the device.
- Installable PWA with offline caching and a fallback for slow networks.
- Next.js 16 App Router, plain CSS (no Tailwind), static pages, deployed on Vercel at interview-dotnet.vercel.app.

## Brand Commitments

- Free, with no login and no account. Progress never leaves the device. Do not add sign in, tracking of answers or paid gates.
- Name ".NET Interview Prep".

## Evidence on Hand

Question content lives in `content/*.ts`. There are no testimonials, user counts or reviews, and none should be invented.

## Product Principles

- Answer first. Every question leads with the line a candidate should say.
- Works anywhere. Fast on a phone over a slow connection, readable on a laptop.
- Nothing stands between the user and the content. No sign up, no paywall, no pop ups.
- Progress belongs to the user and stays on their device.

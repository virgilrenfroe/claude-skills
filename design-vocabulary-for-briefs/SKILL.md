---
name: design-vocabulary-for-briefs
description: "Use when writing or reviewing a brief, prompt, or feedback for any visual, motion, interaction, or app-UX work (labs, sites, desks, studios) so the ask names the exact effect instead of \"make it look better.\""
---
# Design vocabulary for briefs

Name the exact effect you want. Pick the few terms that fit the subject and goal; never stack effects for their own sake. Each term below gets a short meaning so a builder and a reviewer read it the same way.

## How to use
1. Before briefing, pick 2–6 terms from the lists below that serve the lesson, page, or screen.
2. In the brief, write the term plus what it should do here ("staggered animation: the three gears enter one after another, 80 ms apart").
3. In review, check each named term against the build and say which landed and which didn't.
4. Keep the existing house look of the product; vocabulary sharpens the ask, it doesn't license a new style.

## Feel and timing (core set)
- Coyote time: a short grace window so a slightly late input still counts.
- Hitstop: a brief freeze on impact so a hit or click feels weighty.
- Impact frame: one strong, held frame that marks the key moment.
- Perceived latency: how fast it feels, which you can improve with instant feedback even when work takes time.
- Optimistic UI: show the result right away and reconcile with the server after.
- Graceful degradation: still useful when WebGL, motion, or the network fails.
- Progressive disclosure: show the simple layer first and reveal detail on demand.
- Information scent: labels and previews that tell people where a click leads.
- Liveness: the screen shows it is working and current.

## Visual styles
Bento grid (card tiles), glassmorphism (frosted glass), neumorphism (soft embossed), claymorphism (clay-like 3D), neobrutalism (bold borders, hard shadows), mesh gradient, aurora gradient, film grain, halftone (retro dots), duotone (two-tone images).

## Lighting and texture
Glow, inner shadow (recessed), layered shadows, ambient shadow, backdrop blur, spotlight (cursor-lit), gradient border, specular highlight (surface reflection), chromatic aberration (color fringing), liquid glass (refractive glass).

## Animation
Staggered animation (one after another), spring animation (elastic), easing (natural speed-up and slow-down), fade in, slide in, scale, morphing (shape to shape), shared element transition (an item carries across views), FLIP animation (smooth layout change), overshoot (passes the target then settles), hitstop, impact frame.

## Pointer and touch
Magnetic button, 3D tilt, hover reveal, hover lift, cursor trail, custom cursor, image magnifier, ripple on click, particle trail, cursor-following gradient, long press, swipe actions, rubber banding (elastic edge), drag and drop.

## Scrolling
Parallax, scroll reveal, scroll snap, scroll-driven animation, sticky scroll (pinned section), horizontal scroll, scroll progress bar, scroll scrubbing (scroll controls playback), scrollytelling (a story told as you scroll), infinite scroll.

## Typography
Kinetic typography, typewriter effect, text scramble, gradient text, text reveal (masked), text marquee, count-up numbers, variable font animation, text stroke (outlined), glitch.

## Layout
Masonry grid, split screen, asymmetric layout, hero section, sticky navigation, responsive grid, floating action button, bottom sheet, drawer (side panel), lightbox.

## App UX patterns
Command palette, autocomplete, debounce (wait for the pause before acting), inline editing, undo, optimistic UI, progressive disclosure, perceived latency.

## Good fits by kind of work
- Interactive science and engineering lessons: scrollytelling, scroll scrubbing, shared element transition, staggered animation, specular highlight, impact frame, progressive disclosure, graceful degradation.
- Business desks and office apps: command palette, inline editing, undo, optimistic UI, autocomplete, bottom sheet on phones, perceived latency.
- Landing pages: hero section, scroll reveal, count-up numbers, information scent.

## Don'ts
- Don't call this "vibe coding" in any copy.
- Don't use an effect that fights readability, accessibility, or reduced-motion settings.
- Don't add effects the brief didn't name.

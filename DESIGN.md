# Design Brief

## Direction

CyraSense — premium women's health companion with intelligent cycle tracking, empathetic guidance, and personalized wellness insights.

## Tone

Refined, warm femininity inspired by luxury wellness brands. Never clinical, always emotionally intelligent and accessible. Soft rose gradients on primary actions; lavender for ovulation; sage for fertile windows.

## Differentiation

Phase-aware color coding (menstrual→red, follicular→rose, ovulation→purple, luteal→sage) transforms abstract cycle data into instantly recognizable visual language, making patterns scannable at a glance.

## Color Palette

| Token | OKLCH | Hex | Role |
|-------|-------|-----|------|
| background | 0.982 0.028 57 | #FDF2E9 | Warm beige base, inviting + fatigue-reducing |
| foreground | 0.178 0.038 12 | #2B2520 | Charcoal text, high contrast (AA+) |
| primary | 0.722 0.182 5 | #F9A8D4 | Soft rose, CTAs + follicular phase |
| accent | 0.548 0.218 28 | #E11D48 | Deep rose, menstrual phase + destructive |
| secondary | 0.922 0.078 20 | #FBCFE8 | Blush pink, soft backgrounds |
| card | 0.992 0.015 50 | #FFFFFF | Near-white, elevated surfaces |
| chart-2 | 0.758 0.128 284 | #C4B5FD | Lavender, ovulation insights |
| chart-3 | 0.828 0.158 136 | #86EFAC | Sage green, fertile window + positive states |

## Typography

- Display: Space Grotesk 600–700 — page titles, phase labels, high-emphasis headers (28–42px, lh 1.2)
- Body: Inter 400–500 — body text, descriptions, form labels (14–16px, lh 1.5)
- Mono: JetBrains Mono 400 — data, cycle counts, technical info (12–14px, lh 1.4)

## Elevation & Depth

Three-layer surface hierarchy: base (beige background), mid (white cards with `card-elevated` 2px shadow), elevated (floating actions with `card-premium` 4px shadow + gradient fill). Bottom nav floats via backdrop blur + semi-transparent background.

## Structural Zones

| Zone | Background | Border | Notes |
|------|-----------|--------|-------|
| Header | Beige gradient to blush | Bottom border, subtle | Always accessible, anchors top |
| Content Sections | Alternates: white cards + muted/30% backgrounds | Subtle border or none | Card + space pattern reduces monotony |
| Floating Nav | Backdrop blur (12px) + semi-transparent beige | Top border, 50% opacity | Fixed/sticky, z-high, always visible |
| CTA Buttons | Rose→blush gradient (`.gradient-rose`) | None | Never plain, always optimistic |
| Background | Soft beige with subtle warm tint | None | Gradients to blush in corners (optional) |

## Spacing & Rhythm

4px base unit throughout. Card padding 20px (5 units). Section gaps 24px (6 units). Touch targets ≥44px (11 units). Phase chips 12px H × 6px V. Generous whitespace supports visual hierarchy and breathing room.

## Component Patterns

- **Buttons**: `.gradient-rose` fill, `rounded-lg`, hover scale 1.02, active scale 0.98 + opacity 0.9
- **Cards**: `bg-card`, `border-border`, `card-elevated` shadow, 20px padding
- **Inputs**: `bg-input` (beige), `border-input`, focus `ring-primary` + outline
- **Mood Selector**: Circular toggle, default `bg-secondary`, active `bg-primary` + white text
- **Symptom Chips**: Multi-select, default `bg-secondary`, active `bg-primary`
- **Calendar Dates**: Period `period-highlight` (red), ovulation `phase-ovulation-bg` (purple), fertile `fertile-highlight` (green)
- **Phase Chip**: Inline label, rounded-full, phase-specific background, white text

## Motion

- Entrance: `animate-fade-in-up` (0.4s ease-out) on cards, modals, page transitions
- Quick: `animate-fade-in` (0.3s ease-out) on toggles, UI state changes
- Slide: `animate-slide-in` (0.3s ease-out) on drawers, sidebars
- Hover: Scale 1.02, `transition-smooth` (0.3s cubic-bezier)
- Respects `prefers-reduced-motion`: all animations disabled if user sets preference

## Constraints

- **No raw colors**: All colors via `oklch(var(--token))`; no hex, rgb, or arbitrary Tailwind color classes
- **No arbitrary spacing**: Use Tailwind scale (4, 6, 8, 12, 16, 20, 24px) exclusively
- **AA+ Contrast**: All foreground-on-background pairs exceed WCAG AA minimum
- **Single Shadow System**: Only `.card-elevated` (2px offset) and `.card-premium` (4px offset) permitted; no bloom, glow, or neon
- **Font Weights**: Display 600–700 only; Body 400–500; Mono 400 only
- **Rounded Corners**: 16px default (`rounded-lg`), rarely 0 or 24px; never arbitrary radius values
- **Light Theme Only**: No dark mode; premium aesthetic relies on warm substrate + high contrast

## Signature Detail

**Phase-coded visual system** — each cycle phase (menstrual, follicular, ovulation, luteal) mapped to a distinct color (red, rose, purple, sage) in calendar, charts, and phase cards. Users intuitively recognize patterns without reading labels — a signature design choice that elevates health tracking from clinical to human-centered.

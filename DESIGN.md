# CyraSense Design System

## Aesthetic Direction
Premium women's health companion—warm, empathetic, intelligent. Refined femininity inspired by luxury wellness brands. Never clinical or robotic. Soft rose/pink gradients on CTAs; lavender for ovulation insight; sage green for fertile windows. Clean sans-serif typography with generous rounded corners.

## Color Palette (OKLCH)

| Name | Token | OKLCH | Hex | Usage |
|------|-------|-------|-----|-------|
| Primary Rose | `--primary` | 0.72 0.18 0 | #F9A8D4 | Buttons, primary actions, phase highlights |
| Deep Rose | `--accent` | 0.55 0.22 25 | #E11D48 | Destructive, menstrual phase, high emphasis |
| Lavender | `--chart-2` | 0.75 0.12 284 | #C4B5FD | Ovulation insight, secondary actions |
| Sage Green | `--chart-3` | 0.82 0.15 136 | #86EFAC | Fertile window, positive states |
| Blush Pink | `--secondary` | 0.92 0.08 12 | #FBCFE8 | Secondary cards, soft backgrounds |
| Warm Beige | `--background` | 0.98 0.03 60 | #FDF2E9 | Main background, neutral surface |
| Charcoal | `--foreground` | 0.18 0.04 15 | #2B2520 | Primary text, high contrast |
| Border | `--border` | 0.92 0.04 50 | #E8DDD3 | Subtle dividers, card edges |

## Typography

| Layer | Font | Weight | Size | Line Height | Usage |
|-------|------|--------|------|-------------|-------|
| Display | Space Grotesk | 600–700 | 28–42px | 1.2 | Headers, page titles, phase labels |
| Body | Inter | 400–500 | 14–16px | 1.5 | Body text, form inputs, descriptions |
| Mono | JetBrains Mono | 400 | 12–14px | 1.4 | Data, cycle numbers, technical info |

## Structural Zones

| Zone | Background | Border | Shadow | Depth |
|------|-----------|--------|--------|-------|
| Header/Navigation | `bg-background` gradient to blush | `border-border` bottom | None | Surface level |
| Content Cards | `bg-card` white/off-white | `border-border` subtle | `card-elevated` (2px offset) | +1 layer |
| Floating Actions | `gradient-rose` (rose→blush) | None | `card-premium` (4px offset) | +2 layers |
| Bottom Nav | `bottom-nav-blur` (12px backdrop) | `border-border/50` top | Subtle filter blur | Floating |
| Backgrounds | Gradient beige→blush | None | None | Base |

## Spacing & Rhythm

- Base unit: 4px (Tailwind default)
- Card padding: 20px (5 units)
- Section gap: 24px (6 units)
- Touch target min: 44px (11 units)
- Phase chip padding: 12px horizontal, 6px vertical

## Phase Color System

| Phase | Background | Border | Text | Hue |
|-------|-----------|--------|------|-----|
| **Menstrual** | `phase-menstrual-bg` | `phase-menstrual-border` | `text-accent` | Deep rose (25°) |
| **Follicular** | `phase-follicular-bg` | `phase-follicular-border` | `text-primary` | Rose (0°) |
| **Ovulation** | `phase-ovulation-bg` | `phase-ovulation-border` | `text-accent` | Lavender (284°) |
| **Luteal** | `phase-luteal-bg` | `phase-luteal-border` | `text-foreground` | Earth (80°) |
| **Fertile Window** | `fertile-highlight` | — | `text-accent` | Sage (136°) |
| **Period Days** | `period-highlight` | — | `text-foreground` | Deep rose (25°) |

## Component Patterns

- **Buttons**: Rose gradient (`.gradient-rose`) with rounded-lg; hover darkens accent; active reduces opacity
- **Cards**: White bg, border-border, `card-elevated` shadow; phase cards use theme-specific gradient
- **Input Fields**: `bg-input` (beige), `border-input`, focus ring `ring-primary` (rose)
- **Sliders & Ranges**: Thumb `bg-primary` rose, track `bg-muted` beige; labeled with phase color
- **Mood Selector**: Circular buttons, toggle to `bg-primary` + `text-white` when active
- **Symptom Chips**: Multi-select, `bg-secondary` default, active = `bg-primary`; clinical naming only
- **Calendar Dates**: Period days = `period-highlight`, ovulation = `phase-ovulation-bg`, fertile = `fertile-highlight`
- **Phase Chip**: Inline label, `px-3 py-1.5`, theme color bg, white text, rounded-full
- **Floating Button** (Chatbot): `gradient-rose`, icon centered, `card-premium` shadow, hover scale 1.05

## Motion & Interaction

- **Entrance**: `animate-fade-in-up` (0.4s ease-out) for cards, modals, page transitions
- **Quick Fade**: `animate-fade-in` (0.3s ease-out) for UI elements, toggles
- **Slide In**: `animate-slide-in` (0.3s ease-out) for sidebar, drawers from left
- **Hover**: Slight scale (1.02) on interactive elements; `transition-smooth` (0.3s cubic-bezier)
- **Active State**: Scale 0.98 (press), opacity 0.9 on buttons
- **Respects prefers-reduced-motion**: All animations disabled if user preference set

## Responsive Design

- **Mobile-first** (320px min-width)
- **sm**: 640px (tablet)
- **md**: 768px (small desktop)
- **lg**: 1024px (desktop)
- **2xl**: 1400px (large desktop)
- Bottom nav fixed on mobile, becomes sidebar on `md:`+
- Calendar grid: 1 column mobile → 2 cols `sm:` → 3 cols `md:` → 4 cols `lg:`

## Light Mode Only
App operates in light theme with warm beige substrate, rose accents, and phase-aware color coding. No dark mode implemented—premium aesthetic relies on soft gradients and high contrast against warm background.

## Signature Details

1. **Gradient Rose CTAs**: Primary buttons use rose→blush gradient, unique to health domain
2. **Phase-Coded Calendar**: Period (red), ovulation (purple), fertile (green)—visual scannability
3. **Warm Beige Base**: Inviting, premium feel vs. cold white; reduces visual fatigue
4. **Generous Rounded Corners** (16px): Softness + modern accessibility
5. **Bottom Floating Nav**: Anchors interface; always accessible without scroll
6. **Lavender Accents**: Ovulation insights highlighted separately, educational visual cue
7. **No Clinical Sterility**: Emotionally intelligent language, warm shadows, human-centered spacing

## Constraints & Quality Rules

- **No raw colors**: All colors via CSS custom properties (`oklch(var(--token))`)
- **No arbitrary classes**: Use semantic theme utilities only
- **AA+ Contrast**: All text meets WCAG AA minimum on both backgrounds
- **Consistent Shadows**: Only `.card-elevated` and `.card-premium` defined; no other drop shadows
- **Font Weights**: Display 600–700 only; Body 400–500; Mono 400
- **Animation Timing**: All transitions use `cubic-bezier(0.4, 0, 0.2, 1)` (standard ease)
- **Touch Targets**: All interactive elements ≥44px height minimum
- **Card Padding**: Consistent 20px padding across all card surfaces

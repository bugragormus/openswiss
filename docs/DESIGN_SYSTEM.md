# Design System — OpenSwiss

Inspired by **Swiss International Typographic Style** and aligned with `bugragormus.dev`, `taketrace.bugragormus.dev`, and `indistock.bugragormus.dev`. Calm, crisp, legible, zero visual noise.

## Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F7F7F5` | Primary page background (editorial Swiss paper) |
| `--bg-surface` | `#FFFFFF` | Cards, panels, active controls |
| `--bg-subtle` | `#EFEFEA` | Hover states, skeleton shimmer, chips |
| `--border-hairline` | `#E3E3DC` | 1px structural grid lines & dividers |
| `--border-strong` | `#C8C8BE` | Active focus border / map control frame |
| `--ink-primary` | `#111110` | Primary headlines & key metrics |
| `--ink-secondary` | `#5E5E58` | Labels, metadata, attribution |
| `--ink-muted` | `#8A8A82` | Disabled states, secondary axis ticks |
| `--accent-swiss` | `#D52B1E` | Swiss Signal Red (sparingly: active pin, route line, selected pill, live dot) |
| `--status-ok` | `#157347` | On-time transport, fresh data |
| `--status-warn` | `#B45309` | Delay > 0 min, stale cache fallback |

## Typography
- **UI & Labels:** `Geist`, system sans fallback.
- **Metrics, Coordinates, Timestamps, Elevations:** `Geist Mono` with `font-variant-numeric: tabular-nums`.
- **Editorial Accent Titles:** `Instrument Serif` (used sparingly for the featured route/location name).

## Layout & 9:16 Vertical Video Readability
- **Desktop (`≥ 1024px`):** Split workspace — sticky top hairline bar (`56px`), left/top interactive `swisstopo` map occupying ~58–62% width, right telemetry column (`420px–460px`) with crisp Swiss-grid cards (weather, intraday trend, elevation profile, transit departures).
- **Mobile (`390×844`):** Stacked vertical flow optimized for short-form Reels/Shorts/TikTok demos:
  1. Compact single-row header (`OpenSwiss` + Search + `EN/TR`)
  2. Horizontal pill strip of curated alpine routes
  3. High-contrast interactive `swisstopo` map (`~44vh`–`360px` tall)
  4. Hero metric row (Temperature, Elevation, Wind, Precipitation) in large tabular numerals
  5. Elevation profile chart, intraday weather trend, and next departures stacked cleanly with `16px` padding.

## What Is Explicitly Forbidden
- Purple/pink/cyan SaaS gradients
- Heavy glassmorphism (`backdrop-blur` soup) or glowing neon borders
- Decorative emojis in place of clean `lucide-react` strokes
- Unlabeled charts or low-contrast grey-on-grey text

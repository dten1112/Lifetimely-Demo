# Design Guidelines for Business Metrics Dashboard

## Design Approach
**Reference-Based Approach**: Following Lifetimely's professional SaaS dashboard aesthetic with clean data visualization and enterprise-grade UI patterns.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Background: 216 25% 8% (dark charcoal)
- Surface: 216 20% 12% (elevated dark surface)
- Text Primary: 0 0% 95% (near white)
- Text Secondary: 0 0% 70% (muted gray)

**Chart Colors:**
- Total Sales: 180 85% 60% (cyan)
- Marketing: 220 85% 65% (blue)
- COGS: 280 85% 65% (purple)
- Net Profit: 320 85% 65% (pink)

**Accent Colors:**
- Success: 142 70% 50% (green for positive changes)
- Danger: 0 70% 60% (red for negative changes)
- Warning: 45 90% 55% (amber for neutral)

### B. Typography
- **Primary Font**: Inter via Google Fonts CDN
- **Headings**: font-semibold, text-lg to text-2xl
- **Body**: font-medium, text-sm to text-base
- **Metrics**: font-bold, text-xl to text-3xl for large numbers
- **Labels**: font-medium, text-xs uppercase tracking-wide

### C. Layout System
**Spacing**: Use Tailwind units 2, 4, 6, 8, 12 consistently
- Micro spacing: p-2, gap-2
- Standard spacing: p-4, m-4, gap-4
- Section spacing: p-6, mb-8
- Large spacing: p-8, gap-12

### D. Component Library

**Password Screen:**
- Centered modal with dark background overlay
- Clean input field with subtle border
- Single CTA button with cyan accent

**Navigation:**
- Top header with time period selector tabs
- Active state with cyan accent underline
- Hover states with subtle gray background

**Metric Cards:**
- Dark surface background with subtle border
- Large metric numbers with color-coded percentage changes
- Icon indicators for trend direction
- Consistent padding p-6

**Chart Container:**
- Elevated surface with rounded corners
- Chart legend with colored indicators
- Interactive hover tooltips with dark background
- Responsive height based on viewport

**Data Table:**
- Alternating row backgrounds for readability
- Expandable sections with chevron icons
- Right-aligned numeric data
- Sticky header for long tables

### E. Visual Treatments

**Gradients:**
- Subtle gradients on metric cards from surface color to slightly lighter
- Chart backgrounds with minimal gradient overlay

**Interactive States:**
- Hover: Subtle brightness increase (brightness-110)
- Active: Scale down slightly (scale-95)
- Focus: Cyan ring with ring-2 ring-cyan-500

**Auto-refresh Indicator:**
- Small dot indicator in top corner
- Pulse animation during data fetch
- Success/error states with appropriate colors

## Key Design Principles

1. **Data Clarity**: Numbers are the hero - use generous whitespace and clear hierarchy
2. **Professional Aesthetic**: Dark theme with high contrast for extended viewing
3. **Consistent Interactions**: Uniform hover states and loading indicators
4. **Responsive Design**: Graceful degradation on smaller screens with stacked layouts
5. **Performance**: Minimal animations, focus on smooth data updates

## Images
No hero images required. This is a utility-focused dashboard where data visualization charts and metric displays are the primary visual elements.
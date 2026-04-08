# 📅 Wall Calendar — Interactive React Component

A polished, interactive wall calendar component built with React + Vite, inspired by the aesthetic of a physical desk/wall calendar.

live link : https://take-uforward-swe-summer-intern-tas.vercel.app/

## ✨ Features

### Core
- **Wall Calendar Aesthetic** — Rich header art panel with procedurally generated SVG graphics that shift theme with each month (12 unique color palettes). Decorative binder rings along the top reinforce the physical calendar feel.
- **Day Range Selector** — Click a day to set the start date, click another to set the end date. Visual states for: start, end, in-between days, today, weekends, and holiday markers. Hover preview of the range before confirming the end date.
- **Integrated Notes** — Two note systems:
  - **Month Notes**: General memos pinned to the whole month
  - **Day Notes**: Notes attached to the selected start date
  - Notes appear as deletable chips and persist per session
- **Responsive Design**:
  - **Desktop (≥800px)**: Two-panel grid layout — calendar on the left, notes panel on the right, echoing a spread-open wall calendar
  - **Mobile (<800px)**: Stacked single-column layout, fully touch-friendly

### Bonus / Creative Extras
- **Page-flip animation** when navigating months (CSS 3D perspective)
- **12 monthly themes** — each month renders a unique gradient artwork + SVG background composition
- **Holiday markers** — dot indicators for US public holidays with tooltip
- **Notes badge** — small count bubble on days that have attached notes
- **Hover range preview** — see the range highlight before you click the second date
- **Paper texture background** — subtle CSS noise pattern gives the page a tactile feel

## 🚀 Running Locally

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/wall-calendar.git
cd wall-calendar

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview   # preview the built output locally
```

## 🏗 Architecture & Decisions

### Tech Stack
- **React 18** + **Vite** — fast iteration, no boilerplate overhead
- **Plain CSS** — no Tailwind or CSS-in-JS; keeps styling visible and reviewable
- **Google Fonts** (Playfair Display + DM Sans) — editorial pairing

### Component Structure

```
src/
├── components/
│   ├── WallCalendar.jsx   # Main component + CalendarArt + NoteChip sub-components
│   └── WallCalendar.css   # All styles, including responsive rules
├── App.jsx
├── main.jsx
└── index.css              # Global reset only
```

The entire calendar lives in one file intentionally — for a component of this scope, co-location of the art, grid, and notes keeps the code easy to follow without unnecessary indirection.

### State Management
All state lives in `WallCalendar` via `useState`:

| State | Purpose |
|---|---|
| `viewYear / viewMonth` | Currently displayed month |
| `startDate / endDate` | Selected date range |
| `hoverDate` | Live hover preview for range |
| `selecting` | Whether we're picking start or end |
| `notes` | Per-day notes (`{YYYY-M-D: string[]}`) |
| `monthNotes` | Per-month notes (`{YYYY-M: string[]}`) |
| `flipping / flipDir` | Controls the page-flip CSS animation |

### Data Persistence
Notes are held in React state for the session. For persistence across refreshes, the notes objects can be trivially synced to `localStorage` — a one-line addition to the state setters. This was left out of scope per the assessment's recommendation to keep things frontend-only.

## 📐 Responsive Breakpoints

| Viewport | Layout |
|---|---|
| ≥ 800px | 2-column grid: calendar (left) + notes panel (right) |
| < 800px | Single column, stacked |
| < 380px | Compact mode: smaller fonts, tighter padding |

## 🖼 Design Rationale

The design leans into a **refined editorial / stationery aesthetic** rather than a flat app UI. Key choices:
- Playfair Display for headings gives a printed-calendar typographic feel
- The art panel changes mood with the month, giving users a sense of time passing
- Binder rings are purely decorative but are the element that immediately reads as "wall calendar"
- The paper-texture background grounds the card in the physical world

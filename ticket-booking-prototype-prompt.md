# 🎟️ Ticket Booking Prototype — AI IDE Development Prompt

> **How to use:** Paste each section as a prompt into Cursor, Windsurf, or any AI IDE (Copilot, etc.).
> Start with the Project Setup prompt, then follow each phase in order.

---

## ✅ MASTER CONTEXT (Paste this first as a sticky note / README instruction)

```
I am building a ticket booking web prototype with an interactive venue seat map.
Users can visually select seats, see pricing, and "book" without any payment.
Tech stack: React + Vite, Tailwind CSS, plain SVG for the seat map, Zustand for state.
No backend needed — all data is mocked in JSON files.
No payment integration needed — clicking "Confirm Booking" just shows a confirmation screen.
Follow this plan phase by phase. Ask me before starting each new phase.
```

---

## 📁 PHASE 1 — Project Scaffold

### Prompt for Cursor / Windsurf:

```
Create a new React + Vite project with the following setup:

1. Initialize a Vite project called "ticketbook" using React + TypeScript template
2. Install dependencies:
   - tailwindcss, postcss, autoprefixer (configure tailwind.config.js)
   - zustand (state management)
   - lucide-react (icons)
   - clsx (conditional classnames)
3. Set up folder structure:
   src/
     components/       ← UI components
     pages/            ← Route-level pages
     store/            ← Zustand state
     data/             ← Mock JSON data
     types/            ← TypeScript interfaces
     assets/           ← Static files
4. Create a basic App.tsx with React Router (install react-router-dom v6) with these routes:
   - /           → EventListPage
   - /event/:id  → EventDetailPage (seat map)
   - /confirm    → ConfirmationPage
5. Add a clean dark-themed global CSS with a background color of #0a0a0f and accent color #e63946 (red).
   Use the font "Syne" from Google Fonts for headings and "DM Sans" for body text.
6. Create a Navbar component with the app logo "TICKETBOOK" and a "My Tickets" nav link.

Do not add any page content yet — just the scaffold, routing, and global styles.
```

---

## 📁 PHASE 2 — Mock Data

### Prompt:

```
Create the following mock data files in src/data/:

1. src/data/events.ts
   Export an array of 3 mock events, each with this TypeScript shape:
   {
     id: string
     name: string           // e.g. "Arctic Monkeys Live"
     venue: string          // e.g. "National Stadium, Dhaka"
     date: string           // e.g. "April 12, 2025"
     time: string           // e.g. "8:00 PM"
     imageUrl: string       // use a placeholder like https://picsum.photos/seed/{id}/800/400
     description: string
   }

2. src/data/seatMap.ts
   Export a venue layout object with this structure:
   {
     sections: Section[]
   }
   where Section = {
     id: string              // e.g. "A", "B", "VIP"
     label: string           // display name e.g. "VIP Front", "Section A"
     color: string           // hex color for this section e.g. "#e63946"
     pricePerSeat: number    // e.g. 5000 (in BDT taka)
     rows: Row[]
   }
   where Row = {
     id: string              // e.g. "A1", "A2"
     seats: Seat[]
   }
   where Seat = {
     id: string              // unique e.g. "A-1-5"
     number: number
     status: "available" | "booked" | "selected"
   }

   Create 3 sections:
   - VIP (2 rows × 8 seats, price: 8000 BDT, color: #FFD700)
   - Section A (4 rows × 12 seats, price: 3500 BDT, color: #e63946)
   - Section B (4 rows × 14 seats, price: 2000 BDT, color: #4361ee)

   Pre-mark about 30% of seats as "booked" randomly.

3. src/types/index.ts
   Export all TypeScript interfaces used above (Event, Section, Row, Seat, SeatStatus).
```

---

## 📁 PHASE 3 — Zustand State Store

### Prompt:

```
Create src/store/bookingStore.ts using Zustand.

The store should manage:
- selectedSeats: Seat[]           ← seats the user has clicked/selected
- currentEventId: string | null

Actions to implement:
- selectSeat(seat: Seat): void    ← add seat to selectedSeats (max 8 seats allowed)
- deselectSeat(seatId: string): void  ← remove seat from selectedSeats
- clearSelection(): void
- setEvent(eventId: string): void

Also add a derived/computed value (selector):
- totalPrice: number              ← sum of pricePerSeat × count per section

Import and use the seatMap data from src/data/seatMap.ts to look up section prices.

Export the store as useBookingStore.
```

---

## 📁 PHASE 4 — Event List Page

### Prompt:

```
Build the EventListPage at src/pages/EventListPage.tsx.

Design requirements:
- Dark background (#0a0a0f), use Tailwind classes
- Page heading: "Upcoming Events" in Syne font, large, white
- Display the 3 events from src/data/events.ts as cards in a responsive grid (1 col mobile, 3 col desktop)
- Each card shows:
  - Event image (full-width top, rounded-t-xl)
  - Event name (bold, white)
  - Venue + Date + Time (muted text, small)
  - A red "Book Tickets →" button that navigates to /event/:id
- Cards should have a subtle hover scale effect (scale-[1.02]) and a glowing red border on hover
- Make it look premium and minimal — like a concert ticketing site

Import events from src/data/events.ts.
Use react-router-dom's useNavigate for the button.
```

---

## 📁 PHASE 5 — Seat Map Component (Core Feature)

### Prompt:

```
This is the most important component. Build src/components/SeatMap.tsx.

The SeatMap renders an interactive SVG seat map of the venue.

Requirements:

1. LAYOUT — SVG structure:
   - Use a <svg> element with viewBox="0 0 900 500", width="100%"
   - Draw a curved "STAGE" label at the top center of the SVG
     (use a <path> with an arc and a <textPath> following the arc)
   - Render each section as a labeled group
   - Layout sections in a fan/arc shape around the stage:
     VIP section: centered directly in front of stage (rows 1-2)
     Section A: left-center arc
     Section B: right-center arc
   - Draw a semi-circle dashed line around the seating area to represent the arena boundary

2. SEATS — For each seat in each row:
   - Render a <rect> or <circle> element, radius/size 10px, with 3px gap between seats
   - Color based on status:
       available  → use section color (with 70% opacity)
       booked     → #333333 (dark grey, not clickable)
       selected   → #ffffff (bright white, with glowing box-shadow effect using SVG filter)
   - On click: call selectSeat() or deselectSeat() from useBookingStore
   - Booked seats should have cursor: not-allowed and ignore clicks
   - Add a tooltip on hover showing: seat ID + price

3. SECTION LABELS:
   - Show section name and price in a badge above each section group

4. LEGEND:
   - Bottom of SVG: 3 legend items: Available / Selected / Booked with color squares

Props:
  interface SeatMapProps {
    onSeatClick?: (seat: Seat) => void
  }

Use the seatMap data from src/data/seatMap.ts.
Connect to useBookingStore for selected state.
Make seats update reactively when selected/deselected.
```

---

## 📁 PHASE 6 — Event Detail Page

### Prompt:

```
Build src/pages/EventDetailPage.tsx — the main booking page.

Layout (dark theme, full page):

TOP SECTION:
- Show event name, venue, date, time pulled from events data using useParams id
- A small breadcrumb: "Events → {Event Name}"

MIDDLE SECTION (two-column layout on desktop):
LEFT (60% width):
  - Render <SeatMap /> component
  - Below map: section color legend with prices

RIGHT (40% width) — Sticky booking panel:
  - Heading: "Your Selection"
  - List of selected seats showing: Seat ID, Section, Price each
  - A subtle divider
  - Total price in large bold text (in BDT ৳)
  - Max seats notice: "Max 8 seats per booking"
  - "Clear Selection" ghost button
  - Large red "Confirm Booking" button
    → Disabled if no seats selected
    → On click: navigate to /confirm (pass selected seats + event via Zustand store)

BOTTOM:
  - A note: "Seats are held for your session only. No payment required for this preview."

Make the right panel sticky on desktop (position: sticky, top: 24px).
Style everything with Tailwind. Keep the dark aesthetic consistent.
```

---

## 📁 PHASE 7 — Confirmation Page

### Prompt:

```
Build src/pages/ConfirmationPage.tsx — shown after clicking "Confirm Booking".

Design:
- Centered card layout on dark background
- Large animated checkmark icon at the top (use lucide-react CheckCircle2, animate it in with a CSS scale + opacity transition on mount)
- Heading: "Booking Confirmed!" in Syne font
- Subtext: "Your seats have been reserved successfully."

Booking summary card (white-bordered box):
  - Event name + date + venue
  - Table of booked seats: Seat ID | Section | Price
  - Total price row (bold)
  - A generated "Booking Reference" code (random alphanumeric, e.g. "TKT-4829XZ")

Buttons:
  - "Book More Tickets" → navigate to /
  - "Download Ticket (coming soon)" → disabled grey button

At the bottom:
  - Small text: "This is a prototype. No real tickets were issued."

Read data from useBookingStore. Call clearSelection() after the page mounts.
```

---

## 📁 PHASE 8 — Polish & Final Touches

### Prompt:

```
Apply final polish to the entire app:

1. PAGE TRANSITIONS:
   Add a simple fade-in animation on every page mount.
   Use a wrapper component <PageTransition> that applies:
   opacity: 0 → 1 and translateY: 8px → 0 over 300ms on mount.
   Wrap all pages in this component in App.tsx.

2. SEAT MAP IMPROVEMENTS:
   - Add a subtle SVG drop-shadow filter for selected seats (glowing white ring)
   - Add a zoom-in/zoom-out button pair below the seat map (use SVG viewBox transform to scale)
   - Add "Zoom in" and "Zoom out" buttons using lucide-react ZoomIn and ZoomOut icons

3. RESPONSIVENESS:
   - On mobile: the right sticky panel moves below the seat map
   - The seat map should scroll horizontally on small screens (overflow-x: auto wrapper)
   - Navbar becomes a hamburger on mobile

4. EMPTY STATES:
   - If no event found by ID → show a friendly "Event not found" message with a back button
   - If arriving at /confirm with no selected seats → redirect to /

5. SMALL DETAILS:
   - Add a seat count badge on the Navbar: "🎟 2 seats" that shows live selected count
   - Section price badges in the seat map should pulse subtly (CSS animation) when a seat in that section is selected
   - Booked seats should show a subtle X pattern (two diagonal lines inside the circle)

Do all of this carefully without breaking existing functionality.
Run through the full user flow manually and fix any bugs.
```

---

## 🗂️ FULL FILE STRUCTURE (Reference)

```
ticketbook/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── SeatMap.tsx
│   │   ├── SeatLegend.tsx
│   │   ├── BookingPanel.tsx
│   │   └── PageTransition.tsx
│   ├── data/
│   │   ├── events.ts
│   │   └── seatMap.ts
│   ├── pages/
│   │   ├── EventListPage.tsx
│   │   ├── EventDetailPage.tsx
│   │   └── ConfirmationPage.tsx
│   ├── store/
│   │   └── bookingStore.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## 🧪 USER FLOW TO TEST

After building, walk through this flow to verify everything works:

1. Open `/` → see 3 event cards
2. Click "Book Tickets" on any event → go to `/event/:id`
3. See the venue seat map rendered with sections, rows, and colored seats
4. Click 3–4 available seats → they turn white/selected
5. See the right panel update with seat list and total price
6. Click "Confirm Booking" → go to `/confirm`
7. See confirmation card with booking reference
8. Click "Book More Tickets" → go back to `/`

---

## ⚡ TIPS FOR CURSOR / WINDSURF

- Use **Cursor's Composer** (Ctrl+I) for multi-file generation (Phases 1–3)
- Use **inline chat** (Ctrl+K) for fixing specific bugs in a single file
- After each phase, ask: `"Review the code you just wrote and fix any TypeScript errors or missing imports"`
- If the SVG seat map looks wrong: `"The seats in Section B are overlapping. Recalculate the x/y positions so rows have 14 seats with 13px spacing and 16px gap between rows."`
- If Zustand state isn't reactive: `"Make sure the SeatMap component subscribes to the selectedSeats array using shallow equality from zustand"`

---

*Built for AI-assisted development. Each phase is self-contained and can be regenerated independently.*

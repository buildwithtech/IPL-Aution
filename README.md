# IPL Auction Pro — Interactive IPL Auction Simulator (Frontend)

**Tagline:** *"Build Your Dream Team. Bid Like a Champion."*

IPL Auction Pro is a responsive, interactive React + Vite + Tailwind CSS web application that simulates a professional IPL player auction. Users can select or configure an IPL franchise, scout an 82-player directory (66 real Indian players + 16 overseas stars), place validated bids against simulated rival AI franchises, track real-time purse deductions, manage squads, and inspect live Recharts analytics.

---

## Tech Stack

- **Frontend Framework:** React 18 + Vite
- **Styling:** Tailwind CSS (Dark Navy `#0B1220`, Secondary `#151F30`, Electric Purple `#7957FF`, Gold `#F5B942`)
- **Routing:** React Router v7
- **Icons:** Lucide React
- **Analytics Charts:** Recharts
- **Persistence:** Client-side Auction Engine with `localStorage` persistence and Web Crypto SHA-256 salted password hashing

---

## Features Implemented

- **Landing Page (`/`):** Stadium hero showcase, live war-room snapshot, features grid, and 4-step workflow.
- **Authentication (`/login`, `/register`, `/profile`):** Client-side registration, salted SHA-256 login, one-click demo account (`AuctionMaster`), editable profile, and logout.
- **Team Selection & Configurable Rules (`/teams`):** 10 sample IPL franchises with configurable initial purse, max squad size, max overseas cap, bid increment, and countdown timer.
- **Auction Dashboard (`/auction`):**
  - Left: Player profile card, avatar, role badge, nationality, base price, and demo career stats.
  - Center: Current highest bid, highest bidding team, countdown timer, Place Bid / Jump Bid / Hammer / Mark Unsold controls.
  - Right: Live franchise purse & squad composition standings (click any team to switch).
  - Bottom: Recent bidding history, upcoming players (load specific player), sold players, and unsold players (with re-queue support).
  - Includes an optional **Rival AI** auto-bidding toggle for interactive solo demonstrations.
- **Player Directory (`/players`):** Search and filter by role, Indian vs overseas, base price tier, and availability status, with a detailed player modal.
- **My Squad (`/squad`):** Players organized into Batsmen, Bowlers, All-rounders, and Wicketkeepers with Recharts role breakdown and squad strength score.
- **Budget Management (`/budget`):** Initial purse, total spent, remaining purse, average player cost, highest purchase, and acquisition ledger.
- **Auction Results (`/results`):** Sold/unsold tabs, team-wise purchases, highest-priced signings leaderboard, search, and sorting.
- **Analytics Dashboard (`/analytics`):** 6 Recharts visualizations computed directly from stored auction outcomes.

---

## Project Structure

```text
IPL-Auction/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── .gitignore
└── README.md
```

---

## Running Locally

### Prerequisites
- Node.js (v18+ recommended) and `npm`

### Installation & Development Server

```bash
cd frontend
npm install
npm run dev
```

On Windows PowerShell (if script execution policy blocks `npm`), run:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Then open the URL shown in the terminal (default: `http://localhost:5173`).

### Production Build

```bash
cd frontend
npm run build
npm run preview
```

---

## Note on Sample Dataset
All franchise purses, player base prices, and performance statistics are configurable sample/demo figures created for simulation and educational demonstration.

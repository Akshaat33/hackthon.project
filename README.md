# 🚀 SmartRoute AI — Delivery Route Optimization

> AI-powered delivery route optimization system that saves fuel, time, and money with smart routing.

Built for **hackathon presentation** — a modern SaaS-style dashboard that optimizes delivery routes using a greedy nearest-neighbor algorithm, visualizes results on interactive maps, and provides real-time analytics with fuel cost comparisons.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [Google Maps API Setup](#-google-maps-api-setup)
- [How to Use](#-how-to-use-demo-instructions)
- [Project Structure](#-project-structure)
- [Deployment (Vercel)](#-deployment-vercel)
- [Algorithm Details](#-algorithm-details)
- [Future Improvements](#-future-improvements)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🗺️ **Route Optimization** | Nearest-neighbor greedy algorithm with priority support |
| 📍 **Interactive Map** | Google Maps integration with fallback demo mode |
| ⛽ **Fuel Calculator** | Real-time fuel consumption and cost estimation |
| 📊 **Analytics Dashboard** | Recharts bar + radial charts comparing optimized vs original routes |
| 🌙 **Dark/Light Theme** | Full theme support with smooth transitions |
| 📱 **Responsive Design** | Works on desktop, tablet, and mobile |
| 🔔 **Toast Notifications** | Success, error, and info toasts for all actions |
| ⭐ **Priority Stops** | Mark high-priority locations to be visited first |
| 🚦 **Traffic Aware** | Optional 1.4× traffic delay multiplier |
| 🎯 **Demo Mode** | Works without any API key using mock data |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 16** | React framework (App Router) |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Utility-first styling |
| **shadcn/ui** | Premium UI components |
| **Zustand** | Lightweight state management |
| **Framer Motion** | Smooth animations |
| **Recharts** | Data visualization (bar + radial charts) |
| **Sonner** | Toast notifications |
| **@react-google-maps/api** | Google Maps integration |

---

## ⚡ Quick Start

### Prerequisites

- **Node.js** 18+ installed → [Download Node.js](https://nodejs.org/)
- **npm** (comes with Node.js)

### Steps

```bash
# 1. Clone or navigate to the project
cd hackthon.project

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:3000** in your browser.

> 💡 **No API key needed!** The app runs in **Demo Mode** by default with a built-in placeholder map. Add a Google Maps API key for real maps (see below).

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root:

```env
# Google Maps API Key (optional - app works without it in demo mode)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | ❌ Optional | Enables real Google Maps, Places autocomplete, and directions |

**Without the key**: The app uses a beautiful dark placeholder map with animated pins and SVG polylines.

**With the key**: Full Google Maps with dark theme, numbered markers, clickable info windows, and real road-network polylines.

---

## 🗺️ Google Maps API Setup

> Skip this section if you want to use Demo Mode (no API key needed).

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Create Project"** → Name it (e.g., `SmartRoute AI`)
3. Click **Create**

### Step 2: Enable APIs

In your project, go to **APIs & Services → Library** and enable:

| API | Purpose |
|-----|---------|
| **Maps JavaScript API** | Renders the interactive map |
| **Places API** | Address autocomplete search |
| **Directions API** | Road-network route rendering (future) |

### Step 3: Create an API Key

1. Go to **APIs & Services → Credentials**
2. Click **"Create Credentials" → API Key**
3. Copy the key

### Step 4: Add to Project

Paste the key in your `.env.local`:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...your_key_here
```

Restart the dev server (`npm run dev`).

### Step 5: (Optional) Restrict the Key

For security, restrict the key in Google Cloud Console:
- **Application restrictions**: HTTP referrers
- Add: `http://localhost:3000/*` and your production domain

---

## 🎮 How to Use (Demo Instructions)

### 1. Landing Page
- Visit `http://localhost:3000`
- Click **"Start Optimizing"** or **"Get Started"** → takes you to the Dashboard

### 2. Add Delivery Locations
- **Option A**: Click **"Load Demo Data (7 locations)"** to auto-fill 7 Mumbai locations
- **Option B**: Type a location name in the search box and press Enter or click **+**
- **Option C**: With Google Maps API key — use autocomplete to search real addresses

### 3. Set Priority (Optional)
- Click the **⭐ star icon** next to any location to mark it as priority
- Priority locations are visited first during optimization

### 4. Toggle Traffic Mode (Optional)
- Turn on **"Traffic Aware"** in Smart Features to add a 1.4× delay factor

### 5. Optimize Route
- Click the **⚡ Optimize Route** button
- Watch the spinner while the algorithm runs
- A success toast appears with the optimized distance and time

### 6. View Results
- **Analytics Cards** (top): Distance, Fuel, Cost, Time with savings percentages
- **Map**: Pins re-order and polyline updates to show optimized path
- **Route Panel** (bottom-left): Step-by-step delivery sequence with per-leg distances
- **Route Comparison** (bottom-right): Recharts bar chart + radial savings chart
- **Fuel Calculator** (right): Adjust mileage/price to see real-time cost updates

### 7. Reset
- Click the **↻ reset button** next to Optimize Route to clear everything

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx            # Root layout with providers
│   ├── page.tsx              # Landing page
│   ├── globals.css           # Global styles + design tokens
│   └── dashboard/
│       └── page.tsx          # Dashboard page
│
├── components/
│   ├── dashboard/
│   │   ├── AnalyticsCards.tsx     # 4 metric cards with animations
│   │   ├── AnalyticsCharts.tsx   # Recharts bar + radial charts
│   │   ├── DemoMapView.tsx       # SVG placeholder map (no API key)
│   │   ├── GoogleMapView.tsx     # Real Google Maps component
│   │   ├── MapView.tsx           # Smart wrapper (picks Google vs Demo)
│   │   ├── FuelCalculator.tsx    # Fuel/cost calculator with validation
│   │   ├── LocationInput.tsx     # Location search + list management
│   │   ├── MobileHeader.tsx      # Responsive mobile navigation
│   │   ├── RoutePanel.tsx        # Step-by-step route display
│   │   ├── Sidebar.tsx           # Collapsible desktop sidebar
│   │   └── SmartFeatures.tsx     # Optimize button + controls
│   ├── landing/
│   │   ├── Hero.tsx              # Landing hero section
│   │   ├── Features.tsx          # Feature cards grid
│   │   └── Navbar.tsx            # Landing navigation
│   ├── shared/
│   │   └── ThemeToggle.tsx       # Dark/light mode toggle
│   ├── providers.tsx             # Theme + tooltip + toast providers
│   └── ui/                      # shadcn/ui components
│
├── hooks/
│   ├── useRouteOptimization.ts   # Optimization trigger + toasts
│   ├── useGoogleMaps.ts          # Google Maps script loader
│   └── usePlacesAutocomplete.ts  # Places autocomplete hook
│
├── services/
│   ├── routeService.ts           # Async route calculation service
│   └── mapsService.ts            # Google Maps API service (stub)
│
├── store/
│   └── useRouteStore.ts          # Zustand global state
│
├── utils/
│   ├── routeOptimizer.ts         # Nearest-neighbor algorithm + Haversine
│   └── fuelCalculator.ts         # Fuel/cost computation utilities
│
├── lib/
│   ├── constants.ts              # Demo data + app constants
│   └── utils.ts                  # Tailwind cn() helper
│
└── types/
    └── index.ts                  # TypeScript interfaces
```

---

## 🚀 Deployment (Vercel)

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "SmartRoute AI - hackathon submission"
git remote add origin https://github.com/YOUR_USERNAME/smartroute-ai.git
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"New Project"** → Import your repository
3. Vercel auto-detects Next.js — click **"Deploy"**

### Step 3: Add Environment Variables (Optional)

In Vercel dashboard → **Settings → Environment Variables**:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Your Google Maps API key |

Click **"Redeploy"** to apply.

### Step 4: Update API Key Restrictions

Add your Vercel production domain to Google Cloud Console:
- `https://your-app.vercel.app/*`

---

## 🧠 Algorithm Details

### Nearest-Neighbor Greedy (Current)

```
Time complexity: O(n²)
Space complexity: O(n)
Suitable for: Up to ~200 delivery stops
```

**How it works:**

1. **Phase 1 — Priority stops**: Visit all priority-marked locations first using nearest-neighbor ordering
2. **Phase 2 — Remaining stops**: Continue from the last priority stop, visiting remaining locations via nearest-neighbor
3. **Distance**: Haversine formula (great-circle distance on Earth, radius = 6,371 km)
4. **Time**: 25 km/h average urban speed, optional 1.4× traffic multiplier

**Comparison**: Both optimized and original (input-order) routes are calculated simultaneously for savings analytics.

---

## 🔮 Future Improvements

| Feature | Description |
|---------|-------------|
| 🤖 **AI Optimization** | Replace greedy with 2-opt, simulated annealing, or Google OR-Tools for near-optimal TSP solutions |
| 🚗 **Multi-Driver** | Split locations across multiple vehicles with balanced workloads |
| 📡 **Real-Time Tracking** | Live GPS tracking of delivery vehicles on the map |
| 🔄 **Dynamic Re-routing** | Auto-adjust routes when new orders come in mid-delivery |
| 📦 **Capacity Constraints** | Consider vehicle weight/volume limits per stop |
| 🕐 **Time Windows** | Deliver within customer-specified time slots |
| 📊 **Historical Analytics** | Track delivery performance over days/weeks/months |
| 🔐 **Authentication** | User accounts with saved routes and fleet management |
| 📱 **Driver Mobile App** | Turn-by-turn navigation for drivers |
| 🌐 **Directions API** | Use Google Directions for real road distances instead of Haversine |

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

<p align="center">
  Built with ❤️ for hackathon by <strong>SmartRoute AI Team</strong>
</p>

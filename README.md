# Golden Dawn Golf Resort — Private Stay & Play Concierge

A bespoke Stay & Play golf resort concierge web application for **Golden Dawn Golf Resort** in Kasumigaura, Ibaraki, Japan. Built with React, TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Icons & Motion:** `lucide-react`, `motion`

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended; verified on Node.js v24.12.0)
- `npm` (verified on v11.6.2)

## Setup & Installation

1. **Clone or extract the source folder** and navigate to the project root:

   ```bash
   cd Golden-Dawn-Golf-Resort1
   ```

2. **Install dependencies:**

   ```bash
   npm install --legacy-peer-deps
   ```

   > **Note:** `--legacy-peer-deps` is required because `vite@^8.3.0` declares an optional peer dependency on `esbuild@^0.27.0 || ^0.28.0` while `package.json` specifies `esbuild@^0.25.0`.

3. **Configure environment variables (optional):**

   Copy `.env.example` to `.env` if you want to enable live inquiry logging to Google Sheets:

   ```bash
   cp .env.example .env
   ```

   | Variable | Purpose | Required |
   | --- | --- | --- |
   | `VITE_GOOGLE_SHEETS_WEBHOOK_URL` | Deployed Google Apps Script Web App URL for recording guest itinerary inquiries into Google Sheets. If omitted, the form runs in **preview mode**. | Optional |
   | `GEMINI_API_KEY` | Gemini API key (used if deployed in AI Studio). | Optional |
   | `APP_URL` | Hosted application URL (used in AI Studio runtime). | Optional |

## Running Locally

Start the development server:

```bash
npm run dev
```

Once started, open your browser and visit:

- **Local:** http://localhost:3000/

## Verification & Build Commands

Run TypeScript type-checking:

```bash
npm run lint
```

Build for production (outputs to `dist/`):

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## How to Test the Website

1. Open http://localhost:3000/ in your browser.
2. Explore the resort overview, scorecard dossier, and media sections.
3. Use the **3-step Trip Configurator** (`Stay & Tee Times` → `Rental Clubs` → `Guest Details`) to:
   - Select check-in/check-out dates, number of nights, guests, and preferred tee times.
   - Configure optional rental club sets (gender, shaft flex, handedness).
   - Enter guest contact details and submit an itinerary inquiry.
4. Confirm the generated reference code (`GD-REF-XXXX`) and itinerary summary modal after submission.

## Project Structure

```text
├── public/                 # Static public assets
├── src/
│   ├── components/         # UI components (TripConfiguratorForm, CustomItineraryModal, ResortMedia, ScorecardDossier)
│   ├── data/               # Resort data, pricing helpers, and Google Sheets submission logic (resortData.ts)
│   ├── types/              # TypeScript interfaces (resort.ts)
│   ├── App.tsx             # Main application layout and state
│   ├── index.css           # Global styles and Tailwind CSS entry
│   └── main.tsx            # React DOM entry point
├── .env.example            # Environment variable template
├── index.html              # HTML entry point
├── package.json            # Project metadata, scripts, and dependencies
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration
```

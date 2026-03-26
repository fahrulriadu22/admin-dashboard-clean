# RoamWi Dashboard

A modern eSIM management platform built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

-  **Dashboard**: Real-time statistics, charts, and transaction monitoring
-  **User Management**: User directory with search, filtering, and status management
-  **Transactions**: Complete transaction history with advanced filtering and export
-  **Top-ups**: Track eSIM top-ups, data plans, and payment methods
-  **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

-  Next.js 15 with App Router
-  TypeScript
-  Tailwind CSS
-  Lucide React (icons)
-  Recharts (charts)
-  pnpm

## Getting Started

### Prerequisites

-  Node.js 18+
-  pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd dashboard

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [https://app.roamwi.com](https://app.roamwi.com) in your browser.

### Available Scripts

```bash
pnpm dev     # Development server
pnpm build   # Production build
pnpm start   # Production server
pnpm lint    # Lint code
```

## Project Structure

```
dashboard/
├── app/                    # Next.js pages
│   ├── page.tsx           # Dashboard home
│   ├── users/page.tsx     # User management
│   ├── transactions/page.tsx
│   └── topups/page.tsx
├── components/            # Reusable components
│   ├── DashboardLayout.tsx
│   ├── Sidebar.tsx
│   ├── Header.tsx
│   └── StatCard.tsx
└── hooks/                 # Custom hooks
    └── useLoading.ts
```

## Deployment

Deploy to Vercel:

```bash
vercel --prod
```

Or deploy to any platform that supports Next.js (Netlify, AWS Amplify, Railway, etc.).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License

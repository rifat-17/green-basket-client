# GreenBasket Client

Frontend web application for **GreenBasket**, a multi-role online grocery marketplace and delivery platform supporting **Customer**, **Store Manager**, and **Admin** workflows.

## Tech Stack

- **Framework:** Next.js 16.5.2 (App Router, Turbopack, React Compiler)
- **UI & Styling:** React 19, TypeScript, Tailwind CSS v4, shadcn (`@base-ui/react`), `lucide-react`, `motion`, `sonner`
- **Authentication:** Better Auth (`better-auth`, `@better-auth/mongo-adapter`) with JWT plugin, email/password, and optional Google OAuth
- **Database (Auth):** MongoDB (`mongodb` driver)
- **Testing:** Node.js built-in test runner (`node --test`)

## Features

- **Public Storefront:** Home page, `/shop` product catalog with search, category/store/availability/price filters, URL-persisted sorting (`newest`, `oldest`, `price-low-to-high`, `price-high-to-low`), and pagination, `/shop/[id]` product details, `/login`, and `/register`.
- **Role-Based Dashboards:**
  - **Customer (`/dashboard/customer`):** Overview, persistent cart (`/dashboard/customer/cart`), checkout with Stripe or Cash on Delivery (`/dashboard/customer/checkout`, `/success`, `/cancel`), order history and cancellation (`/dashboard/customer/orders`), AI grocery assistant (`/dashboard/customer/assistant`), and profile (`/dashboard/customer/profile`).
  - **Store Manager (`/dashboard/store-manager`):** Store overview, product management (`/my-store`, `/add-product` with Cloudinary image upload), store order fulfillment (`/orders`), and profile (`/profile`).
  - **Admin (`/dashboard/admin`):** Platform overview stats, revenue/order charts, recent activity, store management (`/stores`), store manager activation/deactivation (`/store-managers`), user management (`/users` with paginated accounts, role changes, and block/unblock actions), transaction history (`/transactions`), and profile (`/profile`).

## Architecture

```text
src/
├── app/                  # App Router pages & Better Auth API route (/api/auth/[...all])
│   ├── dashboard/        # Role-scoped routes: admin/, customer/, store-manager/
│   ├── login/ & register/
│   └── shop/             # Catalog & product detail routes
├── components/           # Feature & layout UI components (admin/, customer/, store-manager/, shop/, cart/, ui/)
├── context/              # React context providers (cart-context.tsx)
├── lib/                  # Auth config/guards, MongoDB config, validation, role & navigation helpers, shop sorting
├── services/             # Typed API client modules communicating with green-basket-server
└── proxy.ts              # Next.js request proxy/middleware
tests/                    # Unit & guard tests (*.test.mjs)
```

## Setup & Installation

```bash
npm install
cp .env.example .env
```

Configure the environment variables in `.env` (never commit `.env`):

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string used by Better Auth |
| `MONGODB_DB_NAME` | Shared MongoDB database name (defaults to `greenBasket`) |
| `BETTER_AUTH_URL` | Better Auth base URL (must match backend `BETTER_AUTH_URL`; used as JWT issuer/audience) |
| `BETTER_AUTH_SECRET` | Better Auth signing secret (server-side only) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (optional social login) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (optional social login) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `NEXT_PUBLIC_API_URL` | GreenBasket Express API base URL (e.g., `http://localhost:5001/api/v1`) |

## Commands

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & start
npm run build
npm run start

# Type check & lint
npx tsc --noEmit
npm run lint

# Run test suite
npm test
```

## Deployment

- **Local Development:** `http://localhost:3000`
- **Vercel Project:** Linked via `.vercel/project.json` (`green-basket-client`). Set all required environment variables in the Vercel project settings before deploying.
- **Repository:** `https://github.com/rifat-17/green-basket-client`

# FriendSpace — Frontend

A modern real-time messaging and AI group summarization web application built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Clerk**, **Ably**, and **GraphQL**.

---

## Tech Stack

- **Framework**: Next.js 16.4.3 (App Router, Turbopack)
- **UI & Styling**: React 19, TypeScript 5, Tailwind CSS v4, Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-checkbox`, `@radix-ui/react-navigation-menu`), Lucide Icons, Sonner
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`
- **Authentication**: Clerk (`@clerk/nextjs`)
- **API**: GraphQL (`POST /graphql` via `graphqlRequest` client)
- **Real-Time**: Ably (`@ably/pubsub-device`)
- **Media Uploads**: Cloudinary (signed uploads via backend `uploadImage` mutation)
- **CI/CD**: GitHub Actions (`.github/workflows/ci-cd.yml`) + Vercel

---

## Project Structure

```text
src/
├── app/                  # Next.js App Router pages (chats, friends, groups, ai-summary, settings, auth)
├── components/           # Atomic design UI components (atoms, molecules, organisms, templates, ui)
├── context/              # AppProvider (GraphQL hydration, Ably real-time, optimistic updates)
├── data/                 # User registry & fallback demo data
├── hooks/                # Custom React hooks
├── lib/                  # GraphQL client (api-client.ts, api.ts), mappers.ts, realtime.ts, cloudinary.ts
├── types/                # TypeScript interfaces
└── proxy.ts              # Clerk route protection middleware
```

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.local.example` to `.env.local`:
   ```env
   NEXT_PUBLIC_GRAPHQL_URL=http://localhost:5000/graphql
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

---

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript typecheck

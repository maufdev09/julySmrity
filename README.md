# Bangladesh July Movement Martyrs Interactive Map

Production-ready Next.js App Router application for mapping and documenting martyrs of the Bangladesh July movement.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS + shadcn/ui-style components
- Prisma ORM + MongoDB
- Mapbox GL JS with a graceful no-token fallback
- Framer Motion + subtle 3D tilt interactions
- Zustand for selected map marker state

## Setup

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:push
npm run seed:shohid
npm run dev
```

Required environment variables:

```bash
DATABASE_URL="mongodb+srv://USER:PASSWORD@HOST/DATABASE?retryWrites=true&w=majority"
NEXT_PUBLIC_MAPBOX_TOKEN="your-mapbox-token"
ADMIN_PASSWORD="change-this-password"
ADMIN_SESSION_SECRET="replace-with-a-long-random-secret"
```

## Routes

- `/` interactive map and featured martyr profiles
- `/martyrs` searchable archive
- `/martyrs/[id]` full profile, timeline, map preview, nearby martyrs
- `/admin/login` password login
- `/admin` add, edit, delete, and upload martyr profiles

## API

- `GET /api/martyrs`
- `POST /api/martyrs`
- `GET /api/martyrs/:id`
- `PUT /api/martyrs/:id`
- `DELETE /api/martyrs/:id`
- `POST /api/upload`

Mutation and upload routes require the admin cookie set by `/api/auth/login`.

## Deployment

1. Create a MongoDB database and add `DATABASE_URL`.
2. Add `NEXT_PUBLIC_MAPBOX_TOKEN`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
3. Run `npm run prisma:push` once for the MongoDB schema.
4. Deploy with `npm run build` and `npm run start`.

For serverless deployments, replace local `/public/uploads` storage with S3, Cloudinary, UploadThing, or another persistent object store.

## Seed Data

`npm run seed:shohid` fetches the public shohid.info listing, extracts a small curated sample, adds approximate map coordinates, and upserts those profiles into MongoDB.

# AssetVault MVP Design

Date: 2026-04-29

## Overview

AssetVault is an account-based personal asset management web app. The first version helps a user record, search, organize, and maintain a comprehensive inventory of personal assets such as electronics, appliances, furniture, tools, software licenses, vehicles, documents, and other valuable items.

The MVP focuses on practical asset tracking: purchase information, warranty dates, attachments, maintenance records, dashboard statistics, and warranty reminders.

## Goals

- Let users register, log in, and manage only their own asset data.
- Provide fast asset entry, editing, search, filtering, and sorting.
- Track purchase price, purchase date, warranty expiration, status, category, location, and notes.
- Support attachments for asset images, invoices, warranty documents, manuals, and other files.
- Support maintenance and repair records for each asset.
- Show useful dashboard statistics and warranty reminders.
- Keep the architecture simple enough for a first full-stack implementation while leaving room for later OCR, AI extraction, family sharing, and cloud storage.

## Non-Goals

- Family or team sharing.
- AI/OCR extraction from images or invoices.
- Automatic market valuation.
- Mobile native app.
- Subscription billing.
- Complex role-based permissions.
- External cloud file storage in the first version.

## Product Scope

The MVP includes:

- User registration, login, logout, and session handling.
- Asset list with search, filters, and sorting.
- Asset creation, editing, detail view, and deletion.
- Asset fields:
  - Name
  - Category
  - Brand
  - Model
  - Serial number
  - Purchase date
  - Purchase price
  - Currency
  - Warranty expiration date
  - Purchase channel
  - Location
  - Status
  - Notes
- Attachment uploads for images, invoices, warranty files, manuals, and other documents.
- Maintenance records with title, description, service date, cost, and provider.
- Dashboard summary for asset count, total purchase amount, upcoming warranty expirations, category distribution, and recently added assets.
- Reminder page for assets expiring within the user's reminder window, already expired assets, and assets missing warranty information.
- Basic settings page with account information and default warranty reminder days.

## User Flows

### First Use

1. User registers with email and password.
2. User is logged in and lands on the dashboard.
3. User creates the first asset.
4. User optionally uploads an image, invoice, or warranty document.
5. User sees the asset appear in the list and dashboard statistics.

### Asset Management

1. User opens the asset list.
2. User searches by name, brand, model, or serial number.
3. User filters by category, status, or warranty state.
4. User opens an asset detail page.
5. User edits the asset, adds attachments, or adds maintenance records.

### Warranty Review

1. User opens the reminders page.
2. User sees assets whose warranty expires within the configured reminder window.
3. User sees already expired assets.
4. User can open any listed asset to update warranty data or add notes.

## Pages

### Login and Registration

Supports email and password authentication. Registration creates a user and a default settings row.

### Dashboard

Shows:

- Total asset count.
- Total purchase amount.
- Count of assets expiring within the reminder window.
- Category distribution.
- Recently added assets.

### Asset List

The main working page. It supports:

- Text search across name, brand, model, and serial number.
- Filters for category, status, and warranty state.
- Sorting by purchase date, purchase price, warranty expiration date, and recently updated.
- Quick link to create a new asset.

### Asset Create and Edit

Structured form for all asset fields. Dates, currency, category, and status use controlled inputs so dashboard and reminder logic remains reliable.

### Asset Detail

Shows all asset information, attachments, and maintenance records. Provides edit and delete actions. Deletion requires confirmation.

### Reminders

Shows:

- Assets expiring within the configured reminder window.
- Assets already expired.
- Assets missing warranty information.

### Settings

The MVP settings page includes account information and default warranty reminder days. The default reminder window is 30 days.

## Technical Stack

- Frontend: Next.js, React, TypeScript.
- Styling and components: Tailwind CSS and shadcn/ui.
- Backend: Next.js App Router Route Handlers.
- Database: PostgreSQL.
- ORM: Prisma.
- Authentication: Auth.js / NextAuth.
- File storage: local `uploads/` directory for MVP. Uploaded files are not stored under `public/`; access goes through authenticated handlers.
- Testing: Vitest for unit tests and Playwright for end-to-end tests.

The MVP should be implemented as a full-stack Next.js monolith. This keeps development, testing, and deployment simple while still exercising both frontend and backend concerns.

## Architecture

```text
Browser
  -> Next.js pages and components
  -> Server actions or route handlers
  -> Service layer
  -> Prisma
  -> PostgreSQL
  -> Local upload storage
```

### Modules

#### Auth

Owns registration, login, logout, session lookup, password hashing, and user identity. All authenticated requests derive the current user from the session.

#### Assets

Owns asset CRUD, search, filtering, sorting, and user-scoped asset queries.

#### Attachments

Owns upload validation, file metadata, file-to-asset association, and attachment deletion.

#### Maintenance

Owns maintenance and repair records for assets.

#### Reminders

Calculates warranty states and reminder lists from asset data. It does not store reminders as separate rows in the MVP.

#### Dashboard

Owns aggregate read models for counts, totals, category distribution, upcoming expirations, and recently added assets.

## Data Model

### User

- `id`
- `email`
- `passwordHash`
- `name`
- `createdAt`
- `updatedAt`

### Asset

- `id`
- `userId`
- `name`
- `category`
- `brand`
- `model`
- `serialNumber`
- `purchaseDate`
- `purchasePrice`
- `currency`
- `warrantyExpiresAt`
- `purchaseChannel`
- `location`
- `status`
- `notes`
- `createdAt`
- `updatedAt`

### Attachment

- `id`
- `userId`
- `assetId`
- `type`
- `filename`
- `originalName`
- `mimeType`
- `size`
- `path`
- `createdAt`

### MaintenanceRecord

- `id`
- `userId`
- `assetId`
- `title`
- `description`
- `serviceDate`
- `cost`
- `provider`
- `createdAt`
- `updatedAt`

### UserSettings

- `id`
- `userId`
- `warrantyReminderDays`
- `createdAt`
- `updatedAt`

## Enumerations

### AssetCategory

- `electronics`
- `appliance`
- `furniture`
- `tool`
- `software`
- `vehicle`
- `document`
- `other`

### AssetStatus

- `active`
- `stored`
- `repaired`
- `sold`
- `lost`
- `retired`

### AttachmentType

- `image`
- `invoice`
- `warranty`
- `manual`
- `other`

## API Design

```text
POST   /api/auth/register

GET    /api/assets
POST   /api/assets
GET    /api/assets/:id
PATCH  /api/assets/:id
DELETE /api/assets/:id

POST   /api/assets/:id/attachments
DELETE /api/attachments/:id

GET    /api/assets/:id/maintenance
POST   /api/assets/:id/maintenance
PATCH  /api/maintenance/:id
DELETE /api/maintenance/:id

GET    /api/dashboard
GET    /api/reminders
GET    /api/settings
PATCH  /api/settings
```

All API handlers must scope data by the authenticated user's `userId`. For resources owned by another user, the API should return `404` or `403`; `404` is preferred when avoiding resource existence leaks.

## Business Rules

- Every asset belongs to exactly one user.
- Every attachment belongs to one user and one asset.
- Every maintenance record belongs to one user and one asset.
- Assets cannot be read, updated, deleted, or listed by another user.
- Attachments cannot be uploaded to or deleted from another user's asset.
- Maintenance records cannot be created, read, updated, or deleted for another user's asset.
- Warranty reminders are calculated dynamically from `warrantyExpiresAt` and the user's `warrantyReminderDays`.
- Default currency is `CNY`.
- Default warranty reminder window is 30 days.
- File uploads must enforce allowed MIME types and maximum file size.
- Asset deletion is a hard delete in the MVP after confirmation, including related attachment rows and local files.

## Error Handling

- Unauthenticated API access returns `401`.
- Unauthorized resource access returns `404` or `403`.
- Missing required fields return validation errors.
- Invalid dates and amounts are rejected on both client and server.
- Unsupported or oversized uploads return clear validation errors.
- Asset deletion requires a user confirmation step.
- Database or upload failures show understandable errors and preserve form input where possible.

## Testing Strategy

### Unit Tests

- Warranty state calculation:
  - Normal warranty.
  - Expiring soon.
  - Expired.
  - Missing warranty information.
- Dashboard amount totals.
- Category counts.
- Search, filter, and sort parameter parsing.
- Form schema validation.

### API Tests

- Unauthenticated users cannot access asset APIs.
- Users can only access their own assets.
- Asset create, update, delete, and detail retrieval.
- Attachment upload restrictions.
- Maintenance record create, update, and delete.
- Reminder endpoint returns the correct warranty groups.

### End-to-End Tests

- Register and log in.
- Create an asset.
- Search for an asset.
- Open an asset detail page.
- Add a maintenance record.
- View reminders.

## Acceptance Criteria

- A user can register, log in, log out, and maintain a session.
- A logged-in user can create, view, edit, delete, search, filter, and sort personal assets.
- Asset detail pages show core fields, attachments, and maintenance records.
- Dashboard statistics are accurate for the user's assets.
- Reminder page lists assets expiring within the configured reminder window.
- User data is isolated across accounts.
- File upload rejects unsupported types and oversized files.
- Core unit, API, and end-to-end tests pass locally.
- Local startup instructions are documented.
- The UI works well in a desktop browser.

## Future Extensions

- AI/OCR extraction from receipt or warranty photos.
- Cloud file storage.
- Family sharing and permissions.
- Import and export.
- QR code labels.
- Mobile-first experience.
- Asset valuation and depreciation.

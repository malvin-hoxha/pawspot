# PawSpot

PawSpot is a full-stack lost-and-found pet platform. Visitors can search public listings, while registered users can publish sightings, manage their own posts, contact other members privately, and report inappropriate content. The redesigned Greek interface is responsive across desktop and mobile layouts.

![PawSpot landing page with a gradient search hero and dog and cat portraits](docs/screenshots/00-landing-page.png)

## Interface gallery

The screenshots use sample data for demonstration; names, listings, and conversations shown here are not real user records. Select any image to inspect it at full resolution.

<table>
  <tr>
    <td width="50%">
      <a href="docs/screenshots/01-listings.png"><img src="docs/screenshots/01-listings.png" alt="PawSpot public listings page with search filters and a grid of lost and found pet cards"></a><br>
      <strong>Public listings</strong> — searchable, filterable lost-and-found results.
    </td>
    <td width="50%">
      <a href="docs/screenshots/02-post-details.png"><img src="docs/screenshots/02-post-details.png" alt="PawSpot post details page with a pet photograph, location facts, description, author, and actions"></a><br>
      <strong>Post details</strong> — photograph, location, facts, author, and available actions.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="docs/screenshots/03-conversation.png"><img src="docs/screenshots/03-conversation.png" alt="PawSpot private conversation showing the related post, message history, and message composer"></a><br>
      <strong>Private messaging</strong> — post context, paginated history, and composer.
    </td>
    <td width="50%">
      <a href="docs/screenshots/04-create-post.png"><img src="docs/screenshots/04-create-post.png" alt="PawSpot create-listing form with location fields and a selected pet photograph preview"></a><br>
      <strong>Create a listing</strong> — validated fields and an image preview before publishing.
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <a href="docs/screenshots/05-login.png"><img src="docs/screenshots/05-login.png" alt="PawSpot login page with the sign-in form and an illustrative community preview panel"></a><br>
      <strong>Authentication</strong> — a focused sign-in experience with responsive split-screen presentation.
    </td>
  </tr>
</table>

## Features

- **Listings and search:** Public, paginated lost-and-found listings with keyword, type, species, city, status, sorting, and page-size support. The frontend keeps its supported filters and page in the URL.
- **Owned post management:** Authenticated users can create photo listings, preview and validate uploads, edit only their own listing fields and `ACTIVE`/`RESOLVED` status, or delete their posts. Images are stored in Cloudinary.
- **Private messaging:** A non-owner can contact the owner of an active listing. PawSpot creates or returns the real conversation for that listing/user pair, verifies participant access, paginates older messages, polls for updates, and avoids duplicate conversations.
- **Accounts and authentication:** Registration, login, rotating refresh sessions, cross-tab authentication coordination, logout, protected routes, and password-confirmed account deletion. Access and refresh JWTs are carried in HTTP-only cookies; state-changing requests use CSRF protection.
- **Reports and moderation:** Authenticated users can report listings. ADMIN users have a protected, paginated review queue and can dismiss pending reports or remove the reported post. Removing a post resolves all pending reports for that post and also removes its conversations through the existing data relationships.
- **Login rate limiting:** Login attempts are limited in memory to 20 attempts per IP per minute and 5 attempts per normalized email per 10 minutes. A successful login clears the email counter; deployment with multiple application instances would require a shared limiter for global enforcement.
- **Persistent image cleanup:** Post deletion, admin moderation, account deletion, and certain failed creations enqueue Cloudinary public IDs in PostgreSQL. A scheduled worker processes due tasks in batches, retains failures, and retries them after five minutes, so queued work survives application restarts.
- **Retention jobs:** Expired refresh records are cleaned daily. Cleanup of resolved reports (`DISMISSED` and `POST_REMOVED`) is implemented with a configurable retention period and schedule, but is **disabled by default** until the retention policy is finalized.

## Technology

Versions below come from the current Maven and npm manifests/lockfile.

| Area | Current version / implementation |
| --- | --- |
| Backend | Java 17, Spring Boot 4.1.1, Spring Security, Spring Data JPA, Jakarta Validation |
| Database | PostgreSQL 17, Flyway migrations, PostgreSQL `unaccent` |
| Frontend | React 19.3.1, React Router 8.5.0, TypeScript 7.0.2, Vite 8.3.4 |
| Styling | Tailwind CSS 4.3.3, self-hosted Manrope and Nunito fonts |
| Server state | TanStack Query 5.104.5, Axios 1.20.0 |
| Mapping and images | MapStruct 1.6.3, Cloudinary Java SDK 2.3.0 |
| Tests | JUnit, Spring Boot Test, Testcontainers, Vitest 5.0.5, Testing Library, MSW, Playwright 1.64.1 |

### Implementation highlights

- Refresh-token rotation locks the relevant user/session state transactionally and detects reuse of revoked tokens.
- Authorization is enforced on the backend: post mutations verify ownership, conversation operations verify participation, and `/api/admin/**` requires the `ADMIN` role.
- Optional listing filters are composed with JPA Specifications; city matching uses `unaccent`, and pagination adds a stable ID tie-breaker.
- The frontend serializes login, refresh, and logout operations across tabs with the Web Locks API and broadcasts identity changes without storing tokens in browser storage.
- Database deletion and image-cleanup task insertion share a transaction. The external Cloudinary call happens later, outside the destructive database operation.

## Run locally

### Prerequisites

- JDK 17 or newer.
- Node.js 24.15.0 or newer within the 24.x release line, with npm. This satisfies the complete locked frontend toolchain, including jsdom.
- Docker with Docker Compose and a running Docker daemon.
- A Cloudinary account for listing-image uploads.
- Bash and OpenSSL for the commands below.

All shell examples are Bash. If your interactive shell is Fish, enter Bash first:

```bash
bash
```

### 1. Clone and configure

```bash
git clone https://github.com/malvin-hoxha/pawspot.git
cd pawspot
cp .env.example .env
```

Complete `.env` with local values. The checked-in example contains the PostgreSQL and JWT keys; add the Cloudinary values and, if needed, the frontend origin:

```dotenv
POSTGRES_DB=pawspot
POSTGRES_USER=pawspot
POSTGRES_PASSWORD=replace-with-a-local-password
JWT_SECRET=replace-with-a-base64-signing-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
FRONTEND_ORIGIN=http://localhost:5173
```

Generate a signing key with:

```bash
openssl rand -base64 32
```

Keep `.env` out of Git. Because the backend configuration reads environment variables, the root file must be sourced **and exported** before Spring Boot starts. Use shell-safe values and quote values containing spaces or shell metacharacters.

### 2. Start PostgreSQL

```bash
docker compose up -d postgres
docker compose exec postgres pg_isready
```

The current Compose file starts PostgreSQL only; the Spring Boot application and frontend run separately. Database data is retained in the `pawspot_postgres_data` volume.

### 3. Start the backend

From the repository root in Bash:

```bash
set -a
source .env
set +a
cd backend
./mvnw spring-boot:run
```

Spring Boot does not load the root `.env` automatically. Repeat the export step in each new terminal before starting the backend. The API listens on `http://localhost:8080`.

#### Flyway: new database versus existing database

For a **new, empty database**, use the normal backend command. Flyway applies `V1__initial_schema.sql` and every later migration before Hibernate validates the mappings. Hibernate is configured with `ddl-auto=validate`; it does not create or update the schema.

For an **existing pre-Flyway PawSpot database**, first take a backup and verify that its schema matches V1. Then perform a one-time baseline at version 1 from the repository root:

```bash
set -a
source .env
set +a
cd backend
./mvnw spring-boot:run -Dspring-boot.run.arguments="--spring.flyway.baseline-on-migrate=true --spring.flyway.baseline-version=1"
```

This records V1 as `BASELINE` instead of applying it to populated tables; Flyway then applies later migrations. Disable the baseline option for all subsequent starts. Never baseline a new empty database, and never edit a migration that has already been applied.

See the [local backup and isolated restore runbook](docs/operations/backup-restore.md) before adopting or migrating an existing database.

### 4. Start the frontend

In another Bash terminal:

```bash
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open `http://localhost:5173`. Vite proxies `/api` to the backend on port 8080. Keep port 5173 when using the documented CORS and Playwright configuration.

The checked-in cookie settings target local HTTP development. Any HTTPS deployment needs deployment-specific configuration, including secure authentication cookies.

### Optional cleanup configuration

Image cleanup is enabled by default and processes up to 20 due tasks after an initial 60-second delay, then 60 seconds after each completed batch. It can be configured with `IMAGE_CLEANUP_ENABLED`, `IMAGE_CLEANUP_BATCH_SIZE`, `IMAGE_CLEANUP_DELAY_MS`, and `IMAGE_CLEANUP_INITIAL_DELAY_MS`.

Resolved-report cleanup remains off unless explicitly enabled:

```dotenv
REPORT_CLEANUP_ENABLED=true
REPORT_RETENTION_DAYS=30
REPORT_CLEANUP_CRON='0 0 3 * * *'
```

When enabled, the default schedule runs at 03:00 UTC and deletes only resolved reports older than the configured retention period. Global scheduling must also remain enabled.

## Tests

### Backend

From `backend/`:

```bash
./mvnw test
```

Docker must be running: integration tests start an isolated PostgreSQL 17 Testcontainer, apply Flyway migrations, and validate the JPA mappings. The suite covers authentication and login limits, refresh rotation, account deletion, ownership, messaging, reports/admin moderation, and persistent image cleanup.

### Frontend unit and integration tests

After installing the locked dependencies in `frontend/`:

```bash
npm ci
npm run test:run
npm run build
```

Vitest covers the API client and authentication race behavior. The build runs TypeScript project checks before producing the Vite bundle.

### Browser authentication regression suite

The Playwright suite uses the live backend and frontend. Keep both servers running at ports 8080 and 5173, install Chromium explicitly if it is not already present, and provide credentials for **two existing designated test accounts**. The suite does not create accounts or reset the database.

```bash
cd frontend
npx playwright install chromium
export E2E_USER_A_EMAIL='designated-user-a@example.test'
export E2E_USER_A_PASSWORD='replace-with-user-a-password'
export E2E_USER_B_EMAIL='designated-user-b@example.test'
export E2E_USER_B_PASSWORD='replace-with-user-b-password'
npx playwright test --list
npx playwright test
```

Do not use real-user credentials. The tests exercise live login plus refresh, logout, identity-change, retry, and cross-tab race behavior; some targeted HTTP responses are intercepted to make those races deterministic.

## API overview

All endpoints are under `/api`. State-changing browser requests require the CSRF cookie/header pair.

| Method | Endpoint | Access and purpose |
| --- | --- | --- |
| `GET` | `/auth/csrf` | Public; initialize CSRF protection |
| `POST` | `/auth/register` | Public; create an account |
| `POST` | `/auth/login` | Public; authenticate and set token cookies |
| `POST` | `/auth/refresh` | Public endpoint; rotate a valid refresh token |
| `POST` | `/auth/logout` | Public endpoint; revoke the supplied refresh session and clear cookies |
| `GET` | `/auth/me` | Authenticated; return the current user |
| `GET` | `/posts` | Public; filtered, sorted, paginated listings |
| `GET` | `/posts/{id}` | Public; listing details |
| `POST` | `/posts` | Authenticated; create a multipart listing with `image` |
| `GET` | `/posts/my` | Authenticated; current user's listings |
| `PATCH` | `/posts/{id}` | Owner only; update supplied fields |
| `DELETE` | `/posts/{id}` | Owner only; delete a listing |
| `POST` | `/posts/{postId}/conversations` | Authenticated non-owner; create or return a conversation |
| `GET` | `/conversations` | Participant; paginated inbox |
| `GET` | `/conversations/{conversationId}` | Participant; conversation context |
| `GET` | `/conversations/{conversationId}/messages` | Participant; paginated history |
| `POST` | `/conversations/{conversationId}/messages` | Participant; send a message |
| `POST` | `/posts/{postId}/reports` | Authenticated; report a listing |
| `DELETE` | `/users/me` | Authenticated; delete the account after password confirmation |

### Admin report API

Every endpoint below requires the `ADMIN` role through the `/api/admin/**` security rule.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/post-reports?page=0&size=20` | List pending reports; page size is limited to 50 |
| `POST` | `/api/admin/post-reports/{reportId}/dismiss` | Mark a pending report as dismissed |
| `POST` | `/api/admin/post-reports/{reportId}/remove-post` | Remove the reported post and resolve its pending reports |

Public listing query parameters are `type`, `status`, `species`, `city`, `search`, `page`, `size`, `sortBy`, and `direction`. Pagination is zero-based; the default size is 10 and the maximum is 100.

## Repository guide

| Path | Contents |
| --- | --- |
| `backend/src/main/java/com/pawspot/auth/` | Authentication, rate limiting, and refresh-token lifecycle |
| `backend/src/main/java/com/pawspot/post/` | Listings, filters, ownership checks, and persistence |
| `backend/src/main/java/com/pawspot/message/` | Conversations, messages, and participant authorization |
| `backend/src/main/java/com/pawspot/report/` | User reports, admin moderation, and retention cleanup |
| `backend/src/main/java/com/pawspot/image/cleanup/` | Persistent Cloudinary deletion queue and scheduled worker |
| `backend/src/main/resources/db/migration/` | Versioned Flyway migrations |
| `frontend/src/` | React application, API client, routes, pages, and shared components |
| `frontend/tests/` | Vitest and Playwright regression suites |
| `docs/` | Screenshots, operational guidance, and privacy documentation |

## Operations and privacy notes

- [Local PostgreSQL backup and restore verification](docs/operations/backup-restore.md)
- [Data inventory and retention notes](docs/privacy/data-inventory.md)
- [Browser storage, cookies, and external requests](docs/privacy/browser-storage.md)
- [Privacy policy draft](docs/privacy/privacy-policy-draft.md)
- [Terms of use draft](docs/privacy/terms-of-use-draft.md)
- [Cookies policy draft](docs/privacy/cookies-policy-draft.md)

The legal documents are repository drafts and include their own publication caveats. This repository does not claim production readiness.

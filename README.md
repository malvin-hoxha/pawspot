# PawSpot

PawSpot is a full-stack lost-and-found pet platform. Visitors can search public listings, while registered users can publish sightings, manage their posts, contact other members privately, and report inappropriate content. The Greek-language interface is responsive across desktop and mobile layouts.

![PawSpot landing page with a gradient search hero and dog and cat portraits](docs/screenshots/00-landing-page.png)

## Interface gallery

The screenshots use sample data; the names, listings, and conversations are not real user records. Select any image to inspect it at full resolution.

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

- **Listings and search:** Public, paginated listings with keyword, type, species, city, status, sorting, and page-size filters reflected in the URL.
- **Owned post management:** Authenticated users can create photo listings, edit their own listing fields and `ACTIVE`/`RESOLVED` status, or delete their posts. Images are stored in Cloudinary.
- **Private messaging:** A non-owner can contact the owner of an active listing. Conversation access is restricted to its participants, history is paginated, and the UI polls for updates.
- **Accounts and authentication:** Registration, login, rotating refresh sessions, cross-tab coordination, logout, protected routes, and password-confirmed account deletion. Access and refresh JWTs use HTTP-only cookies; state-changing requests use CSRF protection.
- **Reports and moderation:** Users can report listings. ADMIN users can review a paginated queue, dismiss reports, or remove reported posts.
- **Login rate limiting:** In-memory fixed windows allow 20 attempts per IP per minute and 5 attempts per normalized email per 10 minutes. A successful login clears the email counter. Multiple backend instances would need a shared limiter for global enforcement.
- **Persistent image cleanup:** Post deletion, moderation, account deletion, and supported failed-creation paths enqueue Cloudinary public IDs in PostgreSQL. A scheduled worker retries failures, so queued work survives application restarts. Processing is intentionally not claimed to be exactly once.
- **Retention jobs:** Expired refresh records are cleaned daily. Resolved-report cleanup is configurable but disabled by default until the retention policy is finalized.
- **Public information pages:** Privacy, terms, and cookie/storage pages are routed in the application, but their legal content remains draft material and is not a claim of finalized compliance.

## Technology

Versions come from the current Maven and npm manifests and container definitions.

| Area | Current version / implementation |
| --- | --- |
| Backend | Java 17, Spring Boot 4.1.1, Spring Security, Spring Data JPA, Jakarta Validation |
| Database | PostgreSQL 17, Flyway migrations, PostgreSQL `unaccent` |
| Frontend | React 19.3.1, React Router 8.5.0, TypeScript 7.0.2, Vite 8.3.4 |
| Styling | Tailwind CSS 4.3.3; bundled Manrope and Nunito font packages |
| Server state and HTTP | TanStack Query 5.104.5, Axios 1.20.0 |
| Mapping and images | MapStruct 1.6.3, Cloudinary Java SDK 2.3.0 |
| Containers | Docker Compose, PostgreSQL 17, unprivileged Nginx 1.30.8 Alpine |
| Tests | JUnit, Spring Boot Test, Testcontainers, Vitest 5.0.5, Testing Library, MSW, Playwright 1.64.1 |

### Engineering highlights

- Refresh-token rotation locks the relevant session state transactionally and detects reuse of revoked tokens.
- Backend authorization verifies post ownership and conversation participation; `/api/admin/**` requires the `ADMIN` role. Nginx routing does not replace these checks.
- Optional listing filters use JPA Specifications; city matching uses `unaccent`, and pagination adds a stable ID tie-breaker.
- The frontend serializes login, refresh, and logout work across tabs with the Web Locks API and broadcasts identity changes without storing JWTs in browser storage.
- Flyway owns schema changes and Hibernate runs with `ddl-auto=validate`; the application does not create or update the schema through Hibernate.
- Database deletion and image-cleanup task insertion share a transaction. Cloudinary deletion happens later, outside the destructive database operation. A failed post creation also attempts to persist an independent cleanup task.

## Container architecture

```mermaid
flowchart LR
    Browser[Browser or API client] -->|HTTP / HTTPS| Nginx[Nginx frontend container]
    Nginx -->|static React build| Browser
    Nginx -->|/api/*, prefix preserved| Spring[Spring Boot backend]
    Spring -->|JDBC over Compose network| PostgreSQL[(PostgreSQL 17)]
    Spring -->|image upload and deletion| Cloudinary[Cloudinary]
```

The frontend image uses a Node 24 build stage to produce the Vite bundle, then serves it from `nginx/nginx-unprivileged`. Nginx handles React Router fallback and proxies `/api/` to `backend:8080` without removing the `/api` prefix. Those API routes remain normal HTTP endpoints and can be called by tools such as `curl`; Spring Security remains responsible for authentication and authorization.

The backend image uses a Java 17 JDK build stage and a smaller Java 17 JRE runtime stage. Its runtime process uses the dedicated non-root `appuser`; the frontend uses the non-root Nginx image. `.dockerignore` files keep local build output, dependencies, environment files, editor metadata, and logs out of their respective build contexts.

Compose waits for PostgreSQL's `pg_isready` check before starting Spring Boot, and waits for Spring's `/actuator/health/readiness` response before starting Nginx. The readiness group includes application readiness state and database connectivity. These checks coordinate startup; they are not a substitute for application-level authorization or production monitoring.

## Run locally

### Prerequisites and configuration

Use Docker with Compose for the complete container stack. For the split development workflow, also install Java 17 and Node.js 24.15.0 or newer within the 24.x line (or Node.js 26+). Listing-image operations require Cloudinary credentials.

Create the local environment file first:

```bash
cp .env.example .env
```

The checked-in example currently lists only `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `JWT_SECRET`. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for the backend. Use local values only, keep `.env` out of Git, and generate a Base64 signing key with `openssl rand -base64 32` if needed.

### Complete stack with Docker Compose

```bash
docker compose up -d --build
docker compose ps
```

Open `http://localhost:3000`. With no `-f` options, Docker Compose combines `docker-compose.yml` with the automatically loaded `docker-compose.override.yml`:

- the common file defines PostgreSQL, Spring Boot, Nginx, their private network routing, health checks, and the persistent database volume;
- the local override publishes PostgreSQL on `127.0.0.1:5432`, Spring Boot on `127.0.0.1:8080`, and Nginx on `127.0.0.1:3000`.

Application source is copied into the images during their multi-stage builds; it is not bind-mounted. Rebuild after backend or frontend changes:

```bash
docker compose up -d --build
```

### Split Vite/Spring development

For faster frontend iteration, start only PostgreSQL with Compose, then run Spring Boot and Vite on the host:

```bash
docker compose up -d postgres
```

In a backend terminal, export the root environment values before starting Spring because Spring Boot does not load the root `.env` itself:

```bash
set -a
source .env
set +a
cd backend
./mvnw spring-boot:run
```

In a frontend terminal:

```bash
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open `http://localhost:5173`. In this mode Vite serves the development application and proxies `/api` to `http://localhost:8080`. This is different from the container frontend, where Nginx serves the compiled production bundle.

### Flyway and existing databases

On a new empty database, Flyway applies `V1__initial_schema.sql` and subsequent migrations before Hibernate validates the mappings. For an existing pre-Flyway PawSpot database, back it up and verify that it matches V1 before using a one-time Flyway baseline at version 1. Do not baseline a new database or edit an applied migration. See the [backup and isolated restore runbook](docs/operations/backup-restore.md) for the documented manual procedure and its limitations.

## Production Compose and HTTPS

The production overlay is selected explicitly, without the automatically loaded local override:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

This overlay activates the Spring `prod` profile, requires the real `FRONTEND_ORIGIN`, enables restart policies, and publishes Nginx's HTTP and HTTPS ports. The production profile marks PawSpot's access and refresh cookies `Secure` and enables forwarded-header handling so Spring can recognize the original HTTPS connection.

Nginx generates its HTTPS configuration from `frontend/nginx.https.conf.template`. It redirects HTTP to HTTPS, terminates TLS on container port 8443, serves the React bundle, and proxies `/api/` to Spring Boot. Compose mounts a pre-existing external certificate volume read-only at `/etc/nginx/tls`; it must contain `fullchain.pem` and `privkey.pem`. `APP_DOMAIN` and `TLS_VOLUME` are required, while bind and port variables have defaults in the overlay.

The repository provides this HTTPS path for validation with operator-supplied certificates, but it does not contain certificates or a durable record of a completed HTTPS validation run. It also does not provision a domain or VPS, obtain or renew public certificates, configure DNS, publish images, or perform a deployment. Those are separate launch tasks.

## Tests

These commands are for developers; the repository's CI runs the build and unit/integration suites automatically.

```bash
# backend (requires Docker for PostgreSQL Testcontainers)
cd backend
./mvnw test

# frontend
cd ../frontend
npm ci
npm run test:run
npm run build
```

The backend integration tests start PostgreSQL 17 with Testcontainers, apply Flyway migrations, and validate JPA mappings. Coverage includes authentication and login limits, refresh rotation, account deletion, listing ownership, messaging, reports/moderation, and persistent image cleanup.

Playwright tests cover live authentication and cross-tab races against host-run backend and Vite servers on ports 8080 and 5173. They require Chromium and two designated test accounts; see `frontend/tests/e2e/` and `frontend/playwright.config.ts`. Never use real-user credentials for this suite.

## Continuous integration

`.github/workflows/ci.yml` runs for every pull request, pushes to `main`, and manual `workflow_dispatch` runs. It grants read-only repository-content permission and defines three jobs on Ubuntu 24.04:

1. **Backend build and tests:** sets up Temurin Java 17 with Maven caching and runs `./mvnw -B --no-transfer-progress verify`.
2. **Frontend build and tests:** sets up Node.js 24 with npm caching, runs `npm ci`, builds the frontend, and runs the Vitest suite.
3. **Docker image builds:** runs only after both application jobs pass, then builds the backend and frontend Docker images to validate their Dockerfiles.

The workflow does not push images to GHCR or another registry, and it does not deploy the application. No CI badge is included because the README does not rely on an independently verified public workflow URL.

## API overview

Nginx and Vite both preserve the `/api` prefix. State-changing browser requests require the CSRF cookie/header pair.

| Area | Representative endpoints | Access |
| --- | --- | --- |
| Authentication | `GET /api/auth/csrf`, `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `GET /api/auth/me` | Bootstrap and session endpoints are public as configured; current-user data requires authentication |
| Listings | `GET /api/posts`, `GET /api/posts/{id}` | Public |
| Listing management | `POST /api/posts`, `GET /api/posts/my`, `PATCH /api/posts/{id}`, `DELETE /api/posts/{id}` | Authenticated; mutations enforce ownership |
| Messaging | `/api/posts/{postId}/conversations`, `/api/conversations/**` | Authenticated participants; conversation creation is for a non-owner |
| Reporting | `POST /api/posts/{postId}/reports` | Authenticated |
| Moderation | `/api/admin/post-reports/**` | `ADMIN` only |
| Account deletion | `DELETE /api/users/me` | Authenticated with password confirmation |

Public listing filters are `type`, `status`, `species`, `city`, `search`, `page`, `size`, `sortBy`, and `direction`. Pagination is zero-based; the default page size is 10 and the maximum is 100.

## Repository guide

| Path | Contents |
| --- | --- |
| `backend/Dockerfile` | Multi-stage Java build and non-root Spring Boot runtime |
| `backend/src/main/java/com/pawspot/` | Authentication, listings, messaging, reports, image cleanup, and configuration |
| `backend/src/main/resources/db/migration/` | Versioned Flyway migrations |
| `frontend/Dockerfile` | Multi-stage Vite build and unprivileged Nginx runtime |
| `frontend/nginx.conf` | Local/container HTTP static serving and `/api` proxy |
| `frontend/nginx.https.conf.template` | Environment-substituted HTTPS configuration |
| `frontend/src/` | React application, API client, routes, pages, and shared components |
| `frontend/tests/` | Vitest and Playwright regression suites |
| `docker-compose*.yml` | Common services plus local and production-specific overlays |
| `.github/workflows/ci.yml` | Application and Docker image build validation |
| `docs/` | Screenshots, operational guidance, and privacy working documents |

## Operations and privacy notes

- [Local PostgreSQL backup and restore verification](docs/operations/backup-restore.md) documents a manual local procedure and a historical isolated restore check. Production backups are not automated or off-host.
- [Data inventory and retention notes](docs/privacy/data-inventory.md) records current processing, deletion behavior, known gaps, and unresolved retention decisions.
- [Browser storage, cookies, and external requests](docs/privacy/browser-storage.md) describes authentication cookies, the non-credential cross-tab marker, self-hosted fonts, and Cloudinary image delivery.
- [Privacy policy draft](docs/privacy/privacy-policy-draft.md), [terms of use draft](docs/privacy/terms-of-use-draft.md), and [cookies policy draft](docs/privacy/cookies-policy-draft.md) are internal working drafts with publication caveats. Their presence, and the public application routes, do not establish legal approval or compliance.

Image cleanup is enabled by default and exposes batch-size, initial-delay, and fixed-delay environment settings. Resolved-report cleanup exposes enablement, retention, and cron settings, but remains disabled by default; when enabled, its default schedule is 03:00 UTC. Both jobs also depend on global Spring scheduling being enabled.

Image cleanup is retryable rather than exactly once, and failed creation can still leave an orphaned image if both application work and cleanup-task persistence cannot complete. The repository does not claim production readiness.

## Next steps

- Provision and verify the public hosting path: domain and DNS, VPS/runtime, public certificates and renewal, secrets, monitoring, and deployment procedure.
- Add automated, encrypted, off-host production backups with a tested recovery policy.
- Finalize operator/contact details, legal review, retention decisions, and production privacy checks before publishing the legal pages as policies.
- Introduce shared login-rate-limit state if the backend is scaled beyond one application instance.

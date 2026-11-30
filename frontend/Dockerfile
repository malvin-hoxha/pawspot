# Build the frontend using Node.js.
FROM node:24-bookworm-slim AS build

WORKDIR /app

# Install the dependency versions recorded in the lockfile.
COPY package.json package-lock.json ./
RUN npm ci

# Copy the frontend files and generate the production build.
COPY . .
RUN npm run build

# Serve the production frontend with a non-root Nginx server.
# Serve the production frontend with a non-root Nginx server.
FROM nginx/nginx-unprivileged:1.30.8-alpine AS runtime

# Copy the generated frontend files from the build stage.
COPY --from=build /app/dist/ /usr/share/nginx/html/

# Keep the HTTP configuration writable by the Nginx startup scripts.
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Store the HTTPS template separately; enable it through Compose when needed.
COPY nginx.https.conf.template /etc/nginx/https-templates/default.conf.template

# Document the internal HTTP and HTTPS ports.
EXPOSE 8080 8443
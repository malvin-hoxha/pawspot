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
FROM nginx/nginx-unprivileged:1.30.8-alpine AS runtime

# Copy the generated frontend files from the build stage.
COPY --from=build /app/dist/ /usr/share/nginx/html/

# Replace the default server configuration with the application routing.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Document the port on which Nginx listens inside the container.
EXPOSE 8080
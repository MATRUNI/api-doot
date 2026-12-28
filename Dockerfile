# ==============================================================
# STAGE 1: Build React/Vite Frontend Assets
# ==============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests and install packages
COPY package*.json ./
RUN npm ci

# Copy source code and build production bundle
COPY . .
RUN npm run build

# ==============================================================
# STAGE 2: Drop-in High-Performance Web Server (Sankram on Alpine)
# ==============================================================
FROM alpine:3.20

# Install lightweight OpenSSL runtime library (~2 MB)
RUN apk add --no-cache libssl3

WORKDIR /app

# Copy the ultra-compact Sankram binary (only 61 KB!)
COPY sankram /usr/local/bin/sankram
RUN chmod +x /usr/local/bin/sankram

# Copy the built Vite production assets from the builder stage
COPY --from=builder /app/dist ./dist

# Expose standard HTTP port
EXPOSE 80

# Launch Sankram serving the SPA on port 80
CMD ["sankram", "-b", "0.0.0.0", "-p", "80", "-s", "./dist", "--spa", "-l", "warn"]

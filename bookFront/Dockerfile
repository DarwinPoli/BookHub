# --- Dependencias y build (Vite + React) ---
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# --- Imagen final: nginx sirve estáticos y proxy /api ---
FROM nginx:1.27-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/10-api-upstream.sh /docker-entrypoint.d/10-api-upstream.sh
RUN chmod +x /docker-entrypoint.d/10-api-upstream.sh

EXPOSE 80

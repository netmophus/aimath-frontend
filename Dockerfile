# FAHIMTA frontend (Next.js 16) — image pour Coolify / Softlink Cloud.
# public/ est copié EN ENTIER (dont public/images : repli de /images/ si le
# serveur de fichiers publics est indisponible).
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* sont figées au build : à fournir en build args dans Coolify
# si elles sont utilisées (le relais /api lit BACKEND_API_URL à l'exécution).
ARG NEXT_PUBLIC_API_URL=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# curl : requis par le healthcheck de Coolify (l'image slim n'a ni curl ni wget).
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
# node_modules complet : next.config.ts (TypeScript) est lu à l'exécution.
COPY --from=build /app/package.json /app/package-lock.json /app/next.config.ts /app/tsconfig.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/proxy.ts ./proxy.ts
USER node
EXPOSE 3000
CMD ["sh", "-c", "exec node_modules/.bin/next start -p ${PORT} -H 0.0.0.0"]

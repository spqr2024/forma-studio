FROM node:24.24.0-bookworm-slim
WORKDIR /srv/app
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG SITE_URL=http://localhost:3000
ENV SITE_URL=$SITE_URL
RUN pnpm build && mkdir -p /data && chown node:node /data
ENV NODE_ENV=production BIND_HOST=0.0.0.0 DB_DIRECTORY=/data
USER node
EXPOSE 3000
CMD ["node","run.mjs"]

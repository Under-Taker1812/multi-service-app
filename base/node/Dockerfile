FROM node:24-alpine
# Pick up OS packages that already have a published fix
RUN apk upgrade --no-cache
ENV NODE_ENV=production
WORKDIR /app

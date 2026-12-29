FROM node-base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

FROM node-base
# npm is not needed at runtime; removing it also removes its bundled vulnerable packages
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./
USER node
CMD ["node", "server.js"]

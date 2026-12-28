# Eén Dockerfile voor de drie servers. SERVICE bepaalt welke server erin komt
FROM node:24-alpine

ARG SERVICE
ENV SERVICE=$SERVICE NODE_ENV=production

WORKDIR /app

# Eerst enkel de package-bestanden: zo hergebruikt Docker de installatie als alleen de code wijzigt
COPY package.json package-lock.json ./
COPY api-server/package.json api-server/
COPY car-service/package.json car-service/
COPY contract-service/package.json contract-service/

RUN npm ci --omit=dev -w $SERVICE

COPY $SERVICE $SERVICE

# Niet als root draaien
USER node

CMD ["sh", "-c", "node $SERVICE/src/data/migrate.js && exec node $SERVICE/src/server.js"]

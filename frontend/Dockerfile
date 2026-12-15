# Build stage
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Runtime stage
FROM nginx:alpine

RUN apk add --no-cache apache2-utils

ENV BACKEND_URL=http://backend:8080 \
    AUTH_USER=admin \
    AUTH_PASSWORD=

COPY 15-basic-auth.sh /docker-entrypoint.d/15-basic-auth.sh
RUN chmod +x /docker-entrypoint.d/15-basic-auth.sh

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

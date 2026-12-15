FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV VITE_USE_MOCK=false VITE_API_URL=/api VITE_API_BASE_URL=/api
RUN npm run build

FROM nginx:alpine
COPY nginx.demo.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

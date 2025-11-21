# Multi-stage build
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar el código fuente
COPY . .

# Build de la aplicación
RUN npm run build

# Stage 2 - Servir con nginx
FROM nginx:alpine

# Copiar el build de React
COPY --from=builder /app/build /usr/share/nginx/html

# Copiar configuración nginx personalizada (opcional)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
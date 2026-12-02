FROM node:24-alpine AS backend-image

WORKDIR /app

COPY package*.json ./

RUN npm cache clean --force && npm ci --prefer-online

FROM backend-image

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
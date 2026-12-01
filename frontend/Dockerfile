FROM node:24-alpine as frontend-image


WORKDIR /app


COPY package*.json ./


RUN npm install


FROM frontend-image


COPY . .


CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM node:24-alpine as backend-image


WORKDIR /app


COPY package*.json ./


RUN npm install


FROM backend-image


COPY . .


EXPOSE 5000


CMD ["npm","run"," dev"]

FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .
RUN npx hardhat compile

RUN sed -i 's/\r$//' docker-entrypoint.sh && chmod +x docker-entrypoint.sh

EXPOSE 8545

ENV SHARED_DIR=/shared

ENTRYPOINT ["./docker-entrypoint.sh"]

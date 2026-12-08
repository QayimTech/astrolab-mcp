FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY bin/ ./bin/

RUN chmod +x ./bin/astrolab-mcp.js

ENTRYPOINT ["node", "./bin/astrolab-mcp.js"]

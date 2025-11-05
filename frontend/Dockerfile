FROM oven/bun:latest

WORKDIR /home

RUN bun install -g serve

COPY package.json bun.lock ./
RUN bun install

COPY . .
    
ENV VITE_API_URL=http://localhost:5000/api/v1
ENV VITE_WEBSOCKET_URL=ws://localhost:8080

RUN bun run build

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]

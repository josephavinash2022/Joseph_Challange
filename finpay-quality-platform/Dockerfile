FROM mcr.microsoft.com/playwright:v1.50.1-jammy

WORKDIR /workspace

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .

EXPOSE 3100
CMD ["npm", "run", "test:all"]

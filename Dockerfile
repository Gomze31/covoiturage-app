FROM node:18-alpine AS frontend
WORKDIR /src

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

FROM python:3.11-slim
WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend sources
COPY . .

# Copy built frontend into Flask static folder
COPY --from=frontend /src/dist ./static

EXPOSE 5000

CMD ["python", "main.py"]

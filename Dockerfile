FROM python:3.12-slim
RUN apt-get update && apt-get install -y chromium chromium-driver fonts-liberation \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
ENV CHROME_BIN=/usr/bin/chromium CHROMEDRIVER_PATH=/usr/bin/chromedriver
CMD ["python", "api.py"]
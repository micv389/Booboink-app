# Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
FROM python:3.12-slim

LABEL org.opencontainers.image.title="Booboink" \
      org.opencontainers.image.description="Universal 3D Physics Simulator (Docker, Windows, macOS, Linux, Android)" \
      org.opencontainers.image.licenses="MIT"

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=8774 \
    DATA_DIR=/data \
    IN_DOCKER=1

COPY booboink.py /app/booboink.py
COPY site /app/site

RUN mkdir -p /data

VOLUME ["/data"]
EXPOSE 8774

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8774/health', timeout=3)" || exit 1

CMD ["python3", "/app/booboink.py"]

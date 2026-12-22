# ================= BUILD STAGE =================

FROM node:20-alpine AS builder

WORKDIR /usr/src/app

RUN apk add --no-cache python3 make g++

ENV PYTHON=/usr/bin/python3

COPY package*.json ./

RUN npm ci --omit=dev

COPY app/ ./app/
COPY server.js ./

# ================= RUNTIME STAGE =================

FROM node:20-alpine

WORKDIR /usr/src/app

# Install ONLY required runtime tools
RUN apk add --no-cache \
    ffmpeg \
    curl \
    bash

# Install a pinned kubectl release and verify its official checksum.
RUN curl -fsSLo kubectl https://dl.k8s.io/release/v1.38.0/bin/linux/amd64/kubectl && \
    echo "1926169e7cc6b4db41157ea544fb523ef2bf610602d2685839e5628fea9c6cdd  kubectl" | sha256sum -c - && \
    install -m 0755 kubectl /usr/local/bin/kubectl && \
    rm kubectl

COPY --from=builder /usr/src/app ./

EXPOSE 8080

CMD ["npm", "start"]
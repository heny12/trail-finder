#!/bin/bash
set -e

# Copy production env vars so Next.js embeds NEXT_PUBLIC_* at build time
cp .env.prod.local .env

# Deploy to GCP Cloud Run.
# Cloud Build will run `npm run build` (which preprocesses trails + next build),
# baking the processed trail data into the container image.
gcloud run deploy trail-finder \
  --source . \
  --region us-central1 \
  --project henry-personal-projects \
  --allow-unauthenticated

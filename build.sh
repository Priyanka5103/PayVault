#!/bin/sh
# Replaces the placeholder in config.js with the real backend URL from Vercel env.
# Set PAYVAULT_API_URL in Vercel project settings -> Environment Variables.
sed -i "s|PAYVAULT_API_URL_PLACEHOLDER|${PAYVAULT_API_URL}|g" js/config.js
echo "Config written: PAYVAULT_API_URL=${PAYVAULT_API_URL}"

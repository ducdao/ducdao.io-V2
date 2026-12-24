#!/bin/bash
set -e

npm run build
npx firebase-tools deploy --only hosting

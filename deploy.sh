#!/bin/sh
# Pemakaian: ./deploy.sh https://github.com/USERNAME/camstamp.git
git init -b main && git add -A && git commit -m "CamStamp" && git remote add origin "$1" && git push -u origin main

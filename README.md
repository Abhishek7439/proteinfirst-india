# 🥗 ProteinFirst India

> "Indians are protein deficient. You don't have to be."

Inspired by [Figuring Out Podcast FO501](https://youtu.be/rb9536WrfDA) — 
Raj Shamani × Prashant Desai (Stanford School of Medicine)

## What this is
Full-stack protein tracking platform built specifically for the Indian diet.
70%+ of Indians are protein deficient — this app fixes that.

## Features
- 1000+ Indian food database with Hindi names (dal, paneer, chole, eggs...)
- Smart protein goals based on weight, age, activity level, diet type
- Claude AI daily insights + photo meal detection (snap your thali)
- WhatsApp Voice Bot — parents say "Maine dal khayi" → auto-logged
- FCM push notifications, XP levels, streak tracking, shareable report card
- GitHub-style 90-day protein heatmap, family tracking (4 members)

## Tech Stack
React Native (Expo) · Next.js 14 · Node.js · PostgreSQL · Redis · 
Docker · Firebase FCM · Claude AI API · Twilio WhatsApp

## Live Demo
- Web: [proteinfirst.vercel.app](https://proteinfirst.vercel.app)
- API: [proteinfirst.railway.app](https://proteinfirst.railway.app/health)

## Setup
```bash
# Backend
cd backend && npm install
npx prisma generate && npx prisma db push
npm run dev

# Web
cd ../web && npm install && npm run dev

# Mobile
cd ../mobile && npm install && npx expo start
```

## Credits
Built on insights from Raj Shamani × Prashant Desai (Stanford School of Medicine)
Figuring Out Podcast — Episode FO501, Apr 25, 2026

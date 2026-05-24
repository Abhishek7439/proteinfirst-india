<div align="center">

# 🇮🇳 ProteinFirst India

### *"Indians are protein deficient. You don't have to be."*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-proteinfirst.in-F97316?style=for-the-badge)](https://proteinfirst.in)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&style=flat-square)](https://nodejs.org)
[![React Native](https://img.shields.io/badge/React%20Native-Expo%2051-61DAFB?logo=react&style=flat-square)](https://expo.dev)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=next.js&style=flat-square)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&style=flat-square)](https://postgresql.org)
[![Claude AI](https://img.shields.io/badge/Claude-claude--sonnet--4-CC785C?logo=anthropic&style=flat-square)](https://anthropic.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-F97316?style=flat-square)](LICENSE)

![ProteinFirst India Dashboard](docs/hero.png)

</div>

---

## 🎥 Demo — Watch the Ring Fill

![Protein Ring Filling → Goal Reached → Confetti](docs/ring-demo.png)

> **Record tip for yourself:** Open the landing page, scroll slowly to watch the stats count from 0 → 73%. Then go to `/dashboard` and quick-add a few meals — watch the ring animate. Generate the share card and grab the confetti moment. That's your LinkedIn thumbnail.

---

## 🎙️ The Origin Story

This app was built after watching **[Figuring Out Podcast — Episode FO501](https://www.youtube.com/)**,  
hosted by **Raj Shamani**, featuring **Prashant Desai** (Health Educator, Stanford School of Medicine).

> *"The average Indian eats 20–40g of protein per day. You need 60–80g. That gap is why Indians are fatigued, losing muscle, and aging faster than they should."*  
> — Prashant Desai, FO501

That one episode. That one stat. That's what built this.

---

## ✨ V2 Feature Set

| Feature | What it does | Tech |
|---------|-------------|------|
| **Protein Calculator** | Live weight × activity × diet formula on landing page | React, Framer Motion |
| **AI Daily Insight** | Claude analyzes your week and writes a specific nudge | Anthropic claude-sonnet-4-20250514 |
| **📸 Photo Meal Detection** | Snap dal-chawal → Claude Vision identifies each food + protein | Claude Vision API |
| **Protein Heatmap** | 91-day GitHub-style grid in IST timezone | SVG, Intl.DateTimeFormat |
| **XP System** | 6 levels: Rookie → Aware → Consistent → Protein Warrior → Elite → Legendary | Prisma, Redis |
| **Shareable Story Card** | 9:16 PNG download + confetti celebration | html2canvas, canvas-confetti |
| **LinkedIn Post Builder** | Dynamic post with your actual stats, char counter, card preview | React, useMemo |
| **Family Tracking** | 1 account, up to 4 members, each with own goal | Prisma relations |
| **Scroll Animations** | Count-up stats, staggered hero, floating molecules | Framer Motion |
| **100+ Indian Foods** | Dal, paneer, chole, roti, curd, chicken — with Hindi names | PostgreSQL, Elasticsearch |
| **Streak + Badges** | 6 achievement badges, 4 FCM notification schedules | Firebase Cloud Messaging |
| **PDF Report** | Monthly export → AWS S3 | pdfkit, S3 |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT LAYER                       │
│  React Native (Expo 51)  │  Next.js 14 (Web)        │
└──────────────┬───────────┴──────────────────────────┘
               │  REST API (JWT auth)
┌──────────────▼───────────────────────────────────────┐
│              Express API  ·  Port 3001               │
│  Auth · Foods · Meals · Analytics · Family · XP      │
│           Zod validation · Rate limiting              │
└──────┬────────────┬───────────────┬──────────────────┘
       │            │               │
  ┌────▼────┐  ┌────▼────┐   ┌─────▼──────┐   ┌──────────────┐
  │Postgres │  │  Redis  │   │Elasticsearch│   │ Anthropic    │
  │  (ORM:  │  │ Cache · │   │ Food search │   │ Claude API   │
  │ Prisma) │  │  XP TTL │   │ Hindi names │   │ AI Insights  │
  └─────────┘  └─────────┘   └────────────┘   │ Vision API   │
                                               └──────────────┘
```

---

## 🧮 Protein Goal Formula

Based on Prashant Desai's framework from **FO501**:

```
Goal(g) = Weight(kg) × ActivityMultiplier × AgeFactor × AbsorptionFactor

ActivityMultiplier:  sedentary=0.8  light=1.0  moderate=1.2  active=1.4  very_active=1.6
AgeFactor:           ≤18yrs=1.1    19–59yrs=1.0    ≥60yrs=1.2 (sarcopenia)
AbsorptionFactor:    vegetarian/vegan=1.1    others=1.0

Example → 72kg · moderate · 28yrs · vegetarian:
  72 × 1.2 × 1.0 × 1.1 = 95g/day
```

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | React Native · Expo 51 · expo-router · Zustand · Victory Native |
| **Web** | Next.js 14 · Tailwind CSS 3 · Framer Motion · Recharts |
| **API** | Node.js 20 · Express · TypeScript · Zod |
| **AI** | Anthropic Claude claude-sonnet-4 (Insights + Vision) |
| **ORM** | Prisma 5 → PostgreSQL 16 |
| **Cache** | Redis 7 (sessions · XP TTL · AI insight 24h cache) |
| **Search** | Elasticsearch 8.12 (Hindi synonyms) |
| **Auth** | JWT + bcrypt + Google OAuth |
| **Push** | Firebase Cloud Messaging |
| **Storage** | AWS S3 (PDF reports) |
| **CI/CD** | GitHub Actions → Railway (API) + Vercel (Web) |
| **Infra** | Docker Compose |

---

## 🚀 Quick Start

### One-command Docker

```bash
git clone https://github.com/YOUR_USERNAME/proteinfirst-india.git
cd proteinfirst-india
cp .env.example .env          # fill in values — see .env.example comments
docker compose up -d
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma db seed
# → API:  http://localhost:3001/health
# → Web:  http://localhost:3000
```

### Manual

```bash
# Backend
cd backend && npm install
npx prisma generate && npx prisma migrate deploy && npx prisma db seed
npm run dev

# Web
cd ../web && npm install && npm run dev

# Mobile
cd ../mobile && npm install && npx expo start
```

### Enable AI features

```bash
# In .env:
ANTHROPIC_API_KEY=sk-ant-...   # free at console.anthropic.com
# Powers: AI daily insight card + photo meal detection
# Without key: both features show realistic mock data
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/api/v1/auth/register` | ❌ | Register + auto-calculate protein goal |
| `POST` | `/api/v1/auth/login` | ❌ | Email/password |
| `GET` | `/api/v1/foods?q=paneer` | ❌ | Search foods (ES + fallback) |
| `POST` | `/api/v1/meals` | ✅ | Log meal → awards XP |
| `POST` | `/api/v1/meals/detect-photo` | ✅ | Claude Vision → food list |
| `GET` | `/api/v1/meals/today` | ✅ | Today's protein summary |
| `GET` | `/api/v1/analytics/weekly` | ✅ | 7-day breakdown |
| `GET` | `/api/v1/analytics/ai-insight` | ✅ | Claude-generated insight (24h cache) |
| `GET` | `/api/v1/family` | ✅ | List family members |
| `POST` | `/api/v1/family` | ✅ | Add member (max 4) |
| `PUT` | `/api/v1/family/:id` | ✅ | Update + recalculate goal |
| `GET` | `/api/v1/users/me` | ✅ | Profile + XP + level + badges |

---

## 🎮 XP & Level System

| Level | Name | XP Required |
|-------|------|:-----------:|
| 1 | 🌱 Rookie | 0 |
| 2 | 👀 Aware | 200 |
| 3 | 📅 Consistent | 600 |
| 4 | 💪 Protein Warrior | 1,400 |
| 5 | ⚡ Elite | 3,000 |
| 6 | 🏆 Legendary | 6,000 |

Actions: Meal logged (+10) · Goal achieved (+50) · Streak day (+25) · First log (+100) · Photo detect (+20) · Share card (+30)

---

## 📁 Project Structure

```
proteinfirst/
├── backend/
│   ├── prisma/schema.prisma          # User · FoodItem · MealLog · Achievement · FamilyMember
│   ├── src/
│   │   ├── services/                 # ai · vision · xp · family · meal · analytics · auth
│   │   ├── controllers/              # typed request handlers
│   │   ├── routes/                   # 6 route modules
│   │   ├── middlewares/              # auth JWT · Zod validate · rate limit
│   │   └── jobs/                     # 4 FCM notification cron jobs
│   └── Dockerfile.prod
├── mobile/
│   ├── app/(tabs)/                   # Home · Log · Analytics · Profile
│   └── components/                   # ProteinRing · FoodCard · QuantitySheet
├── web/
│   ├── app/
│   │   ├── page.tsx                  # Landing (Framer Motion · count-up · molecules)
│   │   ├── dashboard/page.tsx        # Ring · AI Insight · XP · Chart · Share
│   │   ├── analytics/page.tsx        # Heatmap · Streak · Badges
│   │   ├── family/page.tsx           # Family tracking (1 account · 4 profiles)
│   │   └── settings/page.tsx         # Profile · LinkedIn Post Builder
│   └── components/
│       ├── ProteinCalculator.tsx     # Live goal calculator on landing
│       ├── ProteinHeatmap.tsx        # 91-day GitHub-style grid
│       └── ShareCard.tsx             # 9:16 PNG + confetti
├── docs/                             # README images
├── nginx/nginx.conf
├── docker-compose.yml
├── .github/workflows/deploy.yml
└── .env.example
```

---

## 🔔 Notification Schedule

| Time (IST) | Type | Condition |
|:----------:|------|-----------|
| 8:00 AM | Morning Motivation | Daily |
| 1:00 PM | Meal Nudge | < 30% goal consumed |
| 9:00 PM | Low Protein Warning | < 50% goal consumed |
| Sunday 7 PM | Weekly Summary | Always |
| Real-time | 🎉 Goal Achieved | On hitting 100% |

---

## 🏅 Achievement Badges

| Badge | Trigger |
|-------|---------|
| 🔥 7-Day Warrior | 7 consecutive goal days |
| 💪 Protein Fortnight | 14-day streak |
| 🏆 Monthly Champion | 30-day streak |
| ⚡ Goal Crusher | Hit goal 10 times |
| 🥇 Protein Pro | 50+ meals logged |
| ✨ Perfect Week | 100% every day for 7 days |

---

## 🙏 Credits

| Person | Role |
|--------|------|
| **Raj Shamani** | Host, Figuring Out Podcast — FO501 sparked this entire project |
| **Prashant Desai** | Health Educator, Stanford School of Medicine — the protein formula, the data, the urgency |
| **ICMR / USDA** | Food nutrition data sources |
| **Open Food Facts** | Barcode lookup fallback API |

> *If you build something after watching FO501, tag @RajShamani and @PrashantDesai.*  
> *They deserve credit for every Indian who fixes their protein.*

---

## 📄 License

MIT License — see [LICENSE](LICENSE).

---

<div align="center">

Made with 💪 for India's protein revolution

**"Indians are protein deficient. You don't have to be."**

*Inspired by [Figuring Out Podcast FO501](https://www.youtube.com/) · Raj Shamani × Prashant Desai (Stanford)*

</div>

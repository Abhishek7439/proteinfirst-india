# Contributing to ProteinFirst India 🇮🇳

> *"Indians are protein deficient. You don't have to be."*

Thank you for wanting to contribute. This is a real project built for a real problem — 70%+ of Indians are protein deficient. Every improvement here matters.

---

## 🚀 Getting Started

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/YOUR_USERNAME/proteinfirst-india.git
cd proteinfirst-india

# Copy env and fill in values
cp .env.example .env

# Start everything
docker compose -f docker-compose.dev.yml up -d

# Backend
cd backend && npm install && npx prisma generate && npm run dev

# Web
cd ../web && npm install && npm run dev
```

The API will be at `http://localhost:3001` and the web app at `http://localhost:3000`.

---

## 📐 Code Standards

- **TypeScript everywhere** — no `any` unless absolutely unavoidable (use `unknown` instead)
- **Zod for all API inputs** — every POST/PUT endpoint must validate with Zod before touching the database
- **Services, not fat controllers** — business logic lives in `src/services/`, controllers just call services and format responses
- **IST timezone** — all date calculations must use `Asia/Kolkata` (`Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })`)
- **Tests for new services** — any new service file needs a corresponding `.test.ts`

---

## 🧪 Running Tests

```bash
cd backend
npm test                # run all tests
npm test -- --coverage  # with coverage report (target: 80%+)
npm test -- --watch     # watch mode during development
```

Tests live in `backend/src/tests/`. Key test files:
- `goalService.test.ts` — the protein formula (every boundary matters)
- `xpService.test.ts` — level boundaries and XP rewards
- `visionService.test.ts` — photo detection validation (mocked API)

---

## 🍽️ Adding Indian Foods

The food database is seeded from `backend/prisma/seed.ts`. To add a food:

```typescript
// In seed.ts, add to the foods array:
{
  name: 'Sattu',
  nameHindi: 'सत्तू',
  proteinPer100g: 20.6,
  calsPer100g: 370,
  carbsPer100g: 65,
  fatPer100g: 6,
  category: 'protein',  // dal | dairy | protein | grain | snack | vegetable | supplement | fruit
  cuisineType: 'pan_indian',
  isVegetarian: true,
  isVegan: true,
  servingSizeG: 30,
  dataSource: 'ICMR',  // always cite ICMR or USDA
  verified: true,
}
```

**Rules for food data:**
- Protein values must come from **ICMR** (Indian foods) or **USDA** (other)
- Always include `nameHindi` — this is for Hindi-speaking users
- `verified: true` only for ICMR/USDA-sourced values

---

## 🔀 Pull Request Process

1. **Branch naming:** `feat/feature-name`, `fix/bug-description`, `chore/task-name`
2. **PR title format:** `feat: add South Indian food filter` (use conventional commits)
3. **Include:**
   - What problem it solves
   - How to test it
   - Screenshot/video for UI changes
4. **Tests must pass:** `npm test` must exit 0
5. **tsc must pass:** `npx tsc --noEmit` must exit 0

---

## 🐛 Reporting Bugs

Use GitHub Issues with this template:

```
**Bug:** [one line description]
**Steps to reproduce:**
1. ...
**Expected:** ...
**Actual:** ...
**Platform:** [iOS / Android / Web / API]
**Version:** [app version or API endpoint]
```

---

## 💡 Feature Ideas We'd Love

These are open problems worth solving:

- **Hindi voice input** for meal logging (`react-native-voice`)
- **Regional cuisine filters** — South Indian, Bengali, Gujarati food tabs
- **Protein deficit prediction** — "At your current pace, you'll fall short by 15g on Sunday"
- **Barcode scanner** for packaged Indian protein foods (Amul, Maaza, etc.)
- **WhatsApp bot integration** — log meals by sending a WhatsApp message

Open an Issue before starting any major feature so we can discuss the approach.

---

## 📡 API Changes

If you're adding a new API endpoint:
1. Add JSDoc comments with `@swagger` tags to the route file
2. Add a row to the API table in `README.md`
3. Run `GET /api/docs` locally to verify the Swagger UI looks right

---

## 🙏 Credits Policy

This project was inspired by **Raj Shamani** (Figuring Out Podcast) and **Prashant Desai** (Stanford School of Medicine). Any contribution that helps Indians eat more protein is welcome and respected.

---

*Made with 💪 for India's protein revolution*

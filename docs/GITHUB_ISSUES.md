# GitHub Issues — Open These After Publishing

Run these one by one on GitHub → Issues → New Issue.
Copy the title + body below for each one.

---

## Issue 1: Feature Request

**Title:** `feat: Add Hindi voice input for meal logging`

**Labels:** `enhancement`, `help wanted`, `good first issue`

**Body:**
```
## Problem
Typing out food names is friction, especially for older users (parents, grandparents).
Many Indian users are more comfortable speaking in Hindi than typing in English.

## Proposed Solution
Add a microphone button on the meal log screen that uses `react-native-voice` to capture
Hindi speech, then matches it to foods in our database.

Example flow:
1. User taps mic button
2. Speaks: "paneer ki sabzi khaya" or "do roti khaya"
3. App fuzzy-matches to "Paneer" (18g/100g) and "Roti" (3.5g/35g)
4. Auto-fills quantity and opens confirmation sheet

## Technical Notes
- `react-native-voice` supports Hindi (`hi-IN` locale)
- Fuzzy match against `name` and `nameHindi` fields in food database
- Could also support basic quantity extraction: "do roti" → 2 × 35g = 70g

## Why This Matters
70% of ProteinFirst India's target users are from Tier 2/3 cities where English typing
is a significant barrier. Voice input = mass market.

Inspired by Raj Shamani × Prashant Desai (FO501): "protein tracking should be as easy
as telling your family what you ate."
```

---

## Issue 2: Feature Request

**Title:** `feat: Regional cuisine filter for South Indian, Bengali, and Gujarati foods`

**Labels:** `enhancement`, `food-database`

**Body:**
```
## Problem
The current food database skews heavily North Indian (dal, paneer, roti, chicken).
South Indian, Bengali, and Gujarati users don't see their everyday foods in search results.

## Proposed Solution
Add a regional cuisine filter tab on the food search screen:
- 🟠 All
- 🌴 South Indian (idli, sambar, rasam, curd rice, dosa)
- 🐟 Bengali (maacher jhol, luchi, mishti doi, cholar dal)
- 🫘 Gujarati (dhokla, thepla, khichdi, kadhi)
- 🌾 Maharashtrian (misal pav, vada pav, pithla bhakri)
- ☕ Pan-Indian (chai, milk, eggs, chicken)

## Foods to Add (starter list)
| Food | Hindi/Regional | Protein/100g | Source |
|------|---------------|-------------|--------|
| Idli | इडली | 2.0g | ICMR |
| Sambar | सांभर | 2.5g | ICMR |
| Rasam | रसम | 1.2g | ICMR |
| Dhokla | ढोकला | 5.0g | ICMR |
| Maacher Jhol | মাছের ঝোল | 18g | ICMR |

## Technical Notes
- Add cuisine filter to `GET /api/v1/foods?cuisine=south_indian`
- Filter pills already designed in `web/app/foods/page.tsx`
- `cuisineType` field already exists on `FoodItem` model

See `CONTRIBUTING.md` for how to add foods to the database.
```

---

## Issue 3: Feature Request

**Title:** `feat: Protein deficit prediction — "You'll fall short by Xg on Sunday"`

**Labels:** `enhancement`, `ai-feature`

**Body:**
```
## Problem
Users only see today's progress. There's no forward-looking indicator that warns them
before they miss their weekly goal.

## Proposed Solution
Add a weekly prediction card on the analytics page:

> "At your current 3-day average of 58g/day, you'll fall short by **102g** by Sunday.
> Adding one glass of milk each evening closes that gap completely."

This should appear if:
- User is more than 2 days into the week
- Their weekly average is below their daily goal
- The shortfall is meaningful (>20g)

## Algorithm
```typescript
const daysRemaining = 7 - currentDayOfWeek;
const currentAvg = totalProteinThisWeek / daysTracked;
const projectedTotal = totalProteinThisWeek + (currentAvg * daysRemaining);
const weeklyGoal = userGoalG * 7;
const deficit = weeklyGoal - projectedTotal;
```

## Optional Enhancement
If `ANTHROPIC_API_KEY` is set, use Claude to generate a specific food suggestion to
close the deficit gap (similar to the AI daily insight card).

## Related
- `web/app/analytics/page.tsx` — add prediction card after streak section
- `backend/src/services/analyticsService.ts` — add `getWeeklyPrediction()` function
- AI insight at `/api/v1/analytics/ai-insight` could incorporate prediction data
```

---

*These issues make the repo look active and collaborative — which matters to recruiters
and open source contributors alike. Post all three on launch day.*

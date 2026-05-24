/**
 * ProteinFirst India — Unit Tests: goalService.ts
 * Tests the Stanford protein formula from FO501 (Raj Shamani × Prashant Desai)
 */

import { calculateProteinGoal, explainProteinGoal } from '../src/services/goalService';

describe('calculateProteinGoal', () => {
  // ─── Activity level multipliers ─────────────────────────────────────────────
  describe('activity level multipliers', () => {
    const baseUser = { weightKg: 70, age: 30, dietType: 'non_vegetarian' };

    it('sedentary → 0.8 multiplier', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'sedentary' })).toBe(56);
    });

    it('light → 1.0 multiplier', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'light' })).toBe(70);
    });

    it('moderate → 1.2 multiplier', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'moderate' })).toBe(84);
    });

    it('active → 1.4 multiplier', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'active' })).toBe(98);
    });

    it('very_active → 1.6 multiplier', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'very_active' })).toBe(112);
    });

    it('unknown activity level falls back to 1.0', () => {
      expect(calculateProteinGoal({ ...baseUser, activityLevel: 'unknown' })).toBe(70);
    });
  });

  // ─── Age factors ────────────────────────────────────────────────────────────
  describe('age adjustment factors (FO501 Prashant Desai recommendations)', () => {
    const base = { weightKg: 70, activityLevel: 'moderate', dietType: 'non_vegetarian' };

    it('teen (age ≤ 18) gets 1.1 age factor', () => {
      const goal = calculateProteinGoal({ ...base, age: 16 });
      expect(goal).toBeCloseTo(70 * 1.2 * 1.1, 1);
    });

    it('adult (age 19–59) gets 1.0 age factor (no adjustment)', () => {
      const goal = calculateProteinGoal({ ...base, age: 30 });
      expect(goal).toBeCloseTo(70 * 1.2 * 1.0, 1);
    });

    it('senior (age ≥ 60) gets 1.2 age factor for sarcopenia prevention', () => {
      const goal = calculateProteinGoal({ ...base, age: 65 });
      expect(goal).toBeCloseTo(70 * 1.2 * 1.2, 1);
    });

    it('age 18 is treated as teen (boundary)', () => {
      const teen = calculateProteinGoal({ ...base, age: 18 });
      const adult = calculateProteinGoal({ ...base, age: 19 });
      expect(teen).toBeGreaterThan(adult);
    });

    it('age 60 is treated as senior (boundary)', () => {
      const senior = calculateProteinGoal({ ...base, age: 60 });
      const adult = calculateProteinGoal({ ...base, age: 59 });
      expect(senior).toBeGreaterThan(adult);
    });
  });

  // ─── Vegetarian absorption factor ───────────────────────────────────────────
  describe('diet absorption factor (plant protein bioavailability)', () => {
    const base = { weightKg: 70, activityLevel: 'moderate', age: 30 };

    it('vegetarian gets 1.1 absorption factor', () => {
      const veg = calculateProteinGoal({ ...base, dietType: 'vegetarian' });
      const nonVeg = calculateProteinGoal({ ...base, dietType: 'non_vegetarian' });
      expect(veg).toBeGreaterThan(nonVeg);
      expect(veg / nonVeg).toBeCloseTo(1.1, 2);
    });

    it('vegan gets 1.1 absorption factor', () => {
      const vegan = calculateProteinGoal({ ...base, dietType: 'vegan' });
      const nonVeg = calculateProteinGoal({ ...base, dietType: 'non_vegetarian' });
      expect(vegan / nonVeg).toBeCloseTo(1.1, 2);
    });

    it('eggetarian gets no absorption adjustment (1.0)', () => {
      const egg = calculateProteinGoal({ ...base, dietType: 'eggetarian' });
      const nonVeg = calculateProteinGoal({ ...base, dietType: 'non_vegetarian' });
      expect(egg).toEqual(nonVeg);
    });
  });

  // ─── Real-world examples from the podcast ───────────────────────────────────
  describe('real-world examples (FO501 podcast)', () => {
    it('72kg moderate vegetarian 28yr → ~95g (podcast example)', () => {
      const goal = calculateProteinGoal({
        weightKg: 72, activityLevel: 'moderate', age: 28, dietType: 'vegetarian',
      });
      expect(goal).toBeCloseTo(72 * 1.2 * 1.0 * 1.1, 1); // 95.04
      expect(goal).toBeGreaterThan(90);
    });

    it('60kg sedentary 55yr non-vegetarian woman → ~48g', () => {
      const goal = calculateProteinGoal({
        weightKg: 60, activityLevel: 'sedentary', age: 55, dietType: 'non_vegetarian',
      });
      expect(goal).toBeCloseTo(60 * 0.8, 1); // 48
    });

    it('returns number (not string or NaN)', () => {
      const goal = calculateProteinGoal({
        weightKg: 75, activityLevel: 'active', age: 25, dietType: 'non_vegetarian',
      });
      expect(typeof goal).toBe('number');
      expect(isNaN(goal)).toBe(false);
    });
  });

  // ─── Edge cases ─────────────────────────────────────────────────────────────
  describe('edge cases', () => {
    it('very low weight (30kg) still returns a positive number', () => {
      expect(calculateProteinGoal({ weightKg: 30, activityLevel: 'light', age: 14, dietType: 'vegetarian' })).toBeGreaterThan(0);
    });

    it('high weight athlete (120kg very_active) returns high goal', () => {
      const goal = calculateProteinGoal({ weightKg: 120, activityLevel: 'very_active', age: 25, dietType: 'non_vegetarian' });
      expect(goal).toBeGreaterThan(180);
    });
  });
});

// ─── explainProteinGoal ────────────────────────────────────────────────────────
describe('explainProteinGoal', () => {
  const user = { weightKg: 72, activityLevel: 'moderate', age: 28, dietType: 'vegetarian' };

  it('returns goal, breakdown, and tips', () => {
    const result = explainProteinGoal(user);
    expect(result).toHaveProperty('goal');
    expect(result).toHaveProperty('breakdown');
    expect(result).toHaveProperty('tips');
    expect(Array.isArray(result.tips)).toBe(true);
  });

  it('vegetarian tips mention paneer or soya or dal', () => {
    const result = explainProteinGoal({ ...user, dietType: 'vegetarian' });
    const tipText = result.tips.join(' ').toLowerCase();
    expect(tipText).toMatch(/paneer|soya|dal|yogurt|whey/);
  });

  it('senior tips mention sarcopenia', () => {
    const result = explainProteinGoal({ ...user, age: 65 });
    const tipText = result.tips.join(' ').toLowerCase();
    expect(tipText).toContain('sarcopenia');
  });

  it('breakdown includes the final goal value', () => {
    const result = explainProteinGoal(user);
    expect(result.breakdown).toContain(String(result.goal));
  });
});

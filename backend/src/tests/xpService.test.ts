/**
 * ProteinFirst India — Unit Tests: xpService.ts
 * Tests the gamification XP and level system
 */

import { getUserLevel, XP_REWARDS, LEVELS } from '../services/xpService';

// ─── getUserLevel ─────────────────────────────────────────────────────────────
describe('getUserLevel', () => {
  describe('level boundaries', () => {
    it('0 XP → Level 1 Rookie', () => {
      const result = getUserLevel(0);
      expect(result.level).toBe(1);
      expect(result.name).toBe('Rookie');
    });

    it('199 XP → still Level 1 Rookie (boundary)', () => {
      const result = getUserLevel(199);
      expect(result.level).toBe(1);
      expect(result.name).toBe('Rookie');
    });

    it('200 XP → Level 2 Aware', () => {
      const result = getUserLevel(200);
      expect(result.level).toBe(2);
      expect(result.name).toBe('Aware');
    });

    it('600 XP → Level 3 Consistent', () => {
      const result = getUserLevel(600);
      expect(result.level).toBe(3);
      expect(result.name).toBe('Consistent');
    });

    it('1400 XP → Level 4 Protein Warrior', () => {
      const result = getUserLevel(1400);
      expect(result.level).toBe(4);
      expect(result.name).toBe('Protein Warrior');
    });

    it('3000 XP → Level 5 Elite', () => {
      const result = getUserLevel(3000);
      expect(result.level).toBe(5);
      expect(result.name).toBe('Elite');
    });

    it('6000 XP → Level 6 Legendary', () => {
      const result = getUserLevel(6000);
      expect(result.level).toBe(6);
      expect(result.name).toBe('Legendary');
    });

    it('9999 XP → stays Level 6 Legendary (max level)', () => {
      const result = getUserLevel(9999);
      expect(result.level).toBe(6);
      expect(result.name).toBe('Legendary');
    });
  });

  describe('progress calculation', () => {
    it('at exactly level boundary → 0% progress to next', () => {
      const result = getUserLevel(200); // exactly Level 2
      // Progress from 200 to 600 (next level): 0/400 = 0%
      expect(result.progressToNext).toBe(0);
    });

    it('halfway through a level → ~50% progress', () => {
      // Level 2 (200) → Level 3 (600): range = 400
      // At 400 XP: (400-200)/(600-200) = 200/400 = 50%
      const result = getUserLevel(400);
      expect(result.progressToNext).toBe(50);
    });

    it('at max level → 100% progress', () => {
      const result = getUserLevel(6000);
      expect(result.progressToNext).toBe(100);
    });

    it('progressToNext is always 0–100 (clamped)', () => {
      [0, 100, 500, 1000, 2000, 4000, 6000, 8000].forEach((xp) => {
        const result = getUserLevel(xp);
        expect(result.progressToNext).toBeGreaterThanOrEqual(0);
        expect(result.progressToNext).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('nextLevel field', () => {
    it('returns nextLevel for non-max levels', () => {
      const result = getUserLevel(0);
      expect(result.nextLevel).not.toBeNull();
      expect(result.nextLevel?.name).toBe('Aware');
    });

    it('nextLevel is null at max level (Legendary)', () => {
      const result = getUserLevel(6000);
      expect(result.nextLevel).toBeNull();
    });

    it('includes xp in result', () => {
      const result = getUserLevel(450);
      expect(result.xp).toBe(450);
    });
  });
});

// ─── XP_REWARDS constants ─────────────────────────────────────────────────────
describe('XP_REWARDS constants', () => {
  it('MEAL_LOGGED is 10 XP', () => {
    expect(XP_REWARDS.MEAL_LOGGED).toBe(10);
  });

  it('GOAL_ACHIEVED is 50 XP (highest regular action)', () => {
    expect(XP_REWARDS.GOAL_ACHIEVED).toBe(50);
  });

  it('FIRST_LOG is 100 XP (new user bonus)', () => {
    expect(XP_REWARDS.FIRST_LOG).toBe(100);
  });

  it('STREAK_DAY is 25 XP', () => {
    expect(XP_REWARDS.STREAK_DAY).toBe(25);
  });

  it('SHARE_CARD is 30 XP (social feature)', () => {
    expect(XP_REWARDS.SHARE_CARD).toBe(30);
  });

  it('PHOTO_DETECT is 20 XP', () => {
    expect(XP_REWARDS.PHOTO_DETECT).toBe(20);
  });

  it('all XP values are positive integers', () => {
    Object.values(XP_REWARDS).forEach((xp) => {
      expect(xp).toBeGreaterThan(0);
      expect(Number.isInteger(xp)).toBe(true);
    });
  });
});

// ─── LEVELS array integrity ───────────────────────────────────────────────────
describe('LEVELS array', () => {
  it('has exactly 6 levels', () => {
    expect(LEVELS.length).toBe(6);
  });

  it('starts at level 1 with 0 XP required', () => {
    expect(LEVELS[0].level).toBe(1);
    expect(LEVELS[0].xpRequired).toBe(0);
  });

  it('xpRequired is strictly ascending', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i].xpRequired).toBeGreaterThan(LEVELS[i - 1].xpRequired);
    }
  });

  it('level numbers are sequential (1, 2, 3...)', () => {
    LEVELS.forEach((l: { level: number; name: string; xpRequired: number }, i: number) => {
      expect(l.level).toBe(i + 1);
    });
  });

  it('all levels have a non-empty name', () => {
    LEVELS.forEach((l: { level: number; name: string; xpRequired: number }) => {
      expect(typeof l.name).toBe('string');
      expect(l.name.length).toBeGreaterThan(0);
    });
  });
});

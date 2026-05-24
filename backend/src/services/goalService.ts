/**
 * ProteinFirst India — Protein Goal Calculator
 * Formula based on Figuring Out Podcast FO501 — Raj Shamani × Prashant Desai
 *
 * Key insights from the podcast:
 * - Indians need 0.8–1.6g protein per kg body weight depending on activity level
 * - Seniors (60+) need ~20% more to prevent sarcopenia (timestamp 41:52)
 * - Teens (≤18) need ~10% more for growth
 * - Plant proteins have lower PDCAAS score — vegetarians/vegans need ~10% more
 * - Most Indians consume only 20-40g vs recommended 60-80g
 */

export function calculateProteinGoal(user: {
  weightKg: number;
  activityLevel: string;
  age: number;
  dietType: string;
}): number {
  // Base multiplier by activity level (g protein per kg body weight)
  const multipliers: Record<string, number> = {
    sedentary: 0.8,   // Office worker, minimal exercise
    light: 1.0,       // Light exercise 1-2x/week
    moderate: 1.2,    // Moderate exercise 3-4x/week
    active: 1.4,      // Active training 5-6x/week
    very_active: 1.6, // Athlete / intense daily training
  };

  // Age adjustment factor
  // Seniors (60+): 1.2x — higher to prevent sarcopenia (per Prashant Desai, FO501 timestamp 41:52)
  // Teens (≤18): 1.1x — growth phase requires more protein
  // Adults (19-59): 1.0x — standard
  const ageFactor = user.age >= 60 ? 1.2 : user.age <= 18 ? 1.1 : 1.0;

  // Vegetarian absorption factor
  // Plant proteins have lower PDCAAS scores (per Prashant Desai)
  // Vegetarians and vegans need ~10% more protein to compensate for lower bioavailability
  const absorptionFactor = ['vegetarian', 'vegan'].includes(user.dietType) ? 1.1 : 1.0;

  // Calculate goal
  const baseMultiplier = multipliers[user.activityLevel] || 1.0;
  const goal = user.weightKg * baseMultiplier * ageFactor * absorptionFactor;

  // Round to 1 decimal place
  return Math.round(goal * 10) / 10;
}

/**
 * Get human-readable explanation of the protein goal calculation
 */
export function explainProteinGoal(user: {
  weightKg: number;
  activityLevel: string;
  age: number;
  dietType: string;
}): {
  goal: number;
  breakdown: string;
  tips: string[];
} {
  const goal = calculateProteinGoal(user);
  const multipliers: Record<string, number> = {
    sedentary: 0.8, light: 1.0, moderate: 1.2, active: 1.4, very_active: 1.6,
  };

  const base = multipliers[user.activityLevel] || 1.0;
  const ageFactor = user.age >= 60 ? 1.2 : user.age <= 18 ? 1.1 : 1.0;
  const absorptionFactor = ['vegetarian', 'vegan'].includes(user.dietType) ? 1.1 : 1.0;

  const breakdown = [
    `${user.weightKg}kg × ${base}g/kg (${user.activityLevel})`,
    ageFactor !== 1.0 ? ` × ${ageFactor} (age: ${user.age >= 60 ? 'senior' : 'teen'} adjustment)` : '',
    absorptionFactor !== 1.0 ? ` × ${absorptionFactor} (${user.dietType} absorption factor)` : '',
    ` = ${goal}g/day`,
  ].join('');

  const tips: string[] = [];

  if (goal < 50) {
    tips.push('Your goal seems low. Make sure your weight is entered correctly.');
  }

  if (['vegetarian', 'vegan'].includes(user.dietType)) {
    tips.push('As a vegetarian/vegan, focus on complete protein sources like soya chunks, paneer, and combining dal + rice.');
    tips.push('Consider adding Greek yogurt or whey protein to boost intake.');
  }

  if (user.age >= 60) {
    tips.push('Protein is crucial at your age to prevent sarcopenia (muscle loss). Spread intake across meals.');
  }

  if (user.activityLevel === 'sedentary') {
    tips.push('Even light activity can improve protein utilization. Try walking 30 minutes daily.');
  }

  tips.push(`Aim to spread ${goal}g across 3-4 meals for optimal absorption.`);

  return { goal, breakdown, tips };
}

export default calculateProteinGoal;

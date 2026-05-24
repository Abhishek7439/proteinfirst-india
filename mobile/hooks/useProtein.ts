import { useProteinStore } from '@/stores/proteinStore';

export function useProtein() {
  const today = useProteinStore((s) => s.today);
  const updateGoal = useProteinStore((s) => s.updateGoal);

  const percentage = Math.min((today.consumed / today.goal) * 100, 100);
  const remaining = Math.max(today.goal - today.consumed, 0);
  const isGoalMet = today.consumed >= today.goal;

  return {
    consumed: today.consumed,
    goal: today.goal,
    remaining,
    percentage,
    isGoalMet,
    breakdown: today.breakdown,
    meals: today.meals,
    updateGoal,
  };
}

import { useCallback } from 'react';
import { useProteinStore, FoodItem, MealType } from '@/stores/proteinStore';

export function useMeals() {
  const logMeal = useProteinStore((s) => s.logMeal);
  const removeMeal = useProteinStore((s) => s.removeMeal);
  const searchFoods = useProteinStore((s) => s.searchFoods);
  const recentFoods = useProteinStore((s) => s.recentFoods);
  const myFoods = useProteinStore((s) => s.myFoods);
  const meals = useProteinStore((s) => s.today.meals);

  const handleLogMeal = useCallback(
    (food: FoodItem, quantity: number, mealType: MealType) => {
      logMeal(food, quantity, mealType);
    },
    [logMeal]
  );

  const handleRemoveMeal = useCallback(
    (mealId: string) => {
      removeMeal(mealId);
    },
    [removeMeal]
  );

  const handleSearch = useCallback(
    (query: string): FoodItem[] => {
      return searchFoods(query);
    },
    [searchFoods]
  );

  return {
    meals,
    recentFoods,
    myFoods,
    logMeal: handleLogMeal,
    removeMeal: handleRemoveMeal,
    searchFoods: handleSearch,
  };
}

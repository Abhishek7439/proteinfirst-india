import { create } from 'zustand';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  nameHindi?: string;
  proteinPer100g: number;
  caloriesPer100g: number;
  isVeg: boolean;
  category: string;
  servingSize: number;
  servingUnit: string;
  emoji?: string;
}

export interface MealLog {
  id: string;
  foodItem: FoodItem;
  quantity: number;
  mealType: MealType;
  proteinAmount: number;
  timestamp: string;
}

export interface DailyData {
  date: string;
  goal: number;
  consumed: number;
  meals: MealLog[];
  breakdown: {
    breakfast: number;
    lunch: number;
    dinner: number;
    snack: number;
  };
}

interface ProteinState {
  today: DailyData;
  recentFoods: FoodItem[];
  myFoods: FoodItem[];

  logMeal: (food: FoodItem, quantity: number, mealType: MealType) => void;
  removeMeal: (mealId: string) => void;
  updateGoal: (goal: number) => void;
  searchFoods: (query: string) => FoodItem[];
}

// ── Indian food database (mock) ──────────────────────────────────────────
export const INDIAN_FOODS: FoodItem[] = [
  { id: 'f01', name: 'Paneer', nameHindi: 'पनीर', proteinPer100g: 18.3, caloriesPer100g: 265, isVeg: true, category: 'Dairy', servingSize: 100, servingUnit: 'g', emoji: '🧀' },
  { id: 'f02', name: 'Chicken Breast', nameHindi: 'चिकन ब्रेस्ट', proteinPer100g: 31.0, caloriesPer100g: 165, isVeg: false, category: 'Meat', servingSize: 150, servingUnit: 'g', emoji: '🍗' },
  { id: 'f03', name: 'Moong Dal', nameHindi: 'मूंग दाल', proteinPer100g: 24.0, caloriesPer100g: 347, isVeg: true, category: 'Lentils', servingSize: 50, servingUnit: 'g', emoji: '🫘' },
  { id: 'f04', name: 'Chana (Chickpeas)', nameHindi: 'चना', proteinPer100g: 19.0, caloriesPer100g: 364, isVeg: true, category: 'Lentils', servingSize: 50, servingUnit: 'g', emoji: '🫘' },
  { id: 'f05', name: 'Greek Yogurt', nameHindi: 'ग्रीक दही', proteinPer100g: 10.0, caloriesPer100g: 59, isVeg: true, category: 'Dairy', servingSize: 200, servingUnit: 'g', emoji: '🥛' },
  { id: 'f06', name: 'Eggs (Boiled)', nameHindi: 'उबले अंडे', proteinPer100g: 13.0, caloriesPer100g: 155, isVeg: false, category: 'Eggs', servingSize: 50, servingUnit: 'g', emoji: '🥚' },
  { id: 'f07', name: 'Toor Dal', nameHindi: 'तूर दाल', proteinPer100g: 22.0, caloriesPer100g: 343, isVeg: true, category: 'Lentils', servingSize: 50, servingUnit: 'g', emoji: '🫘' },
  { id: 'f08', name: 'Soya Chunks', nameHindi: 'सोया चंक्स', proteinPer100g: 52.0, caloriesPer100g: 345, isVeg: true, category: 'Soy', servingSize: 30, servingUnit: 'g', emoji: '🌱' },
  { id: 'f09', name: 'Tofu', nameHindi: 'टोफू', proteinPer100g: 8.0, caloriesPer100g: 76, isVeg: true, category: 'Soy', servingSize: 100, servingUnit: 'g', emoji: '🧈' },
  { id: 'f10', name: 'Fish (Rohu)', nameHindi: 'रोहू मछली', proteinPer100g: 17.0, caloriesPer100g: 97, isVeg: false, category: 'Seafood', servingSize: 150, servingUnit: 'g', emoji: '🐟' },
  { id: 'f11', name: 'Masoor Dal', nameHindi: 'मसूर दाल', proteinPer100g: 25.0, caloriesPer100g: 352, isVeg: true, category: 'Lentils', servingSize: 50, servingUnit: 'g', emoji: '🫘' },
  { id: 'f12', name: 'Sprouts (Mixed)', nameHindi: 'अंकुरित', proteinPer100g: 9.0, caloriesPer100g: 100, isVeg: true, category: 'Sprouts', servingSize: 100, servingUnit: 'g', emoji: '🌱' },
  { id: 'f13', name: 'Whey Protein', nameHindi: 'व्हे प्रोटीन', proteinPer100g: 80.0, caloriesPer100g: 400, isVeg: true, category: 'Supplement', servingSize: 30, servingUnit: 'g', emoji: '💪' },
  { id: 'f14', name: 'Peanuts', nameHindi: 'मूंगफली', proteinPer100g: 26.0, caloriesPer100g: 567, isVeg: true, category: 'Nuts', servingSize: 30, servingUnit: 'g', emoji: '🥜' },
  { id: 'f15', name: 'Curd (Dahi)', nameHindi: 'दही', proteinPer100g: 3.5, caloriesPer100g: 60, isVeg: true, category: 'Dairy', servingSize: 200, servingUnit: 'g', emoji: '🥛' },
  { id: 'f16', name: 'Rajma (Kidney Beans)', nameHindi: 'राजमा', proteinPer100g: 24.0, caloriesPer100g: 333, isVeg: true, category: 'Lentils', servingSize: 50, servingUnit: 'g', emoji: '🫘' },
  { id: 'f17', name: 'Mutton (Goat)', nameHindi: 'मटन', proteinPer100g: 27.0, caloriesPer100g: 143, isVeg: false, category: 'Meat', servingSize: 150, servingUnit: 'g', emoji: '🍖' },
  { id: 'f18', name: 'Milk (Toned)', nameHindi: 'टोंड दूध', proteinPer100g: 3.3, caloriesPer100g: 50, isVeg: true, category: 'Dairy', servingSize: 250, servingUnit: 'ml', emoji: '🥛' },
  { id: 'f19', name: 'Almonds', nameHindi: 'बादाम', proteinPer100g: 21.0, caloriesPer100g: 579, isVeg: true, category: 'Nuts', servingSize: 20, servingUnit: 'g', emoji: '🌰' },
  { id: 'f20', name: 'Egg White', nameHindi: 'अंडे का सफेद', proteinPer100g: 11.0, caloriesPer100g: 52, isVeg: false, category: 'Eggs', servingSize: 100, servingUnit: 'g', emoji: '🥚' },
];

// ── Mock meals logged today ──────────────────────────────────────────────
const MOCK_MEALS: MealLog[] = [
  {
    id: 'm01',
    foodItem: INDIAN_FOODS[0], // Paneer
    quantity: 150,
    mealType: 'lunch',
    proteinAmount: 27.5,
    timestamp: new Date().toISOString().split('T')[0] + 'T12:30:00Z',
  },
  {
    id: 'm02',
    foodItem: INDIAN_FOODS[5], // Eggs
    quantity: 100,
    mealType: 'breakfast',
    proteinAmount: 13.0,
    timestamp: new Date().toISOString().split('T')[0] + 'T08:00:00Z',
  },
  {
    id: 'm03',
    foodItem: INDIAN_FOODS[4], // Greek Yogurt
    quantity: 200,
    mealType: 'snack',
    proteinAmount: 20.0,
    timestamp: new Date().toISOString().split('T')[0] + 'T16:00:00Z',
  },
  {
    id: 'm04',
    foodItem: INDIAN_FOODS[2], // Moong Dal
    quantity: 60,
    mealType: 'dinner',
    proteinAmount: 14.4,
    timestamp: new Date().toISOString().split('T')[0] + 'T20:00:00Z',
  },
];

const todayStr = new Date().toISOString().split('T')[0];

export const useProteinStore = create<ProteinState>((set, get) => ({
  today: {
    date: todayStr,
    goal: 120,
    consumed: MOCK_MEALS.reduce((sum, m) => sum + m.proteinAmount, 0),
    meals: MOCK_MEALS,
    breakdown: {
      breakfast: 13.0,
      lunch: 27.5,
      dinner: 14.4,
      snack: 20.0,
    },
  },

  recentFoods: [INDIAN_FOODS[0], INDIAN_FOODS[5], INDIAN_FOODS[4], INDIAN_FOODS[2], INDIAN_FOODS[7]],
  myFoods: [INDIAN_FOODS[12], INDIAN_FOODS[7]],

  logMeal: (food, quantity, mealType) => {
    const proteinAmount = (food.proteinPer100g * quantity) / 100;
    const newMeal: MealLog = {
      id: 'ml_' + Date.now(),
      foodItem: food,
      quantity,
      mealType,
      proteinAmount: Math.round(proteinAmount * 10) / 10,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      today: {
        ...state.today,
        consumed: Math.round((state.today.consumed + proteinAmount) * 10) / 10,
        meals: [newMeal, ...state.today.meals],
        breakdown: {
          ...state.today.breakdown,
          [mealType]: Math.round((state.today.breakdown[mealType] + proteinAmount) * 10) / 10,
        },
      },
      recentFoods: [
        food,
        ...state.recentFoods.filter((f) => f.id !== food.id).slice(0, 9),
      ],
    }));
  },

  removeMeal: (mealId) => {
    set((state) => {
      const meal = state.today.meals.find((m) => m.id === mealId);
      if (!meal) return state;
      return {
        today: {
          ...state.today,
          consumed: Math.round((state.today.consumed - meal.proteinAmount) * 10) / 10,
          meals: state.today.meals.filter((m) => m.id !== mealId),
          breakdown: {
            ...state.today.breakdown,
            [meal.mealType]: Math.round((state.today.breakdown[meal.mealType] - meal.proteinAmount) * 10) / 10,
          },
        },
      };
    });
  },

  updateGoal: (goal) => {
    set((state) => ({
      today: { ...state.today, goal },
    }));
  },

  searchFoods: (query: string) => {
    const q = query.toLowerCase().trim();
    if (!q) return INDIAN_FOODS;
    return INDIAN_FOODS.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.nameHindi && f.nameHindi.includes(q)) ||
        f.category.toLowerCase().includes(q)
    );
  },
}));

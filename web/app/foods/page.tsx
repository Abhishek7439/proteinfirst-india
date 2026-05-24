'use client';

import { useState, useMemo } from 'react';
import { Search, Leaf } from 'lucide-react';

const FOODS = [
  { id: '1', name: 'Soya Chunks (dry)', nameHindi: 'सोया चंक्स', proteinPer100g: 52.4, calsPer100g: 345, category: 'protein', isVegetarian: true },
  { id: '2', name: 'Whey Protein Isolate', nameHindi: 'व्हे प्रोटीन', proteinPer100g: 90.0, calsPer100g: 370, category: 'supplement', isVegetarian: false },
  { id: '3', name: 'Chicken Breast (cooked)', nameHindi: 'चिकन ब्रेस्ट', proteinPer100g: 31.02, calsPer100g: 165, category: 'protein', isVegetarian: false },
  { id: '4', name: 'Pumpkin Seeds', nameHindi: 'कद्दू के बीज', proteinPer100g: 30.23, calsPer100g: 559, category: 'snack', isVegetarian: true },
  { id: '5', name: 'Peanuts (roasted)', nameHindi: 'मूंगफली', proteinPer100g: 26.15, calsPer100g: 567, category: 'snack', isVegetarian: true },
  { id: '6', name: 'Mutton / Goat (cooked)', nameHindi: 'मटन', proteinPer100g: 25.0, calsPer100g: 250, category: 'protein', isVegetarian: false },
  { id: '7', name: 'Tandoori Chicken', nameHindi: 'तंदूरी चिकन', proteinPer100g: 24.5, calsPer100g: 165, category: 'protein', isVegetarian: false },
  { id: '8', name: 'Cheese (processed)', nameHindi: 'चीज़', proteinPer100g: 22.0, calsPer100g: 330, category: 'dairy', isVegetarian: true },
  { id: '9', name: 'Almonds', nameHindi: 'बादाम', proteinPer100g: 21.15, calsPer100g: 579, category: 'snack', isVegetarian: true },
  { id: '10', name: 'Sattu', nameHindi: 'सत्तू', proteinPer100g: 20.6, calsPer100g: 406, category: 'protein', isVegetarian: true },
  { id: '11', name: 'Roasted Chana', nameHindi: 'भुने चने', proteinPer100g: 20.47, calsPer100g: 364, category: 'snack', isVegetarian: true },
  { id: '12', name: 'Paneer', nameHindi: 'पनीर', proteinPer100g: 18.3, calsPer100g: 265, category: 'dairy', isVegetarian: true },
  { id: '13', name: 'Fish — Pomfret (cooked)', nameHindi: 'पापलेट', proteinPer100g: 19.3, calsPer100g: 120, category: 'protein', isVegetarian: false },
  { id: '14', name: 'Egg (whole, boiled)', nameHindi: 'अंडा', proteinPer100g: 12.56, calsPer100g: 155, category: 'protein', isVegetarian: false },
  { id: '15', name: 'Greek Yogurt', nameHindi: 'ग्रीक योगर्ट', proteinPer100g: 10.0, calsPer100g: 97, category: 'dairy', isVegetarian: true },
  { id: '16', name: 'Masoor Dal (cooked)', nameHindi: 'मसूर दाल', proteinPer100g: 9.02, calsPer100g: 116, category: 'dal', isVegetarian: true },
  { id: '17', name: 'Rajma (cooked)', nameHindi: 'राजमा', proteinPer100g: 8.67, calsPer100g: 127, category: 'dal', isVegetarian: true },
  { id: '18', name: 'Chole (cooked)', nameHindi: 'छोले', proteinPer100g: 8.86, calsPer100g: 164, category: 'dal', isVegetarian: true },
  { id: '19', name: 'Tofu (firm)', nameHindi: 'टोफू', proteinPer100g: 8.08, calsPer100g: 76, category: 'protein', isVegetarian: true },
  { id: '20', name: 'Moong Dal (cooked)', nameHindi: 'मूंग दाल', proteinPer100g: 7.02, calsPer100g: 105, category: 'dal', isVegetarian: true },
  { id: '21', name: 'Idli', nameHindi: 'इडली', proteinPer100g: 5.0, calsPer100g: 130, category: 'grain', isVegetarian: true },
  { id: '22', name: 'Roti / Chapati', nameHindi: 'रोटी', proteinPer100g: 7.85, calsPer100g: 240, category: 'grain', isVegetarian: true },
];

const CATEGORIES = ['all', 'protein', 'dal', 'dairy', 'grain', 'snack', 'supplement'];
const CAT_LABELS: Record<string, string> = { all: '🍽️ All', protein: '💪 Protein', dal: '🫘 Dal', dairy: '🥛 Dairy', grain: '🌾 Grain', snack: '🥜 Snack', supplement: '💊 Supplement' };

export default function FoodsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);

  const filtered = useMemo(() => FOODS.filter((f) => {
    const matchesSearch = !search || f.name.toLowerCase().includes(search.toLowerCase()) || f.nameHindi.includes(search);
    const matchesCategory = category === 'all' || f.category === category;
    const matchesVeg = !vegOnly || f.isVegetarian;
    return matchesSearch && matchesCategory && matchesVeg;
  }), [search, category, vegOnly]);

  return (
    <div className="min-h-screen bg-navy">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-nunito text-3xl font-bold text-white mb-2">Indian Food Database</h1>
        <p className="text-navy-400 mb-8 font-inter">Browse 100+ Indian foods with accurate protein data from ICMR &amp; USDA</p>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-500" />
            <input
              type="text"
              placeholder="Search foods… (e.g., paneer, dal, chicken)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-dark pl-12 w-full"
            />
          </div>
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-inter font-semibold transition-all ${
              vegOnly ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'border-white/10 bg-white/5 text-navy-300 hover:border-emerald-500/50'
            }`}
          >
            <Leaf className="w-4 h-4" /> Veg Only
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`pill ${category === cat ? 'pill-active' : ''}`}>
              {CAT_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/5 text-xs font-semibold text-navy-400 uppercase tracking-wider font-inter">
            <div className="col-span-4">Food</div>
            <div className="col-span-2">Hindi Name</div>
            <div className="col-span-2 text-right">Protein/100g</div>
            <div className="col-span-2 text-right">Calories/100g</div>
            <div className="col-span-1 text-center">Diet</div>
            <div className="col-span-1 text-center">Category</div>
          </div>

          {filtered.map((food, i) => (
            <div key={food.id} className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors hover:bg-saffron-500/5 ${i !== filtered.length - 1 ? 'border-b border-white/5' : ''}`}>
              <div className="col-span-4 font-inter font-medium text-white">{food.name}</div>
              <div className="col-span-2 text-navy-400 text-sm font-inter">{food.nameHindi}</div>
              <div className="col-span-2 text-right">
                <span className="text-saffron-400 font-nunito font-bold text-lg">{food.proteinPer100g}g</span>
              </div>
              <div className="col-span-2 text-right text-navy-400 font-inter text-sm">{food.calsPer100g} kcal</div>
              <div className="col-span-1 text-center">
                <span className={`inline-flex w-5 h-5 rounded border-2 items-center justify-center text-xs ${food.isVegetarian ? 'border-emerald-500 text-emerald-500' : 'border-red-500 text-red-500'}`}>●</span>
              </div>
              <div className="col-span-1 text-center">
                <span className="px-2 py-1 rounded-full text-xs bg-white/5 text-navy-400 border border-white/10 capitalize font-inter">{food.category}</span>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="px-6 py-16 text-center text-navy-500 font-inter">
              <p className="text-lg mb-2">No foods found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        <p className="text-center text-navy-600 text-sm mt-6 font-inter">
          Showing {filtered.length} of {FOODS.length} foods · Sources: ICMR, USDA
        </p>
      </main>
    </div>
  );
}

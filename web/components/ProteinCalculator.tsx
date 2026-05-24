'use client';

import { useState, useMemo } from 'react';
import { Calculator, Sparkles, ArrowRight, Podcast } from 'lucide-react';

// ===== CONSTANTS =====
const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentary', emoji: '🪑', multiplier: 0.8 },
  { key: 'light', label: 'Light', emoji: '🚶', multiplier: 1.0 },
  { key: 'moderate', label: 'Moderate', emoji: '🏃', multiplier: 1.2 },
  { key: 'active', label: 'Active', emoji: '💪', multiplier: 1.4 },
  { key: 'very_active', label: 'Athlete', emoji: '🏋️', multiplier: 1.6 },
];

const DIET_TYPES = [
  { key: 'vegetarian', label: 'Vegetarian', emoji: '🥬', absorptionFactor: 1.1 },
  { key: 'vegan', label: 'Vegan', emoji: '🌱', absorptionFactor: 1.1 },
  { key: 'eggetarian', label: 'Eggetarian', emoji: '🥚', absorptionFactor: 1.0 },
  { key: 'non_vegetarian', label: 'Non-Veg', emoji: '🍗', absorptionFactor: 1.0 },
];

// Food equivalents to help users visualize their goal
const FOOD_EQUIVALENTS = [
  { name: 'boiled eggs', emoji: '🥚', proteinG: 6.3, unit: '' },
  { name: 'paneer (100g)', emoji: '🧀', proteinG: 18.3, unit: '' },
  { name: 'dal bowls', emoji: '🍲', proteinG: 9, unit: '' },
  { name: 'glasses of milk', emoji: '🥛', proteinG: 8.5, unit: '' },
  { name: 'chicken breast (100g)', emoji: '🍗', proteinG: 31, unit: '' },
  { name: 'curd bowls (200ml)', emoji: '🫙', proteinG: 6, unit: '' },
];

function getEquivalentFoods(goalG: number, dietType: string): string {
  const isVeg = dietType === 'vegetarian' || dietType === 'vegan';

  if (isVeg) {
    // 200g paneer + 2 dal bowls + 2 glasses milk + 50g roasted chana
    const paneerG = Math.round((goalG * 0.3) / 18.3 * 100);
    const dalBowls = Math.round((goalG * 0.25) / 9);
    const milkGlasses = Math.round((goalG * 0.2) / 8.5);
    const chanaG = Math.round((goalG * 0.25) / 20.5 * 100);
    return `≈ ${paneerG}g paneer + ${dalBowls} bowl${dalBowls > 1 ? 's' : ''} dal + ${milkGlasses} glass${milkGlasses > 1 ? 'es' : ''} milk + ${chanaG}g roasted chana`;
  } else {
    const eggs = Math.round((goalG * 0.2) / 6.3);
    const chickenG = Math.round((goalG * 0.35) / 31 * 100);
    const dalBowls = Math.round((goalG * 0.2) / 9);
    const milkGlasses = Math.round((goalG * 0.25) / 8.5);
    return `≈ ${eggs} egg${eggs > 1 ? 's' : ''} + ${chickenG}g chicken + ${dalBowls} bowl${dalBowls > 1 ? 's' : ''} dal + ${milkGlasses} glass${milkGlasses > 1 ? 'es' : ''} milk`;
  }
}

// ===== MINI PROGRESS RING =====
function MiniProgressRing({ percentage }: { percentage: number }) {
  const size = 160;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const capped = Math.min(percentage, 100);
  const offset = circumference - (capped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#calcGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
        <defs>
          <linearGradient id="calcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// ===== MAIN COMPONENT =====
export default function ProteinCalculator() {
  const [weight, setWeight] = useState(65);
  const [age, setAge] = useState(28);
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [dietType, setDietType] = useState('vegetarian');

  const result = useMemo(() => {
    const activity = ACTIVITY_LEVELS.find(a => a.key === activityLevel)!;
    const diet = DIET_TYPES.find(d => d.key === dietType)!;
    const ageFactor = age >= 60 ? 1.2 : age <= 18 ? 1.1 : 1.0;
    const goal = Math.round(weight * activity.multiplier * ageFactor * diet.absorptionFactor * 10) / 10;
    const equivalent = getEquivalentFoods(goal, dietType);
    // Scale percentage based on a "typical" max of 150g for ring visualization
    const ringPct = Math.round((goal / 150) * 100);

    return { goal, ageFactor, equivalent, ringPct, multiplier: activity.multiplier, absorptionFactor: diet.absorptionFactor };
  }, [weight, age, activityLevel, dietType]);

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-saffron-500/[0.03] to-transparent" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-saffron-500/30 bg-saffron-500/10 px-4 py-2 mb-6">
            <Calculator className="h-4 w-4 text-saffron-400" />
            <span className="text-sm font-medium text-saffron-300">Interactive Calculator</span>
          </div>
          <h2 className="section-heading">
            How Much Protein Do <span className="gradient-saffron-text">You</span> Need?
          </h2>
          <p className="section-subheading max-w-xl mx-auto">
            Calculate your personalized daily protein goal based on the formula from the podcast.
          </p>
        </div>

        {/* Calculator Card */}
        <div className="glass-card p-8 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Left: Inputs */}
            <div className="space-y-8">
              {/* Weight Slider */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="font-inter text-sm font-medium text-navy-300">Weight</label>
                  <span className="font-nunito text-lg font-bold text-saffron-400">{weight} kg</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={120}
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-navy-700 accent-saffron-500
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-saffron-500
                    [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-saffron-500/30
                    [&::-webkit-slider-thumb]:cursor-grab"
                />
                <div className="flex justify-between text-xs text-navy-600 mt-1">
                  <span>30 kg</span>
                  <span>120 kg</span>
                </div>
              </div>

              {/* Age Slider */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="font-inter text-sm font-medium text-navy-300">Age</label>
                  <span className="font-nunito text-lg font-bold text-saffron-400">
                    {age} yrs
                    {age >= 60 && <span className="text-xs text-emerald-400 ml-2">+20% senior boost</span>}
                    {age <= 18 && <span className="text-xs text-sky-400 ml-2">+10% growth boost</span>}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={80}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-navy-700 accent-saffron-500
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-saffron-500
                    [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-saffron-500/30
                    [&::-webkit-slider-thumb]:cursor-grab"
                />
                <div className="flex justify-between text-xs text-navy-600 mt-1">
                  <span>15 yrs</span>
                  <span>80 yrs</span>
                </div>
              </div>

              {/* Activity Level */}
              <div>
                <label className="font-inter text-sm font-medium text-navy-300 block mb-3">Activity Level</label>
                <div className="grid grid-cols-5 gap-2">
                  {ACTIVITY_LEVELS.map((level) => (
                    <button
                      key={level.key}
                      onClick={() => setActivityLevel(level.key)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                        activityLevel === level.key
                          ? 'border-saffron-500/50 bg-saffron-500/15 text-saffron-400 shadow-lg shadow-saffron-500/10'
                          : 'border-white/10 bg-white/5 text-navy-400 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-xl">{level.emoji}</span>
                      <span className="text-[10px] font-medium leading-tight">{level.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Diet Type */}
              <div>
                <label className="font-inter text-sm font-medium text-navy-300 block mb-3">Diet Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {DIET_TYPES.map((diet) => (
                    <button
                      key={diet.key}
                      onClick={() => setDietType(diet.key)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                        dietType === diet.key
                          ? 'border-saffron-500/50 bg-saffron-500/15 text-saffron-400 shadow-lg shadow-saffron-500/10'
                          : 'border-white/10 bg-white/5 text-navy-400 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-xl">{diet.emoji}</span>
                      <span className="text-[10px] font-medium leading-tight">{diet.label}</span>
                      {(diet.key === 'vegetarian' || diet.key === 'vegan') && dietType === diet.key && (
                        <span className="text-[8px] text-emerald-400">+10% absorption</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Result */}
            <div className="flex flex-col items-center justify-center text-center">
              {/* Progress Ring */}
              <div className="relative mb-6">
                <MiniProgressRing percentage={result.ringPct} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-nunito text-4xl font-extrabold text-white">
                    {result.goal}g
                  </span>
                  <span className="text-sm text-navy-400 font-inter">per day</span>
                </div>
              </div>

              {/* Formula breakdown */}
              <div className="w-full p-4 rounded-xl bg-white/5 border border-white/10 mb-6 text-left">
                <p className="text-xs text-navy-500 font-inter mb-2">Formula breakdown:</p>
                <p className="text-sm text-navy-300 font-mono">
                  {weight}kg × {result.multiplier} × {result.ageFactor} × {result.absorptionFactor} = <span className="text-saffron-400 font-bold">{result.goal}g</span>
                </p>
              </div>

              {/* Food equivalents */}
              <div className="w-full p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 mb-6">
                <p className="text-sm text-emerald-400 font-inter font-medium mb-1">That looks like:</p>
                <p className="text-sm text-navy-300 font-inter leading-relaxed">
                  {result.equivalent}
                </p>
              </div>

              {/* CTA */}
              <a href="/dashboard" className="btn-primary w-full text-center py-3">
                <Sparkles className="h-4 w-4" />
                Track this automatically
                <ArrowRight className="h-4 w-4" />
              </a>

              {/* Podcast credit */}
              <div className="mt-4 flex items-center gap-2 text-navy-600 text-xs">
                <Podcast className="h-3 w-3" />
                <span>Formula based on Prashant Desai (Stanford) via Figuring Out FO501</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Plus,
  Flame,
  TrendingUp,
  Utensils,
  Sun,
  Coffee,
  Moon,
  Apple,
  ChevronRight,
  Zap,
  Bot,
  Sparkles,
  Star,
} from "lucide-react";
import ShareCard from "../../components/ShareCard";

// ===== MOCK DATA =====
const dailyGoal = 75;
const consumed = 52;
const percentage = Math.round((consumed / dailyGoal) * 100);
const remaining = dailyGoal - consumed;

const weeklyData = [
  { day: "Mon", protein: 62, goal: 75 },
  { day: "Tue", protein: 71, goal: 75 },
  { day: "Wed", protein: 55, goal: 75 },
  { day: "Thu", protein: 78, goal: 75 },
  { day: "Fri", protein: 68, goal: 75 },
  { day: "Sat", protein: 45, goal: 75 },
  { day: "Sun", protein: 52, goal: 75 },
];

const meals = [
  {
    id: 1,
    name: "Breakfast",
    icon: Coffee,
    time: "8:30 AM",
    items: [
      { name: "Paneer Paratha (2)", protein: 14 },
      { name: "Curd (200ml)", protein: 6 },
    ],
    totalProtein: 20,
    color: "from-amber-500 to-orange-500",
  },
  {
    id: 2,
    name: "Lunch",
    icon: Sun,
    time: "1:00 PM",
    items: [
      { name: "Rajma (1 bowl)", protein: 9 },
      { name: "Rice (1 plate)", protein: 4 },
      { name: "Raita (1 bowl)", protein: 5 },
    ],
    totalProtein: 18,
    color: "from-saffron-500 to-red-500",
  },
  {
    id: 3,
    name: "Snack",
    icon: Apple,
    time: "4:30 PM",
    items: [
      { name: "Roasted Chana (50g)", protein: 10 },
      { name: "Buttermilk (200ml)", protein: 4 },
    ],
    totalProtein: 14,
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: 4,
    name: "Dinner",
    icon: Moon,
    time: "Planned",
    items: [],
    totalProtein: 0,
    color: "from-violet-500 to-purple-500",
  },
];

const quickAddFoods = [
  { name: "Egg (1 boiled)", protein: 6, emoji: "🥚" },
  { name: "Dal (1 bowl)", protein: 9, emoji: "🍲" },
  { name: "Paneer (100g)", protein: 18, emoji: "🧀" },
  { name: "Chicken (100g)", protein: 25, emoji: "🍗" },
  { name: "Curd (200ml)", protein: 6, emoji: "🥛" },
  { name: "Chana (50g)", protein: 10, emoji: "🫘" },
];

// ===== MOCK XP DATA =====
const MOCK_XP = {
  xp: 1650,
  level: 4,
  levelName: "Protein Warrior",
  levelEmoji: "💪",
  nextLevel: { name: "Elite", xpRequired: 3000 },
  progressToNext: 19,
};

// ===== MOCK AI INSIGHT =====
const MOCK_AI_INSIGHT =
  "You tend to log protein only twice a day. A glass of milk before bed adds 8.5g effortlessly — that alone would push you past your goal 4 days this week.";

// SVG Progress Ring Component
function ProgressRing({
  progress,
  size = 220,
  strokeWidth = 12,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#progressGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="progress-ring-circle"
        />
        <defs>
          <linearGradient
            id="progressGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-nunito text-5xl font-extrabold text-white">
          {consumed}g
        </span>
        <span className="text-sm text-navy-400 mt-1">
          of {dailyGoal}g goal
        </span>
        <span className="text-xs text-emerald-400 font-medium mt-2">
          {remaining}g remaining
        </span>
      </div>
    </div>
  );
}

// Custom Tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 !rounded-xl border border-white/10">
        <p className="font-nunito font-bold text-white text-sm">{label}</p>
        <p className="text-saffron-400 text-sm">
          Protein: {payload[0].value}g
        </p>
        <p className="text-navy-400 text-xs">Goal: {payload[1]?.value || dailyGoal}g</p>
      </div>
    );
  }
  return null;
}

export default function DashboardPage() {
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  return (
    <div className="relative min-h-screen">
      {/* Background effects */}
      <div className="hero-gradient fixed inset-0 pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🙏</span>
              <h1 className="font-nunito text-3xl font-bold text-white">
                Good Afternoon!
              </h1>
            </div>
            <p className="text-navy-400">
              Sunday, 24 Nov 2024 • Let&apos;s hit your protein goal today
            </p>
          </div>
          {/* Share button */}
          <ShareCard />
        </div>

        {/* ===== AI INSIGHT CARD ===== */}
        <div className="mb-6 glass-card p-5 border-amber-500/20 animate-ai-glow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl" />
          <div className="relative z-10 flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center">
              <Bot className="h-5 w-5 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-amber-400 font-inter uppercase tracking-wider">
                  AI Insight
                </span>
                <span className="text-[10px] text-navy-600 font-inter">
                  · Powered by Claude
                </span>
              </div>
              <p className="text-sm text-navy-200 font-inter leading-relaxed">
                &ldquo;{MOCK_AI_INSIGHT}&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ===== LEFT COLUMN: Progress Ring ===== */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card p-8 flex flex-col items-center">
              <h2 className="font-nunito text-lg font-bold text-white mb-6 self-start">
                Today&apos;s Progress
              </h2>

              <ProgressRing progress={percentage} />

              {/* Percentage badge */}
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-saffron-500/10 border border-saffron-500/20 px-4 py-2">
                <Zap className="h-4 w-4 text-saffron-400" />
                <span className="text-sm font-semibold text-saffron-400">
                  {percentage}% complete
                </span>
              </div>

              {/* Streak */}
              <div className="mt-6 w-full p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Flame className="h-6 w-6 text-saffron-400" />
                  <div>
                    <p className="font-nunito font-bold text-white text-sm">
                      5 Day Streak
                    </p>
                    <p className="text-xs text-navy-400">Keep it going!</p>
                  </div>
                </div>
                <span className="text-2xl">🔥</span>
              </div>

              {/* Quick Stats */}
              <div className="mt-4 w-full grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                  <p className="font-nunito text-xl font-bold text-emerald-400">
                    3
                  </p>
                  <p className="text-xs text-navy-400">Meals logged</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                  <p className="font-nunito text-xl font-bold text-saffron-400">
                    1,240
                  </p>
                  <p className="text-xs text-navy-400">Calories</p>
                </div>
              </div>
            </div>

            {/* ===== XP / LEVEL CARD ===== */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-saffron-400" />
                  <h3 className="font-nunito text-sm font-bold text-white">Level {MOCK_XP.level}</h3>
                </div>
                <span className="text-xs text-saffron-400 font-inter font-semibold">
                  {MOCK_XP.levelEmoji} {MOCK_XP.levelName}
                </span>
              </div>

              {/* XP Bar */}
              <div className="w-full h-3 rounded-full bg-navy-800 overflow-hidden mb-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-saffron-500 to-emerald-500 animate-xp-shimmer"
                  style={{ width: `${MOCK_XP.progressToNext}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-navy-500 font-inter">
                <span>{MOCK_XP.xp} XP</span>
                <span>Next: {MOCK_XP.nextLevel.name} ({MOCK_XP.nextLevel.xpRequired} XP)</span>
              </div>

              {/* Recent XP gains */}
              <div className="mt-4 space-y-1.5">
                {[
                  { action: "Meal logged", xp: "+10 XP", time: "2 min ago" },
                  { action: "Goal achieved", xp: "+50 XP", time: "Yesterday" },
                  { action: "Streak day", xp: "+25 XP", time: "Yesterday" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-navy-400 font-inter">{item.action}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-saffron-400 font-medium font-inter">{item.xp}</span>
                      <span className="text-navy-600 font-inter text-[10px]">{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ===== RIGHT COLUMN: Chart + Meals ===== */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weekly Trend Chart */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-nunito text-lg font-bold text-white">
                    7-Day Protein Trend
                  </h2>
                  <p className="text-sm text-navy-400">
                    Avg: 62g/day • Goal: {dailyGoal}g/day
                  </p>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  <TrendingUp className="h-4 w-4" />
                  <span>+12% vs last week</span>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient
                        id="proteinGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#F97316"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor="#F97316"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.05)"
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#475569"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#475569"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}g`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="protein"
                      stroke="#F97316"
                      strokeWidth={3}
                      fill="url(#proteinGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="goal"
                      stroke="#10B981"
                      strokeWidth={1.5}
                      strokeDasharray="5 5"
                      fill="none"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-6 mt-4 text-xs text-navy-400">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-saffron-500" />
                  <span>Protein Intake</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 mt-0.5" />
                  <span>Daily Goal</span>
                </div>
              </div>
            </div>

            {/* Meal Breakdown */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-nunito text-lg font-bold text-white">
                  Meal Breakdown
                </h2>
                <button
                  onClick={() => setShowQuickAdd(!showQuickAdd)}
                  className="btn-primary text-sm px-4 py-2"
                >
                  <Plus className="h-4 w-4" />
                  Quick Add
                </button>
              </div>

              {/* Quick Add Panel */}
              {showQuickAdd && (
                <div className="mb-6 p-4 rounded-xl bg-saffron-500/5 border border-saffron-500/20 animate-scale-in">
                  <p className="text-sm font-medium text-saffron-400 mb-3">
                    Quick Add — Tap a food
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {quickAddFoods.map((food, i) => (
                      <button
                        key={i}
                        className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-saffron-500/30 hover:bg-white/10 transition-all text-left group"
                      >
                        <span className="text-xl">{food.emoji}</span>
                        <div>
                          <p className="text-xs text-white font-medium group-hover:text-saffron-400 transition-colors">
                            {food.name}
                          </p>
                          <p className="text-xs text-navy-400">
                            {food.protein}g protein
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Meal Cards */}
              <div className="space-y-4">
                {meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="group flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all cursor-pointer"
                  >
                    <div
                      className={`flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${meal.color} flex items-center justify-center shadow-lg`}
                    >
                      <meal.icon className="h-5 w-5 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-nunito font-bold text-white text-sm">
                          {meal.name}
                        </h3>
                        <span className="text-xs text-navy-400">
                          {meal.time}
                        </span>
                      </div>
                      {meal.items.length > 0 ? (
                        <div className="space-y-0.5">
                          {meal.items.map((item, j) => (
                            <div
                              key={j}
                              className="flex items-center justify-between"
                            >
                              <span className="text-xs text-navy-400">
                                {item.name}
                              </span>
                              <span className="text-xs text-navy-300 font-medium">
                                {item.protein}g
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-navy-500 italic">
                          Not logged yet — tap to add
                        </p>
                      )}
                    </div>

                    <div className="flex-shrink-0 text-right">
                      <span
                        className={`font-nunito text-lg font-bold ${
                          meal.totalProtein > 0
                            ? "text-saffron-400"
                            : "text-navy-600"
                        }`}
                      >
                        {meal.totalProtein}g
                      </span>
                    </div>

                    <ChevronRight className="h-4 w-4 text-navy-600 group-hover:text-navy-400 transition-colors flex-shrink-0 mt-3" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

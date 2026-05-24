'use client';

import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, Flame, Trophy, Download, Calendar } from 'lucide-react';
import ProteinHeatmap from '../../components/ProteinHeatmap';

const weeklyData = [
  { day: 'Mon', protein: 62, goal: 78 },
  { day: 'Tue', protein: 75, goal: 78 },
  { day: 'Wed', protein: 58, goal: 78 },
  { day: 'Thu', protein: 82, goal: 78 },
  { day: 'Fri', protein: 71, goal: 78 },
  { day: 'Sat', protein: 88, goal: 78 },
  { day: 'Sun', protein: 45, goal: 78 },
];

const monthlyData = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`, protein: Math.floor(40 + Math.random() * 50), goal: 78,
}));

const sourceData = [
  { source: 'Breakfast', protein: 18 },
  { source: 'Lunch', protein: 28 },
  { source: 'Dinner', protein: 24 },
  { source: 'Snacks', protein: 12 },
];

const achievements = [
  { type: 'STREAK_7', name: '7-Day Warrior 🔥', earned: true, desc: 'Hit your goal for 7 consecutive days' },
  { type: 'PROTEIN_PRO', name: 'Protein Pro 🥇', earned: true, desc: 'Logged 50+ meals' },
  { type: 'GOAL_10X', name: 'Goal Crusher ⚡', earned: true, desc: 'Hit your daily goal 10 times' },
  { type: 'STREAK_14', name: 'Protein Fortnight 💪', earned: false, desc: '14-day protein streak' },
  { type: 'STREAK_30', name: 'Monthly Champion 🏆', earned: false, desc: '30 days of consistency' },
  { type: 'WEEK_PERFECT', name: 'Perfect Week ✨', earned: false, desc: 'Hit 100% every day for a week' },
];

const TOOLTIP_STYLE = { backgroundColor: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontFamily: 'Inter, sans-serif' };

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const chartData = period === 'weekly' ? weeklyData : monthlyData;

  return (
    <div className="min-h-screen bg-navy">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-nunito text-3xl font-bold text-white">Analytics</h1>
            <p className="text-navy-400 font-inter mt-1">Track your protein journey</p>
          </div>
          <div className="flex gap-3">
            <div className="flex bg-navy-800 rounded-xl p-1 border border-white/10">
              {(['weekly', 'monthly'] as const).map((p) => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-lg text-sm font-inter font-medium transition-all capitalize ${period === p ? 'gradient-saffron text-white shadow-md' : 'text-navy-400 hover:text-white'}`}>
                  {p}
                </button>
              ))}
            </div>
            <button className="btn-primary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> Export PDF
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Avg Daily Protein', value: '68.7g', icon: TrendingUp, color: 'text-saffron-400' },
            { label: 'Current Streak', value: '12 days', icon: Flame, color: 'text-orange-400' },
            { label: 'Goal Met Days', value: '5/7', icon: Calendar, color: 'text-emerald-400' },
            { label: 'Badges Earned', value: '3/6', icon: Trophy, color: 'text-yellow-400' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-5">
              <div className="flex items-center gap-3 mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="text-xs text-navy-400 font-inter uppercase tracking-wide">{stat.label}</span>
              </div>
              <p className={`text-2xl font-nunito font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Protein Trend Chart */}
        <div className="glass-card p-6 mb-8">
          <h2 className="font-nunito text-lg font-semibold text-white mb-6">Protein vs Goal</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="proteinGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} fontFamily="Inter" />
                <YAxis stroke="#64748B" fontSize={12} fontFamily="Inter" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="goal" stroke="rgba(255,255,255,0.15)" fill="none" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="protein" stroke="#F97316" fill="url(#proteinGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Protein Heatmap */}
        <div className="mb-8">
          <ProteinHeatmap />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Meal Distribution */}
          <div className="glass-card p-6">
            <h2 className="font-nunito text-lg font-semibold text-white mb-6">Protein by Meal</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" stroke="#64748B" fontSize={12} fontFamily="Inter" />
                  <YAxis type="category" dataKey="source" stroke="#64748B" fontSize={12} fontFamily="Inter" width={75} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="protein" fill="#F97316" radius={[0, 8, 8, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Streak */}
          <div className="glass-card p-6 flex flex-col justify-center items-center text-center">
            <h2 className="font-nunito text-lg font-semibold text-white mb-6 self-start">🔥 Streak</h2>
            <div className="text-8xl font-nunito font-bold text-saffron-400 animate-pulse-glow mb-2">12</div>
            <p className="text-navy-300 text-lg font-inter">Day Current Streak</p>
            <div className="flex gap-10 mt-8">
              <div>
                <p className="text-2xl font-nunito font-bold text-white">21</p>
                <p className="text-sm text-navy-500 font-inter">Longest</p>
              </div>
              <div>
                <p className="text-2xl font-nunito font-bold text-emerald-400">May 22</p>
                <p className="text-sm text-navy-500 font-inter">Last Hit</p>
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="glass-card p-6">
          <h2 className="font-nunito text-lg font-semibold text-white mb-6">🏅 Achievement Badges</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {achievements.map((badge) => (
              <div key={badge.type} className={`achievement-badge ${!badge.earned ? 'opacity-40' : ''}`}>
                <p className="font-nunito font-bold text-white text-base">{badge.name}</p>
                <p className="text-sm text-navy-400 font-inter">{badge.desc}</p>
                {badge.earned && <span className="text-xs text-saffron-400 font-inter font-semibold">✓ Earned</span>}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

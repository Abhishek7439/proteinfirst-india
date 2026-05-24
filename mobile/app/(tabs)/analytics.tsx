import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CHART_W = width - 60;

const weeklyData = [
  { day: 'Mon', protein: 62, goal: 78 },
  { day: 'Tue', protein: 75, goal: 78 },
  { day: 'Wed', protein: 58, goal: 78 },
  { day: 'Thu', protein: 82, goal: 78 },
  { day: 'Fri', protein: 71, goal: 78 },
  { day: 'Sat', protein: 88, goal: 78 },
  { day: 'Sun', protein: 45, goal: 78 },
];

const badges = [
  { name: '7-Day Warrior 🔥', desc: '7 consecutive days', earned: true },
  { name: 'Protein Pro 🥇', desc: '50+ meals logged', earned: true },
  { name: 'Goal Crusher ⚡', desc: 'Hit goal 10 times', earned: true },
  { name: 'Fortnight 💪', desc: '14-day streak', earned: false },
  { name: 'Monthly 🏆', desc: '30-day streak', earned: false },
  { name: 'Perfect Week ✨', desc: '100% every day', earned: false },
];

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const maxProtein = Math.max(...weeklyData.map((d) => d.protein), 78);
  const barW = (CHART_W - weeklyData.length * 8) / weeklyData.length;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Track your protein journey</Text>

        {/* Period Toggle */}
        <View style={styles.toggleRow}>
          {(['week', 'month'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.toggle, period === p && styles.toggleActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.toggleText, period === p && styles.toggleTextActive]}>
                {p === 'week' ? 'Weekly' : 'Monthly'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Avg Protein', value: '68.7g', color: '#F97316' },
            { label: 'Streak', value: '12 🔥', color: '#FB923C' },
            { label: 'Goal Met', value: '5/7', color: '#10B981' },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Bar Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Daily Protein</Text>
          <Svg width={CHART_W} height={180}>
            {/* Goal line */}
            <Rect x={0} y={180 - (78 / maxProtein) * 160} width={CHART_W} height={1} fill="#334155" />
            {/* Bars */}
            {weeklyData.map((d, i) => {
              const barH = (d.protein / maxProtein) * 160;
              const x = i * (barW + 8) + 4;
              const isGoalMet = d.protein >= d.goal * 0.8;
              return (
                <Rect
                  key={d.day}
                  x={x}
                  y={180 - barH - 10}
                  width={barW}
                  height={barH}
                  rx={6}
                  fill={isGoalMet ? '#F97316' : '#475569'}
                  opacity={0.85}
                />
              );
            })}
          </Svg>
          <View style={styles.chartLabels}>
            {weeklyData.map((d) => (
              <Text key={d.day} style={styles.chartLabel}>{d.day}</Text>
            ))}
          </View>
        </View>

        {/* Streak Card */}
        <View style={styles.streakCard}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.streakValue}>12 Day Streak</Text>
            <Text style={styles.streakSub}>Longest: 21 days · Keep going!</Text>
          </View>
        </View>

        {/* Badges */}
        <Text style={styles.badgeTitle}>🏅 Achievement Badges</Text>
        <View style={styles.badgeGrid}>
          {badges.map((b) => (
            <View key={b.name} style={[styles.badgeCard, !b.earned && styles.badgeLocked]}>
              <Text style={styles.badgeName}>{b.name}</Text>
              <Text style={styles.badgeDesc}>{b.desc}</Text>
              {b.earned && <Text style={styles.badgeEarned}>✓ Earned</Text>}
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 56 },
  scroll: { padding: 20 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 2, marginBottom: 20 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  toggle: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleActive: { backgroundColor: '#F97316' },
  toggleText: { color: '#64748B', fontWeight: '600' },
  toggleTextActive: { color: '#fff' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: '#1E293B', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, color: '#64748B', marginTop: 4 },
  chartCard: { backgroundColor: '#1E293B', borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 16 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingHorizontal: 4 },
  chartLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  streakCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 18, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#F97316', gap: 16 },
  streakEmoji: { fontSize: 40 },
  streakValue: { fontSize: 20, fontWeight: '800', color: '#F97316' },
  streakSub: { fontSize: 13, color: '#94A3B8', marginTop: 2 },
  badgeTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 12 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeCard: { width: '48%', backgroundColor: '#1E293B', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#334155' },
  badgeLocked: { opacity: 0.4 },
  badgeName: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 4 },
  badgeDesc: { fontSize: 11, color: '#64748B' },
  badgeEarned: { fontSize: 11, color: '#F97316', marginTop: 6, fontWeight: '700' },
});

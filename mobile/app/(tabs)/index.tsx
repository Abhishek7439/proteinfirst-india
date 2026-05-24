import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');
const RING_SIZE = width * 0.55;
const STROKE = 14;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const QUOTES = [
  "Protein is the building block of life — Prashant Desai",
  "Indians are protein deficient. You don't have to be. 🇮🇳",
  "Every dal, every paneer, every egg counts! 💪",
  "Small protein wins add up to big health gains",
  "Consistency beats perfection. Log your meals! 📱",
];

// Mock data
const CONSUMED = 52;
const GOAL = 78;
const PERCENTAGE = Math.round((CONSUMED / GOAL) * 100);

const MEALS = [
  { id: '1', name: 'Paneer Tikka', time: '12:30 PM', proteinG: 18, mealType: 'lunch', emoji: '🧀' },
  { id: '2', name: 'Moong Dal + Roti', time: '9:00 AM', proteinG: 14, mealType: 'breakfast', emoji: '🫘' },
  { id: '3', name: '3 Boiled Eggs', time: '7:30 AM', proteinG: 18, mealType: 'breakfast', emoji: '🥚' },
];

const BREAKDOWN = [
  { type: 'Breakfast', g: 32, color: '#F97316' },
  { type: 'Lunch', g: 18, color: '#FB923C' },
  { type: 'Dinner', g: 0, color: '#475569' },
  { type: 'Snacks', g: 2, color: '#FDBA74' },
];

export default function HomeScreen() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const strokeDashoffset = CIRCUMFERENCE - (CIRCUMFERENCE * Math.min(PERCENTAGE, 100)) / 100;

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.date}>{now.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 12</Text>
          </View>
        </View>

        {/* Protein Ring */}
        <View style={styles.ringContainer}>
          <Svg width={RING_SIZE} height={RING_SIZE}>
            {/* Background ring */}
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke="#334155"
              strokeWidth={STROKE}
              fill="none"
            />
            {/* Progress ring */}
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke="#F97316"
              strokeWidth={STROKE}
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              rotation={-90}
              origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
            />
          </Svg>
          <View style={styles.ringCenter}>
            <Text style={styles.consumedText}>{CONSUMED}g</Text>
            <Text style={styles.goalText}>of {GOAL}g</Text>
            <Text style={styles.percentText}>{PERCENTAGE}%</Text>
          </View>
        </View>

        {/* Remaining */}
        <Text style={styles.remainingText}>
          {GOAL - CONSUMED}g remaining · Try some soya chunks (52g/100g)!
        </Text>

        {/* Meal Breakdown */}
        <View style={styles.breakdownRow}>
          {BREAKDOWN.map((b) => (
            <View key={b.type} style={styles.breakdownItem}>
              <View style={[styles.breakdownBar, { backgroundColor: b.color }]}>
                <View style={[styles.breakdownFill, { width: `${Math.min((b.g / GOAL) * 300, 100)}%`, backgroundColor: b.color }]} />
              </View>
              <Text style={styles.breakdownLabel}>{b.type}</Text>
              <Text style={styles.breakdownValue}>{b.g}g</Text>
            </View>
          ))}
        </View>

        {/* Recent Meals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>
          {MEALS.map((meal) => (
            <View key={meal.id} style={styles.mealCard}>
              <Text style={styles.mealEmoji}>{meal.emoji}</Text>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealTime}>{meal.time} · {meal.mealType}</Text>
              </View>
              <Text style={styles.mealProtein}>+{meal.proteinG}g</Text>
            </View>
          ))}
        </View>

        {/* Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"{QUOTES[quoteIndex]}"</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/log')}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { padding: 20, paddingTop: 56 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting: { fontSize: 24, fontWeight: '700', color: '#fff' },
  date: { fontSize: 14, color: '#94A3B8', marginTop: 2 },
  streakBadge: { backgroundColor: '#F97316', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  streakText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  ringContainer: { alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  ringCenter: { position: 'absolute', alignItems: 'center' },
  consumedText: { fontSize: 42, fontWeight: '800', color: '#F97316' },
  goalText: { fontSize: 16, color: '#94A3B8' },
  percentText: { fontSize: 14, fontWeight: '700', color: '#10B981', marginTop: 4 },
  remainingText: { textAlign: 'center', color: '#94A3B8', fontSize: 13, marginBottom: 24, paddingHorizontal: 20 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28, gap: 8 },
  breakdownItem: { flex: 1, alignItems: 'center' },
  breakdownBar: { width: '100%', height: 6, borderRadius: 3, backgroundColor: '#334155', marginBottom: 6, opacity: 0.4 },
  breakdownFill: { height: '100%', borderRadius: 3, opacity: 1 },
  breakdownLabel: { fontSize: 11, color: '#64748B', marginBottom: 2 },
  breakdownValue: { fontSize: 14, fontWeight: '700', color: '#fff' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 12 },
  mealCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: '#334155' },
  mealEmoji: { fontSize: 28, marginRight: 12 },
  mealInfo: { flex: 1 },
  mealName: { fontSize: 15, fontWeight: '600', color: '#fff' },
  mealTime: { fontSize: 12, color: '#64748B', marginTop: 2, textTransform: 'capitalize' },
  mealProtein: { fontSize: 18, fontWeight: '800', color: '#F97316' },
  quoteCard: { backgroundColor: '#1E293B', borderRadius: 16, padding: 20, borderLeftWidth: 3, borderLeftColor: '#F97316' },
  quoteText: { fontSize: 14, color: '#94A3B8', fontStyle: 'italic', lineHeight: 22 },
  fab: { position: 'absolute', bottom: 90, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#F97316', alignItems: 'center', justifyContent: 'center', shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
});

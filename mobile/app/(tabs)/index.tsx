import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/theme';

const { width } = Dimensions.get('window');
const GRID_SPACING = 16;
const CARD_WIDTH = (width - 40 - GRID_SPACING) / 2;
const RING_SIZE = CARD_WIDTH * 0.65;
const STROKE = 8;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Mock data
const CONSUMED = 52;
const GOAL = 78;
const PERCENTAGE = Math.round((CONSUMED / GOAL) * 100);

const MEALS = [
  { id: '1', name: 'Paneer Tikka', time: '12:30 PM', proteinG: 18, mealType: 'lunch', emoji: '🧀' },
  { id: '2', name: 'Moong Dal + Roti', time: '9:00 AM', proteinG: 14, mealType: 'breakfast', emoji: '🫘' },
];

export default function HomeScreen() {
  const strokeDashoffset = CIRCUMFERENCE - (CIRCUMFERENCE * Math.min(PERCENTAGE, 100)) / 100;
  const now = new Date();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>ProteinFirst</Text>
            <Text style={styles.dateText}>{now.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Challenge Banner */}
        <TouchableOpacity style={styles.bannerContainer}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bannerGradient}
          >
            <View style={styles.bannerContent}>
              <View>
                <Text style={styles.bannerTitle}>Daily Challenge</Text>
                <Text style={styles.bannerSubtitle}>Hit your protein goal today</Text>
              </View>
              <View style={styles.bannerIconBox}>
                <Ionicons name="trophy" size={24} color={Colors.white} />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* 2x2 Stats Grid */}
        <View style={styles.gridContainer}>
          {/* Progress Card */}
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Progress</Text>
            <View style={styles.progressRow}>
              <View>
                <Text style={styles.cardValueMain}>{CONSUMED}</Text>
                <Text style={styles.cardValueSub}>/{GOAL}g</Text>
              </View>
              <View style={styles.ringWrapper}>
                <Svg width={RING_SIZE} height={RING_SIZE}>
                  <Circle cx={RING_SIZE/2} cy={RING_SIZE/2} r={RADIUS} stroke={Colors.border} strokeWidth={STROKE} fill="none" />
                  <Circle
                    cx={RING_SIZE/2} cy={RING_SIZE/2} r={RADIUS} stroke={Colors.success} strokeWidth={STROKE} fill="none"
                    strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round" rotation={-90} origin={`${RING_SIZE/2}, ${RING_SIZE/2}`}
                  />
                </Svg>
              </View>
            </View>
          </View>

          {/* Streak Card */}
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Streak</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardValueLarge}>12</Text>
              <Text style={styles.cardUnit}>Days</Text>
            </View>
            <View style={styles.streakIndicatorRow}>
              {[1, 2, 3, 4, 5].map((_, i) => (
                <View key={i} style={[styles.streakDot, i < 4 ? styles.streakDotActive : {}]} />
              ))}
            </View>
          </View>

          {/* Meals (Submissions) Card */}
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Meals Logged</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardValueLarge}>3</Text>
            </View>
            <View style={styles.activityGrid}>
              {[...Array(15)].map((_, i) => (
                <View key={i} style={[styles.activityDot, i < 3 ? styles.activityDotActive : {}]} />
              ))}
            </View>
          </View>

          {/* AI Insight Card */}
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>AI Insight</Text>
            <View style={styles.cardBodyVertical}>
              <Text style={styles.cardValueMain}>26g</Text>
              <Text style={styles.cardValueSub}>Shortfall</Text>
            </View>
            <Text style={styles.insightMiniText}>Need dinner recommendation?</Text>
          </View>
        </View>

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Logs</Text>
          <TouchableOpacity><Text style={styles.seeAllText}>See All</Text></TouchableOpacity>
        </View>

        {/* Premium List Items */}
        {MEALS.map((meal) => (
          <TouchableOpacity key={meal.id} style={styles.listItem}>
            <View style={styles.listIconBox}>
              <Text style={styles.listEmoji}>{meal.emoji}</Text>
            </View>
            <View style={styles.listInfo}>
              <Text style={styles.listName}>{meal.name}</Text>
              <Text style={styles.listTime}>{meal.mealType} • {meal.time}</Text>
            </View>
            <Text style={styles.listValue}>+{meal.proteinG}g</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Modern FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/log')}>
        <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color={Colors.white} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { fontSize: 24, fontFamily: 'Nunito-ExtraBold', color: Colors.text },
  dateText: { fontSize: 13, fontFamily: 'Inter-Medium', color: Colors.textSecondary, marginTop: 2 },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  
  bannerContainer: { marginBottom: 24, borderRadius: 20, overflow: 'hidden' },
  bannerGradient: { padding: 20 },
  bannerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bannerTitle: { fontSize: 20, fontFamily: 'Nunito-Bold', color: Colors.white, marginBottom: 4 },
  bannerSubtitle: { fontSize: 14, fontFamily: 'Inter-Medium', color: 'rgba(255,255,255,0.8)' },
  bannerIconBox: { width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_SPACING, marginBottom: 24 },
  gridCard: { width: CARD_WIDTH, backgroundColor: Colors.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, justifyContent: 'space-between' },
  cardLabel: { fontSize: 13, fontFamily: 'Inter-Medium', color: Colors.textSecondary, marginBottom: 12 },
  
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardValueMain: { fontSize: 28, fontFamily: 'Nunito-Bold', color: Colors.text },
  cardValueSub: { fontSize: 12, fontFamily: 'Inter-Medium', color: Colors.textMuted },
  ringWrapper: { width: RING_SIZE, height: RING_SIZE },
  
  cardBody: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  cardBodyVertical: { marginBottom: 8 },
  cardValueLarge: { fontSize: 32, fontFamily: 'Nunito-ExtraBold', color: Colors.text },
  cardUnit: { fontSize: 14, fontFamily: 'Inter-Medium', color: Colors.textSecondary, marginLeft: 4 },
  
  streakIndicatorRow: { flexDirection: 'row', gap: 4 },
  streakDot: { width: 12, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  streakDotActive: { backgroundColor: Colors.success },
  
  activityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, width: '100%' },
  activityDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.border },
  activityDotActive: { backgroundColor: Colors.success },
  
  insightMiniText: { fontSize: 11, fontFamily: 'Inter-Medium', color: Colors.primaryLight },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontFamily: 'Nunito-Bold', color: Colors.text },
  seeAllText: { fontSize: 14, fontFamily: 'Inter-Medium', color: Colors.primary },
  
  listItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.border },
  listIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  listEmoji: { fontSize: 22 },
  listInfo: { flex: 1 },
  listName: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: Colors.text, marginBottom: 2 },
  listTime: { fontSize: 12, fontFamily: 'Inter-Medium', color: Colors.textMuted, textTransform: 'capitalize' },
  listValue: { fontSize: 16, fontFamily: 'Inter-Bold', color: Colors.success, marginRight: 8 },
  
  fab: { position: 'absolute', bottom: 100, right: 20, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 10 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
});

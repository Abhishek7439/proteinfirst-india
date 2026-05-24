import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const DIET_TYPES = ['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian'];

export default function ProfileScreen() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Abhishek', weightKg: '72', age: '28',
    activityLevel: 'moderate', dietType: 'vegetarian',
  });
  const [notifs, setNotifs] = useState({ morning: true, meal_reminder: true, achievement: true, weekly: true });

  const mult: Record<string, number> = { sedentary: 0.8, light: 1.0, moderate: 1.2, active: 1.4, very_active: 1.6 };
  const ageFactor = Number(profile.age) >= 60 ? 1.2 : Number(profile.age) <= 18 ? 1.1 : 1.0;
  const absorb = ['vegetarian', 'vegan'].includes(profile.dietType) ? 1.1 : 1.0;
  const goalG = Math.round(Number(profile.weightKg) * (mult[profile.activityLevel] || 1.0) * ageFactor * absorb);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name[0]}</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.email}>abhishek@example.com</Text>
          <View style={styles.goalPill}>
            <Ionicons name="fitness" size={16} color="#F97316" />
            <Text style={styles.goalPillText}>Daily Goal: {goalG}g protein</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Streak', value: '12 🔥' },
            { label: 'Meals', value: '87' },
            { label: 'Badges', value: '3/6' },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Profile Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Profile</Text>
            <TouchableOpacity onPress={() => setEditing(!editing)}>
              <Text style={styles.editBtn}>{editing ? 'Save' : 'Edit'}</Text>
            </TouchableOpacity>
          </View>

          {[
            { label: 'Weight (kg)', key: 'weightKg' },
            { label: 'Age', key: 'age' },
          ].map((f) => (
            <View key={f.key} style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              {editing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={(profile as any)[f.key]}
                  onChangeText={(v) => setProfile({ ...profile, [f.key]: v })}
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.fieldValue}>{(profile as any)[f.key]}</Text>
              )}
            </View>
          ))}

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Activity</Text>
            <Text style={styles.fieldValue}>{profile.activityLevel.replace('_', ' ')}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Diet</Text>
            <Text style={styles.fieldValue}>{profile.dietType.replace('_', ' ')}</Text>
          </View>

          {editing && (
            <>
              <Text style={styles.chipLabel}>Activity Level</Text>
              <View style={styles.chipRow}>
                {ACTIVITY_LEVELS.map((l) => (
                  <TouchableOpacity key={l} style={[styles.chip, profile.activityLevel === l && styles.chipActive]} onPress={() => setProfile({ ...profile, activityLevel: l })}>
                    <Text style={[styles.chipText, profile.activityLevel === l && styles.chipTextActive]}>{l.replace('_', ' ')}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.chipLabel}>Diet Type</Text>
              <View style={styles.chipRow}>
                {DIET_TYPES.map((d) => (
                  <TouchableOpacity key={d} style={[styles.chip, profile.dietType === d && styles.chipActive]} onPress={() => setProfile({ ...profile, dietType: d })}>
                    <Text style={[styles.chipText, profile.dietType === d && styles.chipTextActive]}>{d.replace('_', ' ')}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <View style={styles.goalBox}>
            <Ionicons name="calculator" size={18} color="#F97316" />
            <Text style={styles.goalText}>Protein Goal: <Text style={styles.goalValue}>{goalG}g/day</Text></Text>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>
          {[
            { key: 'morning', label: '🌅 Morning Reminder', desc: '8 AM daily' },
            { key: 'meal_reminder', label: '🍽️ Meal Nudge', desc: '1 PM & 9 PM' },
            { key: 'achievement', label: '🏅 Achievements', desc: 'Badge unlocks' },
            { key: 'weekly', label: '📊 Weekly Summary', desc: 'Sunday 7 PM' },
          ].map((n) => (
            <View key={n.key} style={styles.notifRow}>
              <View>
                <Text style={styles.notifLabel}>{n.label}</Text>
                <Text style={styles.notifDesc}>{n.desc}</Text>
              </View>
              <Switch
                value={(notifs as any)[n.key]}
                onValueChange={(v) => setNotifs({ ...notifs, [n.key]: v })}
                trackColor={{ false: '#334155', true: '#F97316' }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </View>

        {/* About */}
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About ProteinFirst</Text>
          <Text style={styles.aboutText}>Inspired by Figuring Out Podcast FO501</Text>
          <Text style={styles.aboutText}>Raj Shamani × Prashant Desai</Text>
          <Text style={styles.aboutText}>(Stanford School of Medicine)</Text>
          <Text style={styles.tagline}>"Indians are protein deficient.{'\n'}You don't have to be."</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 56 },
  scroll: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F97316', alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12 },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  name: { fontSize: 22, fontWeight: '700', color: '#fff' },
  email: { fontSize: 14, color: '#64748B', marginTop: 2 },
  goalPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#1E293B', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginTop: 12, borderWidth: 1, borderColor: '#334155' },
  goalPillText: { color: '#F97316', fontWeight: '700', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: '#1E293B', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  statValue: { fontSize: 20, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 11, color: '#64748B', marginTop: 4 },
  card: { backgroundColor: '#1E293B', borderRadius: 18, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#334155' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  editBtn: { color: '#F97316', fontWeight: '700', fontSize: 14 },
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#334155' },
  fieldLabel: { fontSize: 14, color: '#94A3B8' },
  fieldValue: { fontSize: 14, color: '#fff', fontWeight: '600', textTransform: 'capitalize' },
  fieldInput: { backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#475569', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, color: '#fff', width: 80, textAlign: 'right' },
  chipLabel: { fontSize: 13, color: '#94A3B8', marginTop: 16, marginBottom: 8, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155' },
  chipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipText: { color: '#64748B', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
  goalBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#0F172A', borderRadius: 12, padding: 14, marginTop: 16, borderWidth: 1, borderColor: '#F97316' },
  goalText: { color: '#94A3B8', fontSize: 14 },
  goalValue: { color: '#F97316', fontWeight: '800', fontSize: 18 },
  notifRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#334155' },
  notifLabel: { fontSize: 15, color: '#fff', fontWeight: '600' },
  notifDesc: { fontSize: 12, color: '#64748B', marginTop: 2 },
  aboutCard: { backgroundColor: '#1E293B', borderRadius: 18, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#F97316', borderStyle: 'dashed' },
  aboutTitle: { fontSize: 18, fontWeight: '700', color: '#F97316', marginBottom: 8 },
  aboutText: { fontSize: 13, color: '#94A3B8', textAlign: 'center' },
  tagline: { fontSize: 15, color: '#F97316', fontWeight: '700', marginTop: 12, textAlign: 'center', fontStyle: 'italic' },
});

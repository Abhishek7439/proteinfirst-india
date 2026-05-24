import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';

const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const DIET_TYPES = ['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian'];

export default function RegisterScreen() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    age: '', weightKg: '', heightCm: '',
    activityLevel: 'moderate', dietType: 'vegetarian',
  });

  const update = (key: string, val: string) => setForm({ ...form, [key]: val });

  const handleRegister = () => {
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🇮🇳 ProteinFirst</Text>

        {/* Progress */}
        <View style={styles.progress}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={[styles.dot, step >= s && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.card}>
          {step === 1 && (
            <>
              <Text style={styles.title}>Create Account</Text>
              {[
                { key: 'name', label: 'Full Name', placeholder: 'Abhishek Sharma', keyboard: 'default' as const },
                { key: 'email', label: 'Email', placeholder: 'you@example.com', keyboard: 'email-address' as const },
                { key: 'password', label: 'Password', placeholder: '••••••••', keyboard: 'default' as const },
              ].map((f) => (
                <View key={f.key} style={styles.inputGroup}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={f.placeholder}
                    placeholderTextColor="#64748B"
                    value={(form as any)[f.key]}
                    onChangeText={(v) => update(f.key, v)}
                    keyboardType={f.keyboard}
                    secureTextEntry={f.key === 'password'}
                    autoCapitalize={f.key === 'email' ? 'none' : 'words'}
                  />
                </View>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <Text style={styles.title}>Your Body</Text>
              {[
                { key: 'age', label: 'Age', placeholder: '28' },
                { key: 'weightKg', label: 'Weight (kg)', placeholder: '72' },
                { key: 'heightCm', label: 'Height (cm)', placeholder: '175' },
              ].map((f) => (
                <View key={f.key} style={styles.inputGroup}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={f.placeholder}
                    placeholderTextColor="#64748B"
                    value={(form as any)[f.key]}
                    onChangeText={(v) => update(f.key, v)}
                    keyboardType="numeric"
                  />
                </View>
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <Text style={styles.title}>Lifestyle</Text>
              <Text style={styles.label}>Activity Level</Text>
              <View style={styles.chipRow}>
                {ACTIVITY_LEVELS.map((level) => (
                  <TouchableOpacity
                    key={level}
                    onPress={() => update('activityLevel', level)}
                    style={[styles.chip, form.activityLevel === level && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, form.activityLevel === level && styles.chipTextActive]}>
                      {level.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={[styles.label, { marginTop: 20 }]}>Diet Type</Text>
              <View style={styles.chipRow}>
                {DIET_TYPES.map((diet) => (
                  <TouchableOpacity
                    key={diet}
                    onPress={() => update('dietType', diet)}
                    style={[styles.chip, form.dietType === diet && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, form.dietType === diet && styles.chipTextActive]}>
                      {diet.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Navigation */}
          <View style={styles.navRow}>
            {step > 1 && (
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1, marginLeft: step > 1 ? 12 : 0 }]}
              onPress={() => step < 3 ? setStep(step + 1) : handleRegister()}
            >
              <Text style={styles.primaryBtnText}>{step < 3 ? 'Next' : 'Start Tracking 💪'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.switchText}>Already have an account? <Text style={styles.switchLink}>Log In</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 28, fontWeight: '800', color: '#F97316', textAlign: 'center', marginBottom: 16 },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 32, height: 4, borderRadius: 2, backgroundColor: '#334155' },
  dotActive: { backgroundColor: '#F97316' },
  card: { backgroundColor: '#1E293B', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#334155' },
  title: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 20 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, color: '#94A3B8', marginBottom: 6, fontWeight: '600' },
  input: { backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155' },
  chipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipText: { color: '#94A3B8', fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
  navRow: { flexDirection: 'row', marginTop: 24 },
  backBtn: { backgroundColor: '#334155', borderRadius: 12, padding: 16, alignItems: 'center', flex: 0.4 },
  backBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  primaryBtn: { backgroundColor: '#F97316', borderRadius: 12, padding: 16, alignItems: 'center', shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switchText: { textAlign: 'center', color: '#94A3B8', marginTop: 20, fontSize: 14 },
  switchLink: { color: '#F97316', fontWeight: '700' },
});

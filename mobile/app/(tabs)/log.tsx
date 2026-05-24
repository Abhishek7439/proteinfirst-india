import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FOODS = [
  { id: '1', name: 'Soya Chunks (dry)', nameHindi: 'सोया चंक्स', proteinPer100g: 52.4, isVeg: true, cat: 'protein' },
  { id: '2', name: 'Chicken Breast', nameHindi: 'चिकन ब्रेस्ट', proteinPer100g: 31.0, isVeg: false, cat: 'protein' },
  { id: '3', name: 'Peanuts', nameHindi: 'मूंगफली', proteinPer100g: 26.2, isVeg: true, cat: 'snack' },
  { id: '4', name: 'Paneer', nameHindi: 'पनीर', proteinPer100g: 18.3, isVeg: true, cat: 'dairy' },
  { id: '5', name: 'Tandoori Chicken', nameHindi: 'तंदूरी चिकन', proteinPer100g: 24.5, isVeg: false, cat: 'protein' },
  { id: '6', name: 'Egg (boiled)', nameHindi: 'अंडा', proteinPer100g: 12.6, isVeg: false, cat: 'protein' },
  { id: '7', name: 'Masoor Dal', nameHindi: 'मसूर दाल', proteinPer100g: 9.0, isVeg: true, cat: 'dal' },
  { id: '8', name: 'Greek Yogurt', nameHindi: 'ग्रीक योगर्ट', proteinPer100g: 10.0, isVeg: true, cat: 'dairy' },
  { id: '9', name: 'Rajma', nameHindi: 'राजमा', proteinPer100g: 8.7, isVeg: true, cat: 'dal' },
  { id: '10', name: 'Roasted Chana', nameHindi: 'भुने चने', proteinPer100g: 20.5, isVeg: true, cat: 'snack' },
  { id: '11', name: 'Sattu', nameHindi: 'सत्तू', proteinPer100g: 20.6, isVeg: true, cat: 'protein' },
  { id: '12', name: 'Almonds', nameHindi: 'बादाम', proteinPer100g: 21.2, isVeg: true, cat: 'snack' },
  { id: '13', name: 'Tofu', nameHindi: 'टोफू', proteinPer100g: 8.1, isVeg: true, cat: 'protein' },
  { id: '14', name: 'Chole', nameHindi: 'छोले', proteinPer100g: 8.9, isVeg: true, cat: 'dal' },
  { id: '15', name: 'Mutton (cooked)', nameHindi: 'मटन', proteinPer100g: 25.0, isVeg: false, cat: 'protein' },
];

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snacks', 'pre_workout', 'post_workout'];

export default function LogScreen() {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'search' | 'recent'>('search');
  const [selectedFood, setSelectedFood] = useState<typeof FOODS[0] | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [mealType, setMealType] = useState('lunch');

  const filtered = useMemo(() => {
    if (!search) return FOODS;
    const q = search.toLowerCase();
    return FOODS.filter((f) => f.name.toLowerCase().includes(q) || f.nameHindi.includes(search));
  }, [search]);

  const handleLog = () => {
    if (!selectedFood) return;
    // In production this calls the API
    setSelectedFood(null);
    setQuantity('100');
  };

  const proteinForQuantity = selectedFood
    ? Math.round((selectedFood.proteinPer100g / 100) * Number(quantity) * 10) / 10
    : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Log Meal</Text>
        <Text style={styles.subtitle}>Search 100+ Indian foods</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, tab === 'search' && styles.tabActive]}
          onPress={() => setTab('search')}
        >
          <Ionicons name="search" size={16} color={tab === 'search' ? '#F97316' : '#64748B'} />
          <Text style={[styles.tabText, tab === 'search' && styles.tabTextActive]}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'recent' && styles.tabActive]}
          onPress={() => setTab('recent')}
        >
          <Ionicons name="time" size={16} color={tab === 'recent' ? '#F97316' : '#64748B'} />
          <Text style={[styles.tabText, tab === 'recent' && styles.tabTextActive]}>Recent</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={20} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search dal, paneer, chicken..."
          placeholderTextColor="#475569"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>

      {/* Food List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.foodCard} onPress={() => setSelectedFood(item)}>
            <View style={[styles.vegDot, { backgroundColor: item.isVeg ? '#10B981' : '#EF4444' }]} />
            <View style={styles.foodInfo}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.foodHindi}>{item.nameHindi}</Text>
            </View>
            <View style={styles.foodProtein}>
              <Text style={styles.proteinValue}>{item.proteinPer100g}g</Text>
              <Text style={styles.proteinLabel}>per 100g</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search" size={48} color="#334155" />
            <Text style={styles.emptyText}>No foods found</Text>
          </View>
        }
      />

      {/* Bottom Sheet Modal */}
      <Modal visible={!!selectedFood} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            {selectedFood && (
              <>
                <Text style={styles.sheetTitle}>{selectedFood.name}</Text>
                <Text style={styles.sheetHindi}>{selectedFood.nameHindi}</Text>

                {/* Quantity */}
                <Text style={styles.sheetLabel}>Quantity (grams)</Text>
                <View style={styles.quantityRow}>
                  {['50', '100', '150', '200'].map((q) => (
                    <TouchableOpacity
                      key={q}
                      style={[styles.quantityChip, quantity === q && styles.quantityChipActive]}
                      onPress={() => setQuantity(q)}
                    >
                      <Text style={[styles.quantityChipText, quantity === q && styles.quantityChipTextActive]}>{q}g</Text>
                    </TouchableOpacity>
                  ))}
                  <TextInput
                    style={styles.quantityInput}
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                </View>

                {/* Meal Type */}
                <Text style={styles.sheetLabel}>Meal Type</Text>
                <View style={styles.mealTypeRow}>
                  {MEAL_TYPES.map((mt) => (
                    <TouchableOpacity
                      key={mt}
                      style={[styles.mealChip, mealType === mt && styles.mealChipActive]}
                      onPress={() => setMealType(mt)}
                    >
                      <Text style={[styles.mealChipText, mealType === mt && styles.mealChipTextActive]}>
                        {mt.replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Protein display */}
                <View style={styles.proteinDisplay}>
                  <Text style={styles.proteinDisplayLabel}>Protein</Text>
                  <Text style={styles.proteinDisplayValue}>{proteinForQuantity}g</Text>
                </View>

                {/* Buttons */}
                <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
                  <Text style={styles.logBtnText}>Log Meal 💪</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedFood(null)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 56 },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 2 },
  tabRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 12, gap: 8 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: '#1E293B' },
  tabActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  tabTextActive: { color: '#fff' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, backgroundColor: '#1E293B', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: '#334155', gap: 10 },
  searchInput: { flex: 1, color: '#fff', fontSize: 16 },
  foodCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 8, backgroundColor: '#1E293B', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#334155' },
  vegDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 15, fontWeight: '600', color: '#fff' },
  foodHindi: { fontSize: 12, color: '#64748B', marginTop: 2 },
  foodProtein: { alignItems: 'flex-end' },
  proteinValue: { fontSize: 18, fontWeight: '800', color: '#F97316' },
  proteinLabel: { fontSize: 10, color: '#64748B' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#475569', fontSize: 16, marginTop: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#1E293B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#475569', alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 22, fontWeight: '700', color: '#fff' },
  sheetHindi: { fontSize: 14, color: '#94A3B8', marginBottom: 20 },
  sheetLabel: { fontSize: 13, fontWeight: '600', color: '#94A3B8', marginBottom: 8 },
  quantityRow: { flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  quantityChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155' },
  quantityChipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  quantityChipText: { color: '#94A3B8', fontWeight: '600' },
  quantityChipTextActive: { color: '#fff' },
  quantityInput: { width: 70, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 16, textAlign: 'center' },
  mealTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  mealChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155' },
  mealChipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  mealChipText: { color: '#94A3B8', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  mealChipTextActive: { color: '#fff' },
  proteinDisplay: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0F172A', borderRadius: 14, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#F97316' },
  proteinDisplayLabel: { fontSize: 16, color: '#94A3B8' },
  proteinDisplayValue: { fontSize: 28, fontWeight: '800', color: '#F97316' },
  logBtn: { backgroundColor: '#F97316', borderRadius: 14, padding: 16, alignItems: 'center', shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  logBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  cancelBtn: { marginTop: 12, padding: 12, alignItems: 'center' },
  cancelBtnText: { color: '#64748B', fontSize: 16 },
});

import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Modal, Image, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { API_BASE_URL } from '../../constants/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Food {
  id: string; name: string; nameHindi: string;
  proteinPer100g: number; isVeg: boolean; cat: string;
}

interface DetectedFood {
  name: string; name_hindi: string;
  estimated_quantity_g: number; protein_g: number;
  confidence: 'high' | 'medium' | 'low';
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const FOODS: Food[] = [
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

// Realistic mock for demo/offline use
const MOCK_DETECTED: DetectedFood[] = [
  { name: 'Dal Tadka', name_hindi: 'दाल तड़का', estimated_quantity_g: 200, protein_g: 12.0, confidence: 'high' },
  { name: 'Steamed Rice', name_hindi: 'सफेद चावल', estimated_quantity_g: 150, protein_g: 3.5, confidence: 'high' },
  { name: 'Papad', name_hindi: 'पापड़', estimated_quantity_g: 15, protein_g: 1.2, confidence: 'medium' },
];

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snacks', 'pre_workout', 'post_workout'];
const CONFIDENCE_COLOR: Record<string, string> = { high: '#10B981', medium: '#F59E0B', low: '#EF4444' };

// ─── Snap Tab Component ───────────────────────────────────────────────────────
function SnapTab() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [detectedFoods, setDetectedFoods] = useState<DetectedFood[]>([]);
  const [mealType, setMealType] = useState('lunch');
  const [showReview, setShowReview] = useState(false);
  const [logged, setLogged] = useState(false);

  const totalProtein = detectedFoods.reduce((s, f) => s + f.protein_g, 0);

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission needed', `Please allow ${fromCamera ? 'camera' : 'photo library'} access in Settings.`);
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.7, allowsEditing: true, aspect: [4, 3] })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.7, allowsEditing: true, aspect: [4, 3] });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPhotoUri(asset.uri);
      setPhotoBase64(asset.base64 ?? null);
      setDetectedFoods([]);
      setLogged(false);
    }
  };

  const detectFoods = async () => {
    if (!photoBase64) return;
    setDetecting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/meals/detect-photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: photoBase64, dietType: 'vegetarian' }),
      });
      if (res.ok) {
        const data = await res.json();
        setDetectedFoods(data.data?.foods ?? MOCK_DETECTED);
      } else {
        // Offline/demo graceful fallback
        setDetectedFoods(MOCK_DETECTED);
      }
    } catch {
      setDetectedFoods(MOCK_DETECTED);
    } finally {
      setDetecting(false);
      setShowReview(true);
    }
  };

  const handleLogAll = () => {
    // In production: POST each food to /api/v1/meals
    setShowReview(false);
    setLogged(true);
    setPhotoUri(null);
    setPhotoBase64(null);
    setDetectedFoods([]);
  };

  if (logged) {
    return (
      <View style={styles.snapSuccess}>
        <Text style={styles.snapSuccessEmoji}>🎉</Text>
        <Text style={styles.snapSuccessTitle}>Meal logged!</Text>
        <Text style={styles.snapSuccessSubtitle}>+{Math.round(totalProtein)}g protein added to today</Text>
        <TouchableOpacity style={styles.snapAgainBtn} onPress={() => setLogged(false)}>
          <Ionicons name="camera" size={16} color="#fff" />
          <Text style={styles.snapAgainText}>Snap another</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.snapContainer} showsVerticalScrollIndicator={false}>
      {!photoUri ? (
        /* ── No photo selected yet ── */
        <View style={styles.snapEmpty}>
          <View style={styles.snapIconCircle}>
            <Ionicons name="camera" size={48} color="#F97316" />
          </View>
          <Text style={styles.snapTitle}>Snap your plate</Text>
          <Text style={styles.snapSubtitle}>
            Claude AI identifies each Indian food{'\n'}and its protein content instantly
          </Text>

          <TouchableOpacity style={styles.snapCameraBtn} onPress={() => pickImage(true)}>
            <Ionicons name="camera" size={20} color="#fff" />
            <Text style={styles.snapCameraBtnText}>Open Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.snapGalleryBtn} onPress={() => pickImage(false)}>
            <Ionicons name="images" size={20} color="#F97316" />
            <Text style={styles.snapGalleryBtnText}>Choose from Gallery</Text>
          </TouchableOpacity>

          {/* Example hint */}
          <View style={styles.snapHint}>
            <Text style={styles.snapHintText}>
              🍛 Works great with: dal-chawal, roti-sabzi, thali, biryani, any Indian plate
            </Text>
          </View>
        </View>
      ) : (
        /* ── Photo selected, ready to detect ── */
        <View style={styles.snapPreview}>
          <Image source={{ uri: photoUri }} style={styles.snapImage} resizeMode="cover" />

          {/* Retake */}
          <TouchableOpacity style={styles.retakeBtn} onPress={() => { setPhotoUri(null); setPhotoBase64(null); }}>
            <Ionicons name="refresh" size={16} color="#94A3B8" />
            <Text style={styles.retakeBtnText}>Retake</Text>
          </TouchableOpacity>

          {/* Meal type selector */}
          <Text style={[styles.sheetLabel, { marginTop: 16 }]}>Meal Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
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
          </ScrollView>

          {/* Detect button */}
          <TouchableOpacity
            style={[styles.detectBtn, detecting && styles.detectBtnLoading]}
            onPress={detectFoods}
            disabled={detecting}
          >
            {detecting ? (
              <>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.detectBtnText}>Claude is reading your plate...</Text>
              </>
            ) : (
              <>
                <Text style={styles.detectBtnEmoji}>✨</Text>
                <Text style={styles.detectBtnText}>Identify Foods with AI</Text>
              </>
            )}
          </TouchableOpacity>

          {detecting && (
            <Text style={styles.detectHint}>
              Analyzing food types, portions, and protein content...
            </Text>
          )}
        </View>
      )}

      {/* ── Detected foods review sheet ── */}
      <Modal visible={showReview} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.reviewSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.reviewTitle}>Claude identified {detectedFoods.length} food{detectedFoods.length !== 1 ? 's' : ''}</Text>

            {detectedFoods.map((food, i) => (
              <View key={i} style={styles.detectedCard}>
                <View style={styles.detectedLeft}>
                  <Text style={styles.detectedName}>{food.name}</Text>
                  <Text style={styles.detectedHindi}>{food.name_hindi} · ~{food.estimated_quantity_g}g</Text>
                  <View style={[styles.confidenceBadge, { backgroundColor: CONFIDENCE_COLOR[food.confidence] + '22' }]}>
                    <View style={[styles.confidenceDot, { backgroundColor: CONFIDENCE_COLOR[food.confidence] }]} />
                    <Text style={[styles.confidenceText, { color: CONFIDENCE_COLOR[food.confidence] }]}>
                      {food.confidence} confidence
                    </Text>
                  </View>
                </View>
                <Text style={styles.detectedProtein}>{food.protein_g}g</Text>
              </View>
            ))}

            {/* Total */}
            <View style={styles.reviewTotal}>
              <Text style={styles.reviewTotalLabel}>Total protein</Text>
              <Text style={styles.reviewTotalValue}>{Math.round(totalProtein * 10) / 10}g</Text>
            </View>

            <TouchableOpacity style={styles.logAllBtn} onPress={handleLogAll}>
              <Text style={styles.logAllBtnText}>Log All Foods 💪</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowReview(false)}>
              <Text style={styles.cancelBtnText}>Go back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

// ─── Main Log Screen ───────────────────────────────────────────────────────────
export default function LogScreen() {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'search' | 'recent' | 'snap'>('search');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [mealType, setMealType] = useState('lunch');

  const filtered = useMemo(() => {
    if (!search) return FOODS;
    const q = search.toLowerCase();
    return FOODS.filter((f) => f.name.toLowerCase().includes(q) || f.nameHindi.includes(search));
  }, [search]);

  const handleLog = () => {
    if (!selectedFood) return;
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
        <Text style={styles.subtitle}>Search 100+ Indian foods · or snap your plate 📸</Text>
      </View>

      {/* Tabs — now 3 */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, tab === 'search' && styles.tabActive]}
          onPress={() => setTab('search')}
        >
          <Ionicons name="search" size={15} color={tab === 'search' ? '#fff' : '#64748B'} />
          <Text style={[styles.tabText, tab === 'search' && styles.tabTextActive]}>Search</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, tab === 'recent' && styles.tabActive]}
          onPress={() => setTab('recent')}
        >
          <Ionicons name="time" size={15} color={tab === 'recent' ? '#fff' : '#64748B'} />
          <Text style={[styles.tabText, tab === 'recent' && styles.tabTextActive]}>Recent</Text>
        </TouchableOpacity>

        {/* ── SNAP TAB ── */}
        <TouchableOpacity
          style={[styles.tab, styles.snapTab, tab === 'snap' && styles.snapTabActive]}
          onPress={() => setTab('snap')}
        >
          <Ionicons name="camera" size={15} color={tab === 'snap' ? '#fff' : '#F97316'} />
          <Text style={[styles.tabText, { color: tab === 'snap' ? '#fff' : '#F97316', fontWeight: '700' }]}>
            📸 Snap
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── SNAP TAB CONTENT ── */}
      {tab === 'snap' && <SnapTab />}

      {/* ── SEARCH/RECENT CONTENT ── */}
      {tab !== 'snap' && (
        <>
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

          <FlatList
            data={tab === 'search' ? filtered : FOODS.slice(0, 5)}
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
        </>
      )}

      {/* Bottom Sheet Modal */}
      <Modal visible={!!selectedFood} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            {selectedFood && (
              <>
                <Text style={styles.sheetTitle}>{selectedFood.name}</Text>
                <Text style={styles.sheetHindi}>{selectedFood.nameHindi}</Text>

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

                <View style={styles.proteinDisplay}>
                  <Text style={styles.proteinDisplayLabel}>Protein</Text>
                  <Text style={styles.proteinDisplayValue}>{proteinForQuantity}g</Text>
                </View>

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

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 56 },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: '#94A3B8', marginTop: 2 },

  // Tabs
  tabRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 12, gap: 8 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 10, borderRadius: 12, backgroundColor: '#1E293B' },
  tabActive: { backgroundColor: '#F97316' },
  snapTab: { borderWidth: 1, borderColor: '#F97316' },
  snapTabActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  tabTextActive: { color: '#fff' },

  // Search
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, backgroundColor: '#1E293B', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: '#334155', gap: 10 },
  searchInput: { flex: 1, color: '#fff', fontSize: 16 },

  // Food list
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

  // Snap tab
  snapContainer: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 100 },
  snapEmpty: { alignItems: 'center', paddingTop: 32 },
  snapIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1E293B', borderWidth: 2, borderColor: '#F97316', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  snapTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 8 },
  snapSubtitle: { fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  snapCameraBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F97316', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, width: '100%', justifyContent: 'center', marginBottom: 12, shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  snapCameraBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  snapGalleryBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1E293B', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, width: '100%', justifyContent: 'center', borderWidth: 1, borderColor: '#F97316' },
  snapGalleryBtnText: { color: '#F97316', fontSize: 17, fontWeight: '600' },
  snapHint: { marginTop: 28, backgroundColor: '#1E293B', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#334155', width: '100%' },
  snapHintText: { color: '#64748B', fontSize: 13, lineHeight: 20, textAlign: 'center' },

  // Snap preview
  snapPreview: { paddingTop: 8 },
  snapImage: { width: '100%', height: 220, borderRadius: 16, marginBottom: 12 },
  retakeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', marginBottom: 16 },
  retakeBtnText: { color: '#94A3B8', fontSize: 14 },
  detectBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#F97316', borderRadius: 14, paddingVertical: 16, marginBottom: 8, shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  detectBtnLoading: { backgroundColor: '#7C3AED' },
  detectBtnEmoji: { fontSize: 18 },
  detectBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  detectHint: { color: '#64748B', fontSize: 12, textAlign: 'center', lineHeight: 18 },

  // Snap success
  snapSuccess: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  snapSuccessEmoji: { fontSize: 64, marginBottom: 16 },
  snapSuccessTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 8 },
  snapSuccessSubtitle: { fontSize: 15, color: '#94A3B8', textAlign: 'center', marginBottom: 32 },
  snapAgainBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F97316', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 },
  snapAgainText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Review sheet
  reviewSheet: { backgroundColor: '#1E293B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48, maxHeight: '85%' },
  reviewTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
  detectedCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0F172A', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#334155' },
  detectedLeft: { flex: 1 },
  detectedName: { fontSize: 15, fontWeight: '600', color: '#fff' },
  detectedHindi: { fontSize: 12, color: '#64748B', marginTop: 2 },
  confidenceBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start', marginTop: 6 },
  confidenceDot: { width: 6, height: 6, borderRadius: 3 },
  confidenceText: { fontSize: 10, fontWeight: '600' },
  detectedProtein: { fontSize: 22, fontWeight: '800', color: '#F97316', marginLeft: 12 },
  reviewTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0F172A', borderRadius: 14, padding: 16, marginVertical: 12, borderWidth: 1, borderColor: '#F97316' },
  reviewTotalLabel: { fontSize: 16, color: '#94A3B8', fontWeight: '600' },
  reviewTotalValue: { fontSize: 28, fontWeight: '800', color: '#F97316' },
  logAllBtn: { backgroundColor: '#F97316', borderRadius: 14, padding: 16, alignItems: 'center', shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  logAllBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  // Shared sheet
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

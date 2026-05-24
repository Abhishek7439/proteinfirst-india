'use client';

import { useState } from 'react';
import { Plus, Users, Target, X, Edit2, Check, Trash2 } from 'lucide-react';

// ===== TYPES =====
interface FamilyMember {
  id: string;
  name: string;
  age?: number;
  weightKg?: number;
  activityLevel?: string;
  dietType?: string;
  proteinGoalG?: number;
}

// ===== MOCK INITIAL DATA =====
const INITIAL_MEMBERS: FamilyMember[] = [
  { id: '1', name: 'Papa', age: 57, weightKg: 78, activityLevel: 'light', dietType: 'vegetarian', proteinGoalG: 109 },
  { id: '2', name: 'Maa', age: 52, weightKg: 60, activityLevel: 'sedentary', dietType: 'vegetarian', proteinGoalG: 79 },
  { id: '3', name: 'Didi', age: 26, weightKg: 55, activityLevel: 'moderate', dietType: 'non_vegetarian', proteinGoalG: 88 },
];

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 0.8, light: 1.0, moderate: 1.2, active: 1.4, very_active: 1.6,
};

const DIET_FACTORS: Record<string, number> = {
  vegetarian: 1.1, vegan: 1.1, eggetarian: 1.0, non_vegetarian: 1.0,
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: '🪑 Sedentary', light: '🚶 Light', moderate: '🏃 Moderate',
  active: '💪 Active', very_active: '🏋️ Athlete',
};

const DIET_LABELS: Record<string, string> = {
  vegetarian: '🥬 Veg', vegan: '🌱 Vegan', eggetarian: '🥚 Eggetarian', non_vegetarian: '🍗 Non-Veg',
};

function calcGoal(weightKg?: number, activityLevel?: string, age?: number, dietType?: string): number {
  if (!weightKg) return 0;
  const mult = ACTIVITY_MULTIPLIERS[activityLevel || 'moderate'] || 1.2;
  const ageFactor = age && age >= 60 ? 1.2 : age && age <= 18 ? 1.1 : 1.0;
  const dietFactor = DIET_FACTORS[dietType || 'non_vegetarian'] || 1.0;
  return Math.round(weightKg * mult * ageFactor * dietFactor);
}

// Mini progress ring for each member card
function MiniRing({ pct, size = 52 }: { pct: number; size?: number }) {
  const sw = 5;
  const r = (size - sw) / 2;
  const circ = r * 2 * Math.PI;
  const offset = circ - Math.min(pct / 100, 1) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth={sw} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#F97316" strokeWidth={sw} fill="none"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
    </svg>
  );
}

// Add Member Modal
function AddMemberModal({ onAdd, onClose }: { onAdd: (m: Omit<FamilyMember, 'id'>) => void; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', age: 30, weightKg: 65, activityLevel: 'moderate', dietType: 'vegetarian' });
  const goal = calcGoal(form.weightKg, form.activityLevel, form.age, form.dietType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-navy-500 hover:text-white transition-colors">
          <X className="h-5 w-5" />
        </button>

        <h3 className="font-nunito text-xl font-bold text-white mb-6">Add Family Member</h3>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-navy-400 font-inter mb-1 block">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Papa, Maa, Didi..."
              className="input-dark w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-navy-400 font-inter mb-1 block">Weight (kg)</label>
              <input type="number" value={form.weightKg}
                onChange={e => setForm({ ...form, weightKg: Number(e.target.value) })}
                className="input-dark w-full" min={30} max={150} />
            </div>
            <div>
              <label className="text-xs text-navy-400 font-inter mb-1 block">Age</label>
              <input type="number" value={form.age}
                onChange={e => setForm({ ...form, age: Number(e.target.value) })}
                className="input-dark w-full" min={5} max={90} />
            </div>
          </div>

          <div>
            <label className="text-xs text-navy-400 font-inter mb-1 block">Activity Level</label>
            <select value={form.activityLevel}
              onChange={e => setForm({ ...form, activityLevel: e.target.value })}
              className="input-dark w-full">
              {Object.entries(ACTIVITY_LABELS).map(([k, v]) => (
                <option key={k} value={k} style={{ backgroundColor: '#1E293B' }}>{v}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-navy-400 font-inter mb-1 block">Diet Type</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(DIET_LABELS).map(([k, v]) => (
                <button key={k} onClick={() => setForm({ ...form, dietType: k })}
                  className={`py-2 px-3 rounded-xl border text-xs font-inter transition-all ${form.dietType === k
                    ? 'border-saffron-500/50 bg-saffron-500/15 text-saffron-400'
                    : 'border-white/10 bg-white/5 text-navy-400 hover:border-white/20'}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Live goal preview */}
          {form.weightKg > 0 && (
            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center">
              <p className="text-xs text-navy-500 font-inter mb-1">Calculated protein goal</p>
              <p className="font-nunito text-2xl font-bold text-emerald-400">{goal}g <span className="text-sm text-navy-400">/ day</span></p>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => {
              if (!form.name.trim()) return;
              onAdd({ ...form, proteinGoalG: goal });
              onClose();
            }}
            disabled={!form.name.trim()}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            Add Member
          </button>
        </div>
      </div>
    </div>
  );
}

// Family Member Card
function MemberCard({ member, onRemove }: { member: FamilyMember; onRemove: (id: string) => void }) {
  const mockConsumed = Math.round((member.proteinGoalG || 60) * (0.5 + Math.random() * 0.5));
  const pct = member.proteinGoalG ? Math.round((mockConsumed / member.proteinGoalG) * 100) : 0;

  return (
    <div className="glass-card-hover p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-saffron-500 to-emerald-500 flex items-center justify-center text-white font-bold text-lg font-nunito">
            {member.name[0]}
          </div>
          <div>
            <h3 className="font-nunito font-bold text-white text-base">{member.name}</h3>
            <p className="text-xs text-navy-500 font-inter">
              {member.age && `${member.age} yrs`}
              {member.weightKg && ` · ${member.weightKg}kg`}
            </p>
          </div>
        </div>
        <button onClick={() => onRemove(member.id)}
          className="text-navy-600 hover:text-rose-400 transition-colors p-1">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <MiniRing pct={pct} />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">{pct}%</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-1 mb-1">
            <span className="font-nunito text-xl font-bold text-saffron-400">{mockConsumed}g</span>
            <span className="text-xs text-navy-500 font-inter">/ {member.proteinGoalG}g goal</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-navy-800 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-saffron-500 to-emerald-500 transition-all duration-700"
              style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5">
        {member.activityLevel && (
          <span className="text-[10px] font-inter px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-navy-400">
            {ACTIVITY_LABELS[member.activityLevel]}
          </span>
        )}
        {member.dietType && (
          <span className="text-[10px] font-inter px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-navy-400">
            {DIET_LABELS[member.dietType]}
          </span>
        )}
      </div>
    </div>
  );
}

// ===== MAIN PAGE =====
export default function FamilyPage() {
  const [members, setMembers] = useState<FamilyMember[]>(INITIAL_MEMBERS);
  const [showAddModal, setShowAddModal] = useState(false);

  const totalGoal = members.reduce((sum, m) => sum + (m.proteinGoalG || 0), 0);
  const avgGoal = members.length > 0 ? Math.round(totalGoal / members.length) : 0;
  const canAddMore = members.length < 4;

  const handleAdd = (data: Omit<FamilyMember, 'id'>) => {
    setMembers(prev => [...prev, { ...data, id: Date.now().toString() }]);
  };

  const handleRemove = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="relative min-h-screen">
      <div className="hero-gradient fixed inset-0 pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Users className="h-7 w-7 text-saffron-400" />
              <h1 className="font-nunito text-3xl font-bold text-white">Family Tracking</h1>
            </div>
            <p className="text-navy-400 font-inter text-sm">
              One account, up to 4 family members · Each with their own protein goal
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            disabled={!canAddMore}
            className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            Add Member
          </button>
        </div>

        {/* Family Protein Score */}
        <div className="glass-card p-6 mb-8">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-navy-500 font-inter uppercase tracking-wider mb-1">Family Protein Score</p>
              <div className="flex items-baseline gap-2">
                <span className="font-nunito text-4xl font-extrabold gradient-saffron-text">{totalGoal}g</span>
                <span className="text-navy-400 font-inter text-sm">combined daily goal</span>
              </div>
              <p className="text-xs text-navy-500 font-inter mt-1">
                {members.length} member{members.length !== 1 ? 's' : ''} · avg {avgGoal}g/person
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Target className="h-8 w-8 text-saffron-400" />
              <div className="text-right">
                <p className="font-nunito font-bold text-white text-lg">{members.length}/4</p>
                <p className="text-xs text-navy-500 font-inter">slots used</p>
              </div>
            </div>
          </div>
        </div>

        {/* Member Grid */}
        {members.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
            {members.map(member => (
              <MemberCard key={member.id} member={member} onRemove={handleRemove} />
            ))}

            {/* Add slot placeholder */}
            {canAddMore && (
              <button
                onClick={() => setShowAddModal(true)}
                className="glass-card border-dashed border-2 border-navy-700 hover:border-saffron-500/30 hover:bg-white/[0.02] flex flex-col items-center justify-center gap-3 p-12 transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-navy-800 group-hover:bg-saffron-500/10 border border-white/10 group-hover:border-saffron-500/20 flex items-center justify-center transition-all">
                  <Plus className="h-6 w-6 text-navy-600 group-hover:text-saffron-400 transition-colors" />
                </div>
                <p className="text-navy-600 group-hover:text-navy-300 text-sm font-inter transition-colors">
                  Add family member
                </p>
                <p className="text-navy-700 text-xs font-inter">{4 - members.length} slot{4 - members.length !== 1 ? 's' : ''} remaining</p>
              </button>
            )}
          </div>
        ) : (
          <div className="glass-card p-16 text-center">
            <div className="text-6xl mb-4">👨‍👩‍👧‍👦</div>
            <h3 className="font-nunito text-xl font-bold text-white mb-2">No family members yet</h3>
            <p className="text-navy-400 font-inter text-sm mb-6">Add up to 4 family members to track everyone&apos;s protein goals together</p>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add First Member
            </button>
          </div>
        )}

        {/* Info card */}
        <div className="glass-card p-5 flex items-start gap-4 border-saffron-500/10">
          <div className="text-2xl flex-shrink-0">💡</div>
          <div>
            <p className="text-sm font-medium text-white font-inter mb-1">Why family tracking?</p>
            <p className="text-xs text-navy-400 font-inter leading-relaxed">
              In most Indian households, one person manages the entire family&apos;s health.
              Protein deficiency affects every age — toddlers, adults, and seniors all have different needs.
              Now you can ensure the whole family hits their goals from one account.
            </p>
          </div>
        </div>
      </div>

      {showAddModal && (
        <AddMemberModal onAdd={handleAdd} onClose={() => setShowAddModal(false)} />
      )}
    </div>
  );
}

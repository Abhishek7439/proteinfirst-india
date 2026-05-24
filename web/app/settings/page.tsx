'use client';

import { useState, useMemo } from 'react';
import { User, Bell, ExternalLink, Copy, Check, Eye, EyeOff, Linkedin } from 'lucide-react';

const LINKEDIN_MAX_CHARS = 3000;


export default function SettingsPage() {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [profile, setProfile] = useState({ name: 'Abhishek', weightKg: 72, age: 28, activityLevel: 'moderate', dietType: 'vegetarian' });
  const [notifs, setNotifs] = useState({ morning: true, meal_reminder: true, achievement: true, weekly: true });

  const mult: Record<string, number> = { sedentary: 0.8, light: 1.0, moderate: 1.2, active: 1.4, very_active: 1.6 };
  const ageFactor = profile.age >= 60 ? 1.2 : profile.age <= 18 ? 1.1 : 1.0;
  const absorbFactor = ['vegetarian', 'vegan'].includes(profile.dietType) ? 1.1 : 1.0;
  const goalG = Math.round(profile.weightKg * (mult[profile.activityLevel] || 1.0) * ageFactor * absorbFactor * 10) / 10;

  // Dynamic LinkedIn post using real profile data
  const linkedinPost = useMemo(() => `Excited to share ProteinFirst India 🇮🇳

I built this full-stack protein tracking app after watching the incredible Figuring Out Podcast FO501 by Raj Shamani featuring Prashant Desai from Stanford School of Medicine.

Shocking fact: 70%+ Indians are protein deficient. Most Indians eat only 20-40g/day vs the recommended 60-80g!

My personal protein goal: ${goalG}g/day (${profile.weightKg}kg × ${profile.activityLevel} activity × ${profile.dietType} diet).

What I built to solve this:
✅ 100+ Indian food database (dal, paneer, chole, eggs, chicken...)
✅ Smart goals — calculated via the Stanford protein formula
✅ AI insight card powered by Claude — specific daily nudges, not generic advice
✅ 📸 Photo meal detection — snap a plate, Claude Vision identifies each food
✅ GitHub-style protein heatmap — 91 days of consistency visible at a glance
✅ XP system & levels: Rookie → Aware → Consistent → Protein Warrior → Elite → Legendary
✅ Family tracking — one account, up to 4 profiles (built for Indian households)
✅ Shareable story cards with canvas-confetti celebration
✅ Daily FCM push notifications & streak tracking
✅ Achievement badges & LinkedIn post builder (this is it! 😄)

Tech stack:
React Native (Expo) | Next.js 14 | Node.js | PostgreSQL | Redis | Anthropic Claude API | Firebase FCM | Docker | GitHub Actions

Huge thanks to Raj Shamani and Prashant Desai for the life-changing inspiration 🙏

#ProteinFirst #IndianHealth #ReactNative #FullStackDeveloper #BuildInPublic #Claude #AIApps`, [goalG, profile.weightKg, profile.activityLevel, profile.dietType]);

  const charCount = linkedinPost.length;
  const handleCopy = () => { navigator.clipboard.writeText(linkedinPost); setCopied(true); setTimeout(() => setCopied(false), 2500); };


  return (
    <div className="min-h-screen bg-navy">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">

        {/* Profile */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-5 h-5 text-saffron-400" />
            <h2 className="font-nunito text-lg font-semibold text-white">Profile</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[{ label: 'Weight (kg)', key: 'weightKg' }, { label: 'Age', key: 'age' }].map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-inter text-navy-400 mb-1">{f.label}</label>
                <input type="number" value={(profile as any)[f.key]}
                  onChange={(e) => setProfile({ ...profile, [f.key]: Number(e.target.value) })}
                  className="input-dark" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-inter text-navy-400 mb-1">Activity Level</label>
              <select value={profile.activityLevel} onChange={(e) => setProfile({ ...profile, activityLevel: e.target.value })}
                className="input-dark">
                {['sedentary', 'light', 'moderate', 'active', 'very_active'].map((l) => (
                  <option key={l} value={l} style={{ backgroundColor: '#1E293B' }}>{l.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-inter text-navy-400 mb-1">Diet Type</label>
              <select value={profile.dietType} onChange={(e) => setProfile({ ...profile, dietType: e.target.value })}
                className="input-dark">
                {['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian'].map((d) => (
                  <option key={d} value={d} style={{ backgroundColor: '#1E293B' }}>{d.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}</option>
                ))}
              </select>
            </div>
          </div>
          {/* Live protein goal */}
          <div className="gradient-border rounded-2xl p-px">
            <div className="gradient-saffron-subtle rounded-2xl p-4">
              <p className="font-inter text-sm text-navy-300 mb-1">Calculated Protein Goal</p>
              <p className="font-nunito text-3xl font-bold text-saffron-400">{goalG}g<span className="text-base text-navy-400 font-inter ml-2">/ day</span></p>
              <p className="text-xs text-navy-500 font-inter mt-1">
                {profile.weightKg}kg × {profile.activityLevel} × age-factor {ageFactor} × {['vegetarian', 'vegan'].includes(profile.dietType) ? '1.1 (plant absorption)' : '1.0'}
              </p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-saffron-400" />
            <h2 className="font-nunito text-lg font-semibold text-white">Notifications</h2>
          </div>
          <div className="space-y-2">
            {[
              { key: 'morning', label: '🌅 Morning Reminder', desc: '8 AM daily protein goal motivation' },
              { key: 'meal_reminder', label: '🍽️ Meal Nudge', desc: '1 PM & 9 PM low-protein warnings' },
              { key: 'achievement', label: '🏅 Achievements', desc: 'Badge unlock & goal reached alerts' },
              { key: 'weekly', label: '📊 Weekly Summary', desc: 'Sunday 7 PM weekly report' },
            ].map((n) => (
              <div key={n.key} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <p className="font-inter font-medium text-white text-sm">{n.label}</p>
                  <p className="text-xs text-navy-500 font-inter mt-0.5">{n.desc}</p>
                </div>
                <button onClick={() => setNotifs({ ...notifs, [n.key]: !(notifs as any)[n.key] })}
                  className={`toggle-track ${(notifs as any)[n.key] ? 'toggle-track-active' : ''}`}>
                  <span className={`toggle-thumb ${(notifs as any)[n.key] ? 'toggle-thumb-active' : ''}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* LinkedIn Post Builder V2 */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/20 border border-[#0A66C2]/30 flex items-center justify-center">
                <Linkedin className="w-4 h-4 text-[#0A66C2]" />
              </div>
              <div>
                <h2 className="font-nunito text-lg font-semibold text-white">LinkedIn Post Builder</h2>
                <p className="text-xs text-navy-500 font-inter">Auto-filled with your real stats</p>
              </div>
            </div>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-inter text-navy-300 transition-all"
            >
              {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          </div>

          {/* LinkedIn Card Preview */}
          {showPreview && (
            <div className="mb-5 p-4 rounded-xl border border-[#0A66C2]/20 bg-[#0A66C2]/5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-saffron-500 to-emerald-500 flex-shrink-0 flex items-center justify-center text-white font-bold text-sm">
                  {profile.name[0]}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold font-inter">{profile.name}</p>
                  <p className="text-navy-500 text-xs font-inter">Full-Stack Developer</p>
                </div>
              </div>
              <p className="text-navy-300 text-xs font-inter leading-relaxed whitespace-pre-line line-clamp-6">
                {linkedinPost}
              </p>
              <p className="text-[#0A66C2] text-xs font-inter mt-2 cursor-pointer">...see more</p>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-4 text-navy-600 text-xs font-inter">
                <span>👍 Like</span><span>💬 Comment</span><span>🔁 Repost</span>
              </div>
            </div>
          )}

          {/* Post text with copy */}
          <div className="relative mb-3">
            <pre className="text-sm text-navy-300 font-inter bg-white/5 border border-white/10 p-4 rounded-xl whitespace-pre-wrap max-h-60 overflow-y-auto leading-relaxed pr-16">
              {linkedinPost}
            </pre>
            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-navy-700 hover:bg-navy-600 border border-white/10 rounded-lg text-xs font-inter font-medium text-white transition-all"
            >
              {copied ? <><Check className="w-3 h-3 text-emerald-400" />Copied!</> : <><Copy className="w-3 h-3" />Copy</>}
            </button>
          </div>

          {/* Character counter */}
          <div className="flex items-center justify-between text-xs font-inter">
            <span className="text-navy-600">
              Auto-filled with: {goalG}g goal · {profile.activityLevel} activity · {profile.dietType}
            </span>
            <span className={charCount > LINKEDIN_MAX_CHARS ? 'text-rose-400' : charCount > LINKEDIN_MAX_CHARS * 0.9 ? 'text-amber-400' : 'text-navy-500'}>
              {charCount}/{LINKEDIN_MAX_CHARS}
            </span>
          </div>
        </div>


        {/* About */}
        <div className="gradient-border rounded-2xl p-px">
          <div className="hero-gradient rounded-2xl p-8 text-center">
            <h2 className="font-nunito text-xl font-bold text-white mb-3">About ProteinFirst India</h2>
            <p className="text-navy-300 font-inter max-w-sm mx-auto text-sm leading-relaxed">
              Inspired by <span className="text-saffron-400 font-semibold">Figuring Out Podcast FO501</span> by{' '}
              <span className="text-white font-semibold">Raj Shamani</span> featuring{' '}
              <span className="text-white font-semibold">Prashant Desai</span> (Stanford School of Medicine).
            </p>
            <p className="text-navy-600 text-xs mt-3 font-inter">Published April 25, 2026</p>
            <p className="gradient-saffron-text font-nunito font-bold mt-4 text-lg">
              &quot;Indians are protein deficient. You don&apos;t have to be.&quot;
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

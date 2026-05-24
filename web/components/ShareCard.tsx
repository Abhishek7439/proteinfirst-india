'use client';

import { useState, useRef } from 'react';
import { Download, Share2, Check, Sparkles } from 'lucide-react';

// ===== MOCK USER DATA =====
const MOCK_USER = {
  name: 'Abhishek',
  proteinToday: 72,
  goalG: 78,
  streakDays: 12,
  badgesEarned: 3,
  weeklyChange: '+12%',
  topFood: 'Paneer Paratha',
  level: 'Protein Warrior',
  levelEmoji: '💪',
};

export default function ShareCard() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    setIsGenerating(true);

    try {
      // Dynamic import html2canvas only when needed
      const html2canvas = (await import('html2canvas')).default;
      const el = cardRef.current;
      if (!el) return;

      // Make visible for capture
      el.style.display = 'flex';

      const canvas = await html2canvas(el, {
        scale: 3,
        backgroundColor: '#0F172A',
        useCORS: true,
        logging: false,
      });

      // Hide again
      el.style.display = 'none';

      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), 'image/png', 1.0)
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-protein-journey.png';
      a.click();
      URL.revokeObjectURL(url);

      // Fire confetti
      try {
        const confetti = (await import('canvas-confetti')).default;
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#F97316', '#10B981', '#FBBF24', '#FB923C'],
        });
      } catch {
        // confetti is optional
      }

      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (error) {
      console.error('Failed to generate share card:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* Share Button */}
      <button
        onClick={handleDownload}
        disabled={isGenerating}
        className="btn-secondary text-sm px-4 py-2 disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-saffron-400 border-t-transparent rounded-full animate-spin" />
            Generating...
          </>
        ) : downloaded ? (
          <>
            <Check className="h-4 w-4 text-emerald-400" />
            Downloaded!
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4" />
            Share My Journey
          </>
        )}
      </button>

      {/* Hidden Share Card — 1080x1920 ratio (9:16) */}
      <div
        ref={cardRef}
        style={{
          display: 'none',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '540px',
          height: '960px',
          padding: '60px 40px',
          background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)',
          fontFamily: 'Inter, Nunito, sans-serif',
          position: 'fixed',
          top: '-9999px',
          left: '-9999px',
        }}
      >
        {/* Top: App branding */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '18px',
            }}
          >
            P
          </div>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'white' }}>
            Protein<span style={{ color: '#F97316' }}>First</span> India
          </span>
        </div>

        <div style={{ color: '#94A3B8', fontSize: '12px', marginBottom: '40px' }}>
          🇮🇳 Indians are protein deficient. You don&apos;t have to be.
        </div>

        {/* Avatar & Name */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F97316, #10B981)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            color: 'white',
            fontWeight: 'bold',
            marginBottom: '12px',
          }}
        >
          {MOCK_USER.name[0]}
        </div>
        <div style={{ color: 'white', fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' }}>
          {MOCK_USER.name}
        </div>
        <div style={{ color: '#F97316', fontSize: '13px', fontWeight: '600', marginBottom: '40px' }}>
          {MOCK_USER.levelEmoji} {MOCK_USER.level}
        </div>

        {/* Big protein number */}
        <div style={{ fontSize: '72px', fontWeight: '800', color: 'white', lineHeight: '1', marginBottom: '4px' }}>
          {MOCK_USER.proteinToday}g
        </div>
        <div style={{ color: '#94A3B8', fontSize: '16px', marginBottom: '40px' }}>
          protein today · goal {MOCK_USER.goalG}g
        </div>

        {/* Stats grid */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            marginBottom: '40px',
          }}
        >
          {[
            { emoji: '🔥', value: `${MOCK_USER.streakDays}-day`, label: 'streak' },
            { emoji: '⭐', value: `${MOCK_USER.badgesEarned}`, label: 'badges' },
            { emoji: '📈', value: MOCK_USER.weeklyChange, label: 'vs last week' },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                textAlign: 'center',
                padding: '16px 20px',
                borderRadius: '16px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ fontSize: '20px', marginBottom: '4px' }}>{stat.emoji}</div>
              <div style={{ color: 'white', fontSize: '18px', fontWeight: 'bold' }}>{stat.value}</div>
              <div style={{ color: '#64748B', fontSize: '11px' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Podcast credit */}
        <div
          style={{
            padding: '16px 24px',
            borderRadius: '14px',
            background: 'rgba(249, 115, 22, 0.08)',
            border: '1px solid rgba(249, 115, 22, 0.2)',
            textAlign: 'center',
            marginBottom: '30px',
          }}
        >
          <div style={{ color: '#94A3B8', fontSize: '11px', marginBottom: '4px' }}>Inspired by</div>
          <div style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>
            Raj Shamani × Prashant Desai
          </div>
          <div style={{ color: '#F97316', fontSize: '12px', fontWeight: '500' }}>
            FO501 · Figuring Out Podcast
          </div>
        </div>

        {/* Bottom CTA */}
        <div style={{ color: '#64748B', fontSize: '13px', marginBottom: '8px' }}>
          Try free: proteinfirst.in
        </div>
        <div style={{ color: '#475569', fontSize: '12px' }}>
          #ProteinFirst #IndianHealth #BuildInPublic
        </div>
      </div>
    </>
  );
}

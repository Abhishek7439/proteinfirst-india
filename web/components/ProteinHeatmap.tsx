'use client';

import { useState, useMemo } from 'react';

// ===== GENERATE MOCK HEATMAP DATA (91 days / 13 weeks) =====
function generateMockData(days: number) {
  const data: { date: string; percentage: number; consumed: number; goal: number }[] = [];
  const goal = 78;

  // Use IST timezone for all date calculations
  const todayIST = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).format(new Date()); // returns 'YYYY-MM-DD' in IST

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(todayIST);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Simulate realistic protein intake patterns
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseProtein = isWeekend ? 45 : 60;
    const variance = Math.floor(Math.random() * 40) - 10;
    const consumed = Math.max(0, baseProtein + variance);
    const percentage = Math.round((consumed / goal) * 100);

    // ~15% chance of no data (missed days)
    if (Math.random() < 0.15 && i > 7) {
      data.push({ date: dateStr, percentage: 0, consumed: 0, goal });
    } else {
      data.push({ date: dateStr, percentage, consumed, goal });
    }
  }

  return data;
}

// ===== COLOR SCALE =====
function getColor(pct: number): string {
  if (pct === 0) return '#1a2535';   // no data — dark navy
  if (pct < 25) return '#7c2d12';    // very low — deep red
  if (pct < 50) return '#9a3412';    // low — dark orange
  if (pct < 75) return '#c2410c';    // moderate — orange
  if (pct < 100) return '#ea580c';   // close — bright orange
  return '#10B981';                  // goal hit! — emerald
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export default function ProteinHeatmap() {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; data: typeof mockData[0] } | null>(null);

  const mockData = useMemo(() => generateMockData(91), []);

  // Organize into weeks (columns) for the grid
  const weeks = useMemo(() => {
    const result: (typeof mockData[0] | null)[][] = [];
    let currentWeek: (typeof mockData[0] | null)[] = [];

    // Pad the first week to start from Sunday
    if (mockData.length > 0) {
      const firstDate = new Date(mockData[0].date);
      const firstDay = firstDate.getDay();
      for (let i = 0; i < firstDay; i++) {
        currentWeek.push(null);
      }
    }

    for (const day of mockData) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        result.push(currentWeek);
        currentWeek = [];
      }
    }

    // Pad the last week
    while (currentWeek.length > 0 && currentWeek.length < 7) {
      currentWeek.push(null);
    }
    if (currentWeek.length > 0) result.push(currentWeek);

    return result;
  }, [mockData]);

  // Month labels — find which weeks start a new month
  const monthLabels = useMemo(() => {
    const labels: { weekIndex: number; month: string }[] = [];
    let lastMonth = -1;

    weeks.forEach((week, wi) => {
      const firstDay = week.find(d => d !== null);
      if (firstDay) {
        const month = new Date(firstDay.date).getMonth();
        if (month !== lastMonth) {
          labels.push({ weekIndex: wi, month: MONTHS[month] });
          lastMonth = month;
        }
      }
    });

    return labels;
  }, [weeks]);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-nunito text-lg font-semibold text-white">📊 Protein Heatmap</h2>
        <span className="text-xs text-navy-500 font-inter">Last 91 days · IST timezone</span>
      </div>

      <div className="overflow-x-auto">
        {/* Month labels */}
        <div className="flex ml-8 mb-1">
          {monthLabels.map((label, i) => (
            <div
              key={i}
              className="text-[10px] text-navy-500 font-inter"
              style={{
                position: 'relative',
                left: `${label.weekIndex * 16}px`,
                marginRight: i < monthLabels.length - 1
                  ? `${((monthLabels[i + 1]?.weekIndex || 0) - label.weekIndex - 1) * 16}px`
                  : '0',
              }}
            >
              {label.month}
            </div>
          ))}
        </div>

        <div className="flex gap-0">
          {/* Day of week labels */}
          <div className="flex flex-col gap-[3px] mr-2 pt-0">
            {DAYS.map((day, i) => (
              <div key={i} className="h-[13px] text-[10px] text-navy-600 font-inter leading-[13px]">
                {day}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="flex gap-[3px] relative">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day, di) => (
                  <div
                    key={`${wi}-${di}`}
                    className={`w-[13px] h-[13px] rounded-[2px] ${day ? 'heatmap-cell cursor-pointer' : ''}`}
                    style={{ backgroundColor: day ? getColor(day.percentage) : 'transparent' }}
                    onMouseEnter={(e) => {
                      if (day) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({ x: rect.left, y: rect.top - 60, data: day });
                      }
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="fixed z-50 glass-card px-3 py-2 !rounded-lg border border-white/10 pointer-events-none"
            style={{ left: tooltip.x - 40, top: tooltip.y }}
          >
            <p className="text-xs text-white font-inter font-medium">{tooltip.data.date}</p>
            <p className="text-xs text-saffron-400 font-inter">
              {tooltip.data.consumed}g / {tooltip.data.goal}g ({tooltip.data.percentage}%)
            </p>
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 ml-8">
          <span className="text-[10px] text-navy-600 font-inter">Less</span>
          {[0, 25, 50, 75, 100].map((pct) => (
            <div
              key={pct}
              className="w-[13px] h-[13px] rounded-[2px]"
              style={{ backgroundColor: getColor(pct) }}
            />
          ))}
          <span className="text-[10px] text-navy-600 font-inter">More</span>
          <span className="text-[10px] text-emerald-500 font-inter ml-2">■ = Goal hit!</span>
        </div>
      </div>
    </div>
  );
}

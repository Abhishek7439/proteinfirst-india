/**
 * ProteinFirst India — PDF Report Generator
 * Creates professional weekly protein tracking report
 */

import PDFDocument from 'pdfkit';

interface ReportData {
  user: {
    name: string;
    email: string;
    proteinGoalG: any;
    dietType: string | null;
    activityLevel: string | null;
    weightKg: any;
    age: number | null;
  };
  weekly: {
    days: Array<{
      date: string;
      totalProtein: number;
      goalG: number;
      percentage: number;
    }>;
    summary: {
      avgProtein: number;
      bestDay: string;
      bestDayProtein: number;
      daysTracked: number;
      goalMetDays: number;
    };
  };
  streak: {
    current: number;
    longest: number;
    lastAchieved: string | null;
  };
  achievements: Array<{
    badgeType: string;
    badgeName: string | null;
    description: string | null;
    earnedAt: Date;
  }>;
  generatedAt: string;
}

export function generatePDFReport(data: ReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: `ProteinFirst India - Weekly Report for ${data.user.name}`,
          Author: 'ProteinFirst India',
          Subject: 'Protein Tracking Weekly Report',
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Colors
      const saffron = '#F97316';
      const navy = '#0F172A';
      const emerald = '#10B981';
      const gray = '#64748B';

      // ===== HEADER =====
      doc
        .fontSize(28)
        .fillColor(saffron)
        .text('ProteinFirst India', { align: 'center' });

      doc
        .fontSize(10)
        .fillColor(gray)
        .text('"Indians are protein deficient. You don\'t have to be."', { align: 'center' });

      doc.moveDown(0.5);

      doc
        .fontSize(18)
        .fillColor(navy)
        .text('Weekly Protein Report', { align: 'center' });

      doc
        .fontSize(10)
        .fillColor(gray)
        .text(`Generated: ${new Date(data.generatedAt).toLocaleDateString('en-IN', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}`, { align: 'center' });

      doc.moveDown(1);

      // Horizontal rule
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .strokeColor(saffron)
        .lineWidth(2)
        .stroke();

      doc.moveDown(1);

      // ===== USER INFO =====
      doc
        .fontSize(14)
        .fillColor(navy)
        .text('👤 Profile');

      doc.moveDown(0.3);

      const userInfo = [
        `Name: ${data.user.name}`,
        `Goal: ${Number(data.user.proteinGoalG)}g/day`,
        `Diet: ${data.user.dietType || 'Not set'}`,
        `Activity: ${data.user.activityLevel || 'Not set'}`,
        `Weight: ${data.user.weightKg ? `${Number(data.user.weightKg)}kg` : 'Not set'}`,
      ];

      doc.fontSize(10).fillColor(gray);
      userInfo.forEach((info) => doc.text(info));

      doc.moveDown(1);

      // ===== WEEKLY SUMMARY =====
      doc
        .fontSize(14)
        .fillColor(navy)
        .text('📊 Weekly Summary');

      doc.moveDown(0.3);

      const summary = data.weekly.summary;
      doc.fontSize(10).fillColor(gray);
      doc.text(`Average daily protein: ${summary.avgProtein}g`);
      doc.text(`Days tracked: ${summary.daysTracked}/7`);
      doc.text(`Goal met (≥80%): ${summary.goalMetDays}/7 days`);
      doc.text(`Best day: ${summary.bestDay} (${summary.bestDayProtein}g)`);

      doc.moveDown(1);

      // ===== DAILY BREAKDOWN TABLE =====
      doc
        .fontSize(14)
        .fillColor(navy)
        .text('📅 Daily Breakdown');

      doc.moveDown(0.5);

      // Table header
      const tableTop = doc.y;
      const tableLeft = 50;
      const colWidths = [120, 100, 100, 100, 75];

      doc.fontSize(9).fillColor(navy);
      doc.text('Date', tableLeft, tableTop);
      doc.text('Protein (g)', tableLeft + colWidths[0], tableTop);
      doc.text('Goal (g)', tableLeft + colWidths[0] + colWidths[1], tableTop);
      doc.text('Progress', tableLeft + colWidths[0] + colWidths[1] + colWidths[2], tableTop);

      doc.moveDown(0.3);

      doc
        .moveTo(tableLeft, doc.y)
        .lineTo(495, doc.y)
        .strokeColor('#E2E8F0')
        .lineWidth(0.5)
        .stroke();

      doc.moveDown(0.3);

      // Table rows
      for (const day of data.weekly.days) {
        const y = doc.y;
        const dateFormatted = new Date(day.date).toLocaleDateString('en-IN', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });

        doc.fontSize(9).fillColor(gray);
        doc.text(dateFormatted, tableLeft, y);
        doc.text(`${day.totalProtein}`, tableLeft + colWidths[0], y);
        doc.text(`${day.goalG}`, tableLeft + colWidths[0] + colWidths[1], y);

        const progressColor = day.percentage >= 80 ? emerald : day.percentage >= 50 ? saffron : '#EF4444';
        doc.fillColor(progressColor);
        doc.text(`${day.percentage}%`, tableLeft + colWidths[0] + colWidths[1] + colWidths[2], y);

        doc.moveDown(0.3);
      }

      doc.moveDown(1);

      // ===== STREAK =====
      doc
        .fontSize(14)
        .fillColor(navy)
        .text('🔥 Streak');

      doc.moveDown(0.3);
      doc.fontSize(10).fillColor(gray);
      doc.text(`Current streak: ${data.streak.current} days`);
      doc.text(`Longest streak: ${data.streak.longest} days`);
      if (data.streak.lastAchieved) {
        doc.text(`Last goal achieved: ${data.streak.lastAchieved}`);
      }

      doc.moveDown(1);

      // ===== ACHIEVEMENTS =====
      if (data.achievements.length > 0) {
        doc
          .fontSize(14)
          .fillColor(navy)
          .text('🏅 Achievements');

        doc.moveDown(0.3);
        doc.fontSize(10).fillColor(gray);
        for (const achievement of data.achievements) {
          doc.text(`${achievement.badgeName || achievement.badgeType} — ${achievement.description || ''}`);
        }

        doc.moveDown(1);
      }

      // ===== FOOTER =====
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .strokeColor(saffron)
        .lineWidth(1)
        .stroke();

      doc.moveDown(0.5);
      doc
        .fontSize(8)
        .fillColor(gray)
        .text(
          'ProteinFirst India · Inspired by Figuring Out Podcast FO501 · Raj Shamani × Prashant Desai (Stanford School of Medicine)',
          { align: 'center' }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

export default generatePDFReport;

import { db } from '../config/db';
import { logger } from '../utils/logger';
import { downloadAndTranscribeAudio } from './transcriptionService';
import { extractFoodFromTranscript } from './aiInsightService';

/**
 * Handle incoming WhatsApp Webhook (e.g. from Twilio)
 */
export async function handleWhatsAppMessage(body: any): Promise<string> {
  try {
    // Twilio payload typical format:
    // From: "whatsapp:+919876543210"
    // Body: text message (if any)
    // NumMedia: "1"
    // MediaUrl0: "https://api.twilio.com/..."
    // MediaContentType0: "audio/ogg"

    const fromNumberRaw = body.From || '';
    const whatsappNumber = fromNumberRaw.replace('whatsapp:', '');

    if (!whatsappNumber) {
      return "Whoops! Couldn't detect the sender number.";
    }

    // 1. Find the FamilyMember by WhatsApp Number
    const familyMember = await db.familyMember.findUnique({
      where: { whatsappNumber },
      include: { user: true }
    });

    if (!familyMember) {
      logger.warn(`Unregistered WhatsApp number: ${whatsappNumber}`);
      return "Hi! This number isn't registered to a ProteinFirst Family profile. Please ask your child to add this number in their app.";
    }

    // 2. Check if there is audio
    const numMedia = parseInt(body.NumMedia || '0', 10);
    let textToAnalyze = body.Body || '';

    if (numMedia > 0 && body.MediaContentType0?.startsWith('audio/')) {
      const mediaUrl = body.MediaUrl0;
      textToAnalyze = await downloadAndTranscribeAudio(mediaUrl);
    }

    if (!textToAnalyze || textToAnalyze.trim() === '') {
      return `Hi ${familyMember.name}, please send a voice note telling me what you ate!`;
    }

    // 3. Extract foods using Claude
    const extractedFoods = await extractFoodFromTranscript(textToAnalyze);

    if (!extractedFoods || extractedFoods.length === 0) {
      return `Sorry ${familyMember.name}, I couldn't understand the food items. Could you try sending it again?`;
    }

    // 4. Log the meals
    let totalProtein = 0;
    for (const food of extractedFoods) {
      totalProtein += food.proteinG;
      await db.mealLog.create({
        data: {
          userId: familyMember.userId,
          customFood: { name: food.name, proteinG: food.proteinG },
          quantityG: food.quantityG,
          proteinG: food.proteinG,
          mealType: 'lunch', // Simplified for demo; we could ask AI for mealType
          notes: `Logged via WhatsApp Voice Note for ${familyMember.name}`,
        }
      });
    }

    const roundedProtein = Math.round(totalProtein * 10) / 10;
    return `✅ Shabaash ${familyMember.name}! You logged ${roundedProtein}g of protein. Keep it up! 💪`;

  } catch (error) {
    logger.error('Error handling WhatsApp message:', error);
    return "Oops! Something went wrong on our end. Please try again later.";
  }
}

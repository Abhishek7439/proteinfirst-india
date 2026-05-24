/**
 * ProteinFirst India — Vision Service
 * Detects Indian foods from meal photos using Claude claude-sonnet-4-20250514 vision
 */

import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';

const client = new Anthropic();

export interface DetectedFood {
  name: string;
  name_hindi: string;
  estimated_quantity_g: number;
  protein_g: number;
  confidence: 'high' | 'medium' | 'low';
}

export async function detectMealFromPhoto(imageBase64: string, dietType: string): Promise<DetectedFood[]> {
  // Validate size (4MB limit)
  const sizeBytes = Buffer.from(imageBase64, 'base64').length;
  if (sizeBytes > 4_000_000) {
    throw new Error('IMAGE_TOO_LARGE');
  }

  try {
    const res = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Identify Indian foods in this meal photo. User is ${dietType}.
         Return ONLY valid JSON array, no markdown:
         [{ "name": "English name", "name_hindi": "Hindi name",
            "estimated_quantity_g": number, "protein_g": number,
            "confidence": "high"|"medium"|"low" }]
         Use standard ICMR protein values.`,
            },
          ],
        },
      ],
    });

    const text = res.content[0].type === 'text' ? res.content[0].text : '[]';
    const parsed: DetectedFood[] = JSON.parse(text.replace(/```json|```/g, '').trim());
    return parsed;
  } catch (error) {
    logger.error('Vision meal detection failed:', error);
    throw error;
  }
}

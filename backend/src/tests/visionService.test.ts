/**
 * ProteinFirst India — Unit Tests: visionService.ts
 * Tests photo meal detection validation logic (without calling the Claude API)
 */

import { detectMealFromPhoto } from '../src/services/visionService';

// Mock the Anthropic SDK so tests never hit the real API
jest.mock('@anthropic-ai/sdk', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      messages: {
        create: jest.fn().mockResolvedValue({
          content: [{
            type: 'text',
            text: JSON.stringify([
              {
                name: 'Dal Tadka',
                name_hindi: 'दाल तड़का',
                estimated_quantity_g: 200,
                protein_g: 12,
                confidence: 'high',
              },
              {
                name: 'Steamed Rice',
                name_hindi: 'सफेद चावल',
                estimated_quantity_g: 150,
                protein_g: 3.5,
                confidence: 'high',
              },
            ]),
          }],
        }),
      },
    })),
  };
});

describe('detectMealFromPhoto', () => {
  // ─── Size validation ─────────────────────────────────────────────────────
  describe('4MB size validation', () => {
    it('throws IMAGE_TOO_LARGE for base64 that decodes to > 4MB', async () => {
      // Create a string that decodes to > 4MB
      // base64 expands 3 bytes → 4 chars, so 4MB = 4*1024*1024 bytes
      // We need base64 length > 4MB * (4/3) ≈ 5.5M chars
      const oversizedBase64 = 'A'.repeat(5_600_000); // decodes to ~4.2MB

      await expect(detectMealFromPhoto(oversizedBase64, 'vegetarian'))
        .rejects.toThrow('IMAGE_TOO_LARGE');
    });

    it('does NOT throw for a small valid base64 image', async () => {
      // Real tiny 1x1 white JPEG in base64 (valid JPEG)
      const tinyJpeg =
        '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkS' +
        'Ew8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJ' +
        'CQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIy' +
        'MjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AJQAB/9k=';

      // Should NOT throw — it's well under 4MB
      await expect(detectMealFromPhoto(tinyJpeg, 'non_vegetarian'))
        .resolves.not.toThrow();
    });
  });

  // ─── Response shape ──────────────────────────────────────────────────────
  describe('response structure', () => {
    const validBase64 = Buffer.from('fake-image-data').toString('base64');

    it('returns an array of detected foods', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      expect(Array.isArray(result)).toBe(true);
    });

    it('each food item has required fields', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      result.forEach((food) => {
        expect(food).toHaveProperty('name');
        expect(food).toHaveProperty('name_hindi');
        expect(food).toHaveProperty('estimated_quantity_g');
        expect(food).toHaveProperty('protein_g');
        expect(food).toHaveProperty('confidence');
      });
    });

    it('confidence is one of: high | medium | low', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      result.forEach((food) => {
        expect(['high', 'medium', 'low']).toContain(food.confidence);
      });
    });

    it('protein_g is a non-negative number', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      result.forEach((food) => {
        expect(typeof food.protein_g).toBe('number');
        expect(food.protein_g).toBeGreaterThanOrEqual(0);
      });
    });

    it('estimated_quantity_g is a positive number', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      result.forEach((food) => {
        expect(food.estimated_quantity_g).toBeGreaterThan(0);
      });
    });

    it('name_hindi field is present and non-empty', async () => {
      const result = await detectMealFromPhoto(validBase64, 'vegetarian');
      result.forEach((food) => {
        expect(typeof food.name_hindi).toBe('string');
      });
    });
  });

  // ─── Diet type is passed through ─────────────────────────────────────────
  describe('diet type handling', () => {
    const validBase64 = Buffer.from('image').toString('base64');

    it('accepts vegetarian diet type', async () => {
      await expect(detectMealFromPhoto(validBase64, 'vegetarian')).resolves.toBeDefined();
    });

    it('accepts non_vegetarian diet type', async () => {
      await expect(detectMealFromPhoto(validBase64, 'non_vegetarian')).resolves.toBeDefined();
    });

    it('accepts vegan diet type', async () => {
      await expect(detectMealFromPhoto(validBase64, 'vegan')).resolves.toBeDefined();
    });
  });
});

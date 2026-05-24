/**
 * ProteinFirst India — Food Service
 * Elasticsearch search with PostgreSQL full-text search fallback
 */

import { db } from '../config/db';
import { esClient, isElasticsearchAvailable } from '../config/elasticsearch';
import { logger } from '../utils/logger';

interface FoodSearchParams {
  q?: string;
  veg?: boolean;
  vegan?: boolean;
  category?: string;
  cuisine?: string;
  page?: number;
  limit?: number;
}

interface FoodSearchResult {
  items: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Search foods using Elasticsearch or PostgreSQL fallback
 */
export async function searchFoods(params: FoodSearchParams): Promise<FoodSearchResult> {
  const { q, veg, vegan, category, cuisine, page = 1, limit = 20 } = params;
  const skip = (page - 1) * limit;

  // Try Elasticsearch first
  if (q && isElasticsearchAvailable() && esClient) {
    try {
      return await searchElasticsearch(params);
    } catch (error) {
      logger.warn('Elasticsearch search failed, falling back to PostgreSQL:', error);
    }
  }

  // PostgreSQL fallback
  const where: any = {};

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { nameHindi: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (veg !== undefined) {
    where.isVegetarian = veg;
  }

  if (vegan !== undefined) {
    where.isVegan = vegan;
  }

  if (category) {
    where.category = category;
  }

  if (cuisine) {
    where.cuisineType = cuisine;
  }

  const [items, total] = await Promise.all([
    db.foodItem.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        { proteinPer100g: 'desc' },
        { name: 'asc' },
      ],
    }),
    db.foodItem.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Elasticsearch search implementation
 */
async function searchElasticsearch(params: FoodSearchParams): Promise<FoodSearchResult> {
  const { q, veg, vegan, category, cuisine, page = 1, limit = 20 } = params;
  const from = (page - 1) * limit;

  const must: any[] = [];
  const filter: any[] = [];

  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ['name^3', 'nameHindi^2', 'category'],
        type: 'best_fields',
        fuzziness: 'AUTO',
      },
    });
  }

  if (veg !== undefined) {
    filter.push({ term: { isVegetarian: veg } });
  }

  if (vegan !== undefined) {
    filter.push({ term: { isVegan: vegan } });
  }

  if (category) {
    filter.push({ term: { category } });
  }

  if (cuisine) {
    filter.push({ term: { cuisineType: cuisine } });
  }

  const result = await esClient!.search({
    index: 'food_items',
    from,
    size: limit,
    query: {
      bool: {
        must: must.length > 0 ? must : [{ match_all: {} }],
        filter,
      },
    },
    sort: [
      '_score',
      { proteinPer100g: { order: 'desc' } },
    ] as any,
  });

  const hits = result.hits.hits;
  const total = typeof result.hits.total === 'number'
    ? result.hits.total
    : result.hits.total?.value || 0;

  // Fetch full records from DB using IDs from ES
  const ids = hits.map((hit: any) => hit._id);
  const items = ids.length > 0
    ? await db.foodItem.findMany({ where: { id: { in: ids } } })
    : [];

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get food item by ID
 */
export async function getFoodById(id: string) {
  return db.foodItem.findUnique({ where: { id } });
}

/**
 * Get food item by barcode
 * Falls back to Open Food Facts API if not in DB
 */
export async function getFoodByBarcode(barcode: string) {
  // Check local DB first
  const dbFood = await db.foodItem.findFirst({ where: { barcode } });
  if (dbFood) return dbFood;

  // Fallback to Open Food Facts API
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    const data: any = await response.json();

    if (data.status === 1 && data.product) {
      const product = data.product;
      const nutriments = product.nutriments || {};

      return {
        id: null,
        name: product.product_name || 'Unknown Product',
        nameHindi: null,
        proteinPer100g: nutriments.proteins_100g || 0,
        calsPer100g: nutriments['energy-kcal_100g'] || 0,
        carbsPer100g: nutriments.carbohydrates_100g || 0,
        fatPer100g: nutriments.fat_100g || 0,
        category: 'snack',
        isVegetarian: product.labels_tags?.includes('en:vegetarian') || false,
        isVegan: product.labels_tags?.includes('en:vegan') || false,
        barcode,
        servingSizeG: nutriments.serving_size ? parseFloat(nutriments.serving_size) : 100,
        dataSource: 'OpenFoodFacts',
        verified: false,
        external: true, // Flag to indicate this is not in our DB
      };
    }

    return null;
  } catch (error) {
    logger.error('Open Food Facts API error:', error);
    return null;
  }
}

/**
 * Create a custom food item (user-submitted)
 */
export async function createCustomFood(data: {
  name: string;
  nameHindi?: string;
  proteinPer100g: number;
  calsPer100g?: number;
  carbsPer100g?: number;
  fatPer100g?: number;
  category?: string;
  isVegetarian?: boolean;
  isVegan?: boolean;
  barcode?: string;
  servingSizeG?: number;
}) {
  return db.foodItem.create({
    data: {
      ...data,
      dataSource: 'manual',
      verified: false,
    },
  });
}

/**
 * Get popular foods (top 20 by meal_log count in last 30 days)
 */
export async function getPopularFoods(limit: number = 20) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const popular = await db.mealLog.groupBy({
    by: ['foodItemId'],
    where: {
      foodItemId: { not: null },
      loggedAt: { gte: thirtyDaysAgo },
    },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: limit,
  });

  if (popular.length === 0) {
    // If no logs yet, return top protein foods
    return db.foodItem.findMany({
      orderBy: { proteinPer100g: 'desc' },
      take: limit,
    });
  }

  const foodIds = popular
    .map((p) => p.foodItemId)
    .filter((id): id is string => id !== null);

  return db.foodItem.findMany({
    where: { id: { in: foodIds } },
  });
}

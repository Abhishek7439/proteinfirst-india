/**
 * ProteinFirst India — Elasticsearch Configuration
 * Dual-mode: Elasticsearch when available, PostgreSQL full-text search fallback
 */

import { Client } from '@elastic/elasticsearch';
import { env } from './env';
import { logger } from '../utils/logger';

let esClient: Client | null = null;
let esAvailable = false;

export async function initializeElasticsearch(): Promise<Client | null> {
  try {
    esClient = new Client({
      node: env.ELASTICSEARCH_URL,
      requestTimeout: 5000,
      maxRetries: 2,
    });

    // Test connection
    const health = await esClient.cluster.health();
    esAvailable = health.status !== 'red';

    if (esAvailable) {
      logger.info(`✅ Elasticsearch connected (status: ${health.status})`);

      // Create food_items index if it doesn't exist
      const indexExists = await esClient.indices.exists({ index: 'food_items' });
      if (!indexExists) {
        await esClient.indices.create({
          index: 'food_items',
          body: {
            settings: {
              analysis: {
                analyzer: {
                  food_analyzer: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'asciifolding', 'food_synonym'],
                  },
                },
                filter: {
                  food_synonym: {
                    type: 'synonym',
                    synonyms: [
                      'paneer,cottage cheese,indian cheese',
                      'dahi,curd,yogurt',
                      'rajma,kidney beans',
                      'chole,chickpeas,chana',
                      'roti,chapati,phulka',
                      'dal,daal,lentil',
                      'murg,chicken,murgh',
                      'ghee,clarified butter',
                      'anda,egg,anda',
                    ],
                  },
                },
              },
            },
            mappings: {
              properties: {
                name: { type: 'text', analyzer: 'food_analyzer' },
                nameHindi: { type: 'text' },
                proteinPer100g: { type: 'float' },
                calsPer100g: { type: 'float' },
                category: { type: 'keyword' },
                cuisineType: { type: 'keyword' },
                isVegetarian: { type: 'boolean' },
                isVegan: { type: 'boolean' },
                dataSource: { type: 'keyword' },
                verified: { type: 'boolean' },
              },
            },
          },
        });
        logger.info('📇 Created food_items Elasticsearch index');
      }
    } else {
      logger.warn('⚠️  Elasticsearch cluster is RED. Falling back to PostgreSQL search.');
    }

    return esClient;
  } catch (error) {
    logger.warn('⚠️  Elasticsearch unavailable. Using PostgreSQL full-text search fallback.');
    esAvailable = false;
    return null;
  }
}

export function isElasticsearchAvailable(): boolean {
  return esAvailable;
}

export { esClient };

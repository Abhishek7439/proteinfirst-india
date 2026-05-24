/**
 * ProteinFirst India — Swagger/OpenAPI Documentation
 * Auto-generated API docs at GET /api/docs
 */

import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { Express } from 'express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ProteinFirst India API',
      version: '2.0.0',
      description: `
**"Indians are protein deficient. You don't have to be."**

A production-grade protein tracking API for Indian users, inspired by
**Figuring Out Podcast FO501** — Raj Shamani × Prashant Desai (Stanford School of Medicine).

### V2 Features
- 🤖 **AI Daily Insight** — Claude claude-sonnet-4 analyzes your week, writes a specific nudge
- 📸 **Photo Meal Detection** — Claude Vision identifies Indian foods from plate photos
- 🎮 **XP System** — 6 levels from Rookie → Legendary
- 👨‍👩‍👧‍👦 **Family Tracking** — 1 account, up to 4 family profiles
- 🔥 **Streaks & Badges** — 6 achievement badges + FCM push notifications

### Authentication
All protected routes require a Bearer JWT token from \`POST /api/v1/auth/login\`.
      `,
      contact: {
        name: 'ProteinFirst India',
        url: 'https://proteinfirst.in',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      { url: 'https://proteinfirst-api.up.railway.app', description: 'Production (Railway)' },
      { url: 'http://localhost:3001', description: 'Local Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Abhishek' },
            email: { type: 'string', format: 'email' },
            weightKg: { type: 'number', example: 72 },
            age: { type: 'integer', example: 28 },
            activityLevel: { type: 'string', enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'] },
            dietType: { type: 'string', enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian'] },
            proteinGoalG: { type: 'number', example: 95.0, description: 'Auto-calculated from podcast formula' },
            xp: { type: 'integer', example: 1650 },
            level: { type: 'integer', example: 4 },
            levelName: { type: 'string', example: 'Protein Warrior' },
          },
        },
        MealLog: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            foodItemId: { type: 'string', format: 'uuid', nullable: true },
            customFood: {
              type: 'object',
              nullable: true,
              properties: {
                name: { type: 'string' },
                proteinG: { type: 'number' },
              },
            },
            quantityG: { type: 'number', example: 200 },
            proteinG: { type: 'number', example: 18 },
            mealType: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'pre_workout', 'post_workout'] },
            loggedAt: { type: 'string', format: 'date-time' },
          },
        },
        FoodItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Paneer' },
            nameHindi: { type: 'string', example: 'पनीर' },
            proteinPer100g: { type: 'number', example: 18.3 },
            calsPer100g: { type: 'number', example: 265 },
            category: { type: 'string', example: 'dairy' },
            isVegetarian: { type: 'boolean', example: true },
          },
        },
        FamilyMember: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Papa' },
            age: { type: 'integer', example: 57 },
            weightKg: { type: 'number', example: 78 },
            activityLevel: { type: 'string', example: 'light' },
            dietType: { type: 'string', example: 'vegetarian' },
            proteinGoalG: { type: 'number', example: 109.2, description: 'Auto-calculated on create/update' },
          },
        },
        DetectedFood: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Dal Tadka' },
            name_hindi: { type: 'string', example: 'दाल तड़का' },
            estimated_quantity_g: { type: 'number', example: 200 },
            protein_g: { type: 'number', example: 12 },
            confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Invalid request' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registration, login, token refresh' },
      { name: 'Foods', description: 'Indian food database with Hindi names' },
      { name: 'Meals', description: 'Log meals, photo detection, daily summary' },
      { name: 'Analytics', description: 'Weekly/monthly stats, AI insight, PDF report' },
      { name: 'Family', description: 'Multi-profile family tracking (up to 4 members)' },
      { name: 'Users', description: 'Profile, XP, achievements' },
    ],
    paths: {
      '/api/v1/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register and auto-calculate protein goal',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password', 'weightKg', 'activityLevel', 'age', 'dietType'],
                  properties: {
                    name: { type: 'string', example: 'Abhishek' },
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 8 },
                    weightKg: { type: 'number', example: 72 },
                    age: { type: 'integer', example: 28 },
                    activityLevel: { type: 'string', enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'] },
                    dietType: { type: 'string', enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian'] },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'User created with auto-calculated protein goal' },
            400: { description: 'Validation error' },
          },
        },
      },
      '/api/v1/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and receive JWT tokens',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'abhishek@example.com' },
                    password: { type: 'string', example: 'mypassword123' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful — returns accessToken and refreshToken' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/v1/meals': {
        post: {
          tags: ['Meals'],
          summary: 'Log a meal (awards XP)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    foodItemId: { type: 'string', format: 'uuid', description: 'ID from food database' },
                    customFood: {
                      type: 'object',
                      description: 'Use when food not in database',
                      properties: {
                        name: { type: 'string', example: 'Homemade Puri' },
                        proteinG: { type: 'number', example: 3 },
                      },
                    },
                    quantityG: { type: 'number', example: 200 },
                    mealType: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'pre_workout', 'post_workout'] },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Meal logged — response includes XP gained' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/api/v1/meals/detect-photo': {
        post: {
          tags: ['Meals'],
          summary: '📸 Detect Indian foods from a meal photo (Claude Vision)',
          description: 'Accepts a base64-encoded JPEG image. Max decoded size: 4MB. Returns identified foods with ICMR protein values.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['image', 'dietType'],
                  properties: {
                    image: { type: 'string', description: 'Base64-encoded image (JPEG preferred, max 4MB decoded)' },
                    dietType: { type: 'string', enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian'] },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Foods detected',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          foods: { type: 'array', items: { $ref: '#/components/schemas/DetectedFood' } },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Image too large (> 4MB) or missing fields' },
          },
        },
      },
      '/api/v1/analytics/ai-insight': {
        get: {
          tags: ['Analytics'],
          summary: '🤖 Get AI-generated daily protein insight (Claude, cached 24h)',
          description: 'Analyzes last 7 days of meal data and generates a specific, data-driven insight. Cached in Redis for 24 hours.',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'AI insight',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      insight: { type: 'string', example: "You tend to log protein only twice a day. A glass of milk before bed adds 8.5g effortlessly." },
                      generatedAt: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/v1/family': {
        get: {
          tags: ['Family'],
          summary: 'List all family members',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Family members list',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/FamilyMember' } },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Family'],
          summary: 'Add a family member (max 4 per account)',
          description: 'Protein goal is auto-calculated from weight, activity level, age, and diet type.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: {
                    name: { type: 'string', example: 'Papa' },
                    age: { type: 'integer', example: 57 },
                    weightKg: { type: 'number', example: 78 },
                    activityLevel: { type: 'string', enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'] },
                    dietType: { type: 'string', enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian'] },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Family member added' },
            400: { description: 'Maximum 4 family members allowed' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

export function setupSwagger(app: Express): void {
  const spec = swaggerJSDoc(options);

  // Serve Swagger UI at /api/docs
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(spec, {
      customSiteTitle: 'ProteinFirst India API Docs',
      customCss: `
        .topbar { background: #0F172A; }
        .topbar-wrapper img { display: none; }
        .topbar-wrapper::after {
          content: '🇮🇳 ProteinFirst India API v2.0';
          color: #F97316;
          font-weight: bold;
          font-size: 1.1rem;
          padding: 12px;
          display: block;
        }
        .swagger-ui .info .title { color: #F97316; }
      `,
    }),
  );

  // Raw spec endpoint for tooling
  app.get('/api/docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(spec);
  });
}

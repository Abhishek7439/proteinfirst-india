// API Configuration — currently using mock data
// When backend is ready, update BASE_URL to your server

export const API_CONFIG = {
  BASE_URL: 'https://api.proteinfirst.in',
  VERSION: 'v1',
  TIMEOUT: 10000,
};

export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    GOOGLE: '/auth/google',
    REFRESH: '/auth/refresh',
  },
  MEALS: {
    LOG: '/meals/log',
    HISTORY: '/meals/history',
    SEARCH: '/meals/search',
  },
  FOODS: {
    SEARCH: '/foods/search',
    DETAILS: '/foods/:id',
    INDIAN: '/foods/indian',
  },
  PROFILE: {
    GET: '/profile',
    UPDATE: '/profile/update',
  },
  ANALYTICS: {
    WEEKLY: '/analytics/weekly',
    MONTHLY: '/analytics/monthly',
    STREAKS: '/analytics/streaks',
  },
};

// Mock data flag — set to false when backend is ready
export const USE_MOCK_DATA = true;

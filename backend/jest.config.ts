/**
 * ProteinFirst India — Jest Configuration
 *
 * Runs unit + integration tests for the backend API.
 * Uses ts-jest to compile TypeScript on the fly.
 */

import type { Config } from 'jest';

const config: Config = {
  // ─── Preset & Environment ──────────────────────────────────────
  preset: 'ts-jest',
  testEnvironment: 'node',

  // ─── Test File Discovery ───────────────────────────────────────
  testMatch: [
    '<rootDir>/src/**/*.test.ts',
    '<rootDir>/src/**/*.spec.ts',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
  ],

  // ─── Path Aliases (mirrors tsconfig.json paths) ────────────────
  moduleNameMapper: {
    '^@config/(.*)$':      '<rootDir>/src/config/$1',
    '^@controllers/(.*)$': '<rootDir>/src/controllers/$1',
    '^@middlewares/(.*)$':  '<rootDir>/src/middlewares/$1',
    '^@routes/(.*)$':      '<rootDir>/src/routes/$1',
    '^@services/(.*)$':    '<rootDir>/src/services/$1',
    '^@utils/(.*)$':       '<rootDir>/src/utils/$1',
    '^@jobs/(.*)$':        '<rootDir>/src/jobs/$1',
  },

  // ─── Setup ─────────────────────────────────────────────────────
  setupFilesAfterSetup: [
    '<rootDir>/src/__tests__/setup.ts',
  ],

  // ─── Coverage ──────────────────────────────────────────────────
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
    '!src/types/**',
    '!src/server.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'lcov', 'clover'],
  coverageThresholds: {
    global: {
      branches:   60,
      functions:  60,
      lines:      70,
      statements: 70,
    },
  },

  // ─── Misc ──────────────────────────────────────────────────────
  verbose: true,
  forceExit: true,
  detectOpenHandles: true,
  clearMocks: true,
  restoreMocks: true,

  // ─── Transform ─────────────────────────────────────────────────
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
    }],
  },
};

export default config;

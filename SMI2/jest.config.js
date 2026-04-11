/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  moduleNameMapper: {
    '^@cognitive/(.*)$': '<rootDir>/src/cognitive/$1',
    '^@ghost/(.*)$': '<rootDir>/src/ghost-swarm/$1',
    '^@turbo/(.*)$': '<rootDir>/src/turbo-growth/$1',
    '^@modules/(.*)$': '<rootDir>/src/modules-v6/$1',
    '^@frontend/(.*)$': '<rootDir>/src/frontend/$1',
    '^@governance/(.*)$': '<rootDir>/src/governance/$1',
    '^@data/(.*)$': '<rootDir>/src/data-mesh/$1',
    '^@agents/(.*)$': '<rootDir>/src/agents/$1',
    '^@acee/(.*)$': '<rootDir>/src/acee/$1',
    '^@testing/(.*)$': '<rootDir>/src/testing/$1',
    '^@types/(.*)$': '<rootDir>/src/types/$1'
  }
};

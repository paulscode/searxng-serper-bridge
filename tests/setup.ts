/**
 * Jest Test Setup
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error'; // Suppress logs during tests
process.env.SEARXNG_BASE_URL = 'http://mock-searxng.local';
process.env.BRIDGE_API_KEY = 'test-api-key-12345';
process.env.PORT = '3001'; // Use different port for tests

// Increase timeout for integration tests
jest.setTimeout(10000);

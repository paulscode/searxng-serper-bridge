/**
 * Integration Tests for Search Endpoints
 * Tests the full request/response cycle with mocked SearXNG backend
 */

import request from 'supertest';
import express from 'express';

// Mock the SearXNG client module
jest.mock('../../src/services/searxng-client', () => {
  const mockSearch = jest.fn();
  const mockHealthCheck = jest.fn();
  
  return {
    searxngClient: {
      search: mockSearch,
      healthCheck: mockHealthCheck,
    },
    __mockSearch: mockSearch,
    __mockHealthCheck: mockHealthCheck,
  };
});

// Import after mocking
import { searchRoutes, healthRoutes } from '../../src/routes';
import { authMiddleware, errorHandler, notFoundHandler } from '../../src/middleware';
import {
  mockWebSearchResponse,
  mockNewsSearchResponse,
  mockImageSearchResponse,
  mockPlacesSearchResponse,
  mockEmptyResponse,
} from '../mocks/searxng-responses';

// Get mock functions
const { __mockSearch: mockSearch, __mockHealthCheck: mockHealthCheck } = jest.requireMock('../../src/services/searxng-client');

// Create test app
function createTestApp(requireAuth = false) {
  const app = express();
  app.use(express.json());
  app.use('/', healthRoutes);
  
  if (requireAuth) {
    app.use('/', authMiddleware, searchRoutes);
  } else {
    // Skip auth for most tests
    app.use('/', searchRoutes);
  }
  
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

describe('Search Endpoints Integration', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createTestApp();
    jest.clearAllMocks();
  });

  describe('POST /search', () => {
    it('should return 200 with valid search results', async () => {
      mockSearch.mockResolvedValue(mockWebSearchResponse);

      const response = await request(app)
        .post('/search')
        .send({ q: 'hello world' })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('searchParameters');
      expect(response.body).toHaveProperty('organic');
      expect(response.body).toHaveProperty('credits', 0);
      expect(response.body.searchParameters.q).toBe('hello world');
    });

    it('should return 400 when query is missing', async () => {
      const response = await request(app)
        .post('/search')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('required');
    });

    it('should accept optional parameters', async () => {
      mockSearch.mockResolvedValue(mockWebSearchResponse);

      const response = await request(app)
        .post('/search')
        .send({
          q: 'test',
          gl: 'uk',
          hl: 'en-GB',
          num: 5,
        })
        .expect(200);

      expect(response.body.searchParameters.gl).toBe('uk');
      expect(response.body.searchParameters.hl).toBe('en-GB');
      expect(response.body.searchParameters.num).toBe(5);
    });

    it('should handle GET requests as well as POST', async () => {
      mockSearch.mockResolvedValue(mockWebSearchResponse);

      const response = await request(app)
        .get('/search?q=hello')
        .expect(200);

      expect(response.body).toHaveProperty('organic');
    });
  });

  describe('POST /news', () => {
    it('should return news results', async () => {
      mockSearch.mockResolvedValue(mockNewsSearchResponse);

      const response = await request(app)
        .post('/news')
        .send({ q: 'technology' })
        .expect(200);

      expect(response.body).toHaveProperty('news');
      expect(response.body.searchParameters.type).toBe('news');
    });
  });

  describe('POST /images', () => {
    it('should return image results', async () => {
      mockSearch.mockResolvedValue(mockImageSearchResponse);

      const response = await request(app)
        .post('/images')
        .send({ q: 'sunset' })
        .expect(200);

      expect(response.body).toHaveProperty('images');
      expect(response.body.searchParameters.type).toBe('images');
    });
  });

  describe('POST /places', () => {
    it('should return places results', async () => {
      mockSearch.mockResolvedValue(mockPlacesSearchResponse);

      const response = await request(app)
        .post('/places')
        .send({ q: 'coffee shops' })
        .expect(200);

      expect(response.body).toHaveProperty('places');
      expect(response.body.searchParameters.type).toBe('places');
    });
  });

  describe('Empty Results', () => {
    it('should handle empty search results gracefully', async () => {
      mockSearch.mockResolvedValue(mockEmptyResponse);

      const response = await request(app)
        .post('/search')
        .send({ q: 'xyznonexistentquery' })
        .expect(200);

      expect(response.body).toHaveProperty('organic');
      expect(response.body.organic).toHaveLength(0);
    });
  });

  describe('Error Handling', () => {
    it('should return 500 when SearXNG is unavailable', async () => {
      mockSearch.mockRejectedValue(new Error('ECONNREFUSED'));

      const response = await request(app)
        .post('/search')
        .send({ q: 'test' })
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');
    });

    it('should return 404 for unknown endpoints', async () => {
      const response = await request(app)
        .post('/unknown-endpoint')
        .send({ q: 'test' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });
});

describe('Health Endpoints', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createTestApp();
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return 200 with status healthy when SearXNG is up', async () => {
      mockHealthCheck.mockResolvedValue(true);

      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.services.searxng).toBe('up');
    });

    it('should return 503 with status degraded when SearXNG is down', async () => {
      mockHealthCheck.mockResolvedValue(false);

      const response = await request(app)
        .get('/health')
        .expect(503);

      expect(response.body).toHaveProperty('status', 'degraded');
      expect(response.body.services.searxng).toBe('down');
    });
  });

  describe('GET /status', () => {
    it('should return detailed status information', async () => {
      mockHealthCheck.mockResolvedValue(true);
      // Also need to mock getInstanceInfo - update the mock
      const mockModule = jest.requireMock('../../src/services/searxng-client');
      mockModule.searxngClient.getInstanceInfo = jest.fn().mockResolvedValue({
        instance: 'SearXNG',
        version: '1.0.0',
      });
      
      const response = await request(app)
        .get('/status')
        .expect(200);

      expect(response.body).toHaveProperty('bridge');
      expect(response.body.bridge).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('searxng');
      expect(response.body.searxng.healthy).toBe(true);
    });
  });

  describe('GET /', () => {
    it('should return API documentation', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('endpoints');
    });
  });
});

describe('Authentication', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should reject requests without API key when auth is enabled', async () => {
    const app = createTestApp(true); // Enable auth
    
    const response = await request(app)
      .post('/search')
      .send({ q: 'test' })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });

  it('should accept requests with valid API key', async () => {
    const app = createTestApp(true);
    mockSearch.mockResolvedValue(mockWebSearchResponse);

    const response = await request(app)
      .post('/search')
      .set('X-API-KEY', 'test-api-key-12345')
      .send({ q: 'test' })
      .expect(200);

    expect(response.body).toHaveProperty('organic');
  });

  it('should reject requests with invalid API key', async () => {
    const app = createTestApp(true);
    
    const response = await request(app)
      .post('/search')
      .set('X-API-KEY', 'wrong-key')
      .send({ q: 'test' })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

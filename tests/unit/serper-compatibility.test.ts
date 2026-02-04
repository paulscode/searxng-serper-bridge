/**
 * Serper API Compatibility Tests
 * Tests that our response format matches the expected Serper API format
 */

import { transformSearchResponse } from '../../src/services/transformer';
import { SerperSearchRequest } from '../../src/types/serper';
import { mockWebSearchResponse, mockInfoboxOnlyResponse } from '../mocks/searxng-responses';

describe('Serper API Compatibility', () => {
  const request: SerperSearchRequest = {
    q: 'test query',
    gl: 'us',
    hl: 'en',
    num: 10,
  };

  describe('Response Structure', () => {
    it('should have all required top-level fields for search response', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      // Required fields per Serper API
      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('organic');
      expect(result).toHaveProperty('credits');
    });

    it('searchParameters should have correct structure', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      expect(result.searchParameters).toHaveProperty('q');
      expect(result.searchParameters).toHaveProperty('gl');
      expect(result.searchParameters).toHaveProperty('hl');
      expect(result.searchParameters).toHaveProperty('num');
      expect(result.searchParameters).toHaveProperty('type');
    });
  });

  describe('Organic Results Format', () => {
    it('should have required fields for each organic result', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      if ('organic' in result) {
        result.organic.forEach((item) => {
          // Required fields per Serper API
          expect(item).toHaveProperty('title');
          expect(typeof item.title).toBe('string');

          expect(item).toHaveProperty('link');
          expect(typeof item.link).toBe('string');
          expect(item.link).toMatch(/^https?:\/\//);

          expect(item).toHaveProperty('snippet');
          expect(typeof item.snippet).toBe('string');

          expect(item).toHaveProperty('position');
          expect(typeof item.position).toBe('number');
          expect(item.position).toBeGreaterThan(0);
        });
      }
    });

    it('positions should be sequential starting from 1', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      if ('organic' in result) {
        result.organic.forEach((item, index) => {
          expect(item.position).toBe(index + 1);
        });
      }
    });
  });

  describe('Knowledge Graph Format', () => {
    it('should have expected knowledgeGraph structure', () => {
      const result = transformSearchResponse(mockInfoboxOnlyResponse, request, 'search');

      if ('knowledgeGraph' in result && result.knowledgeGraph) {
        expect(result.knowledgeGraph).toHaveProperty('title');
        expect(typeof result.knowledgeGraph.title).toBe('string');

        // Optional but common fields
        if (result.knowledgeGraph.description) {
          expect(typeof result.knowledgeGraph.description).toBe('string');
        }
        if (result.knowledgeGraph.imageUrl) {
          expect(typeof result.knowledgeGraph.imageUrl).toBe('string');
        }
        if (result.knowledgeGraph.website) {
          expect(typeof result.knowledgeGraph.website).toBe('string');
        }
        if (result.knowledgeGraph.attributes) {
          expect(typeof result.knowledgeGraph.attributes).toBe('object');
        }
      }
    });
  });

  describe('Answer Box Format', () => {
    it('should have expected answerBox structure', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      if ('answerBox' in result && result.answerBox) {
        // Serper answerBox can have various formats, but typically has:
        expect(result.answerBox).toHaveProperty('answer');
        expect(typeof result.answerBox.answer).toBe('string');
      }
    });
  });

  describe('Related Searches Format', () => {
    it('should have expected relatedSearches structure', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      if ('relatedSearches' in result && result.relatedSearches) {
        expect(Array.isArray(result.relatedSearches)).toBe(true);

        result.relatedSearches.forEach((item) => {
          expect(item).toHaveProperty('query');
          expect(typeof item.query).toBe('string');
        });
      }
    });
  });

  describe('News Results Format', () => {
    it('should have required fields for each news result', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'news');

      if ('news' in result) {
        result.news.forEach((item) => {
          expect(item).toHaveProperty('title');
          expect(item).toHaveProperty('link');
          expect(item).toHaveProperty('snippet');
          expect(item).toHaveProperty('date');
          expect(item).toHaveProperty('source');
          expect(item).toHaveProperty('position');
        });
      }
    });
  });

  describe('Image Results Format', () => {
    it('should have required fields for each image result', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'images');

      if ('images' in result) {
        result.images.forEach((item) => {
          expect(item).toHaveProperty('title');
          expect(item).toHaveProperty('imageUrl');
          expect(item).toHaveProperty('imageWidth');
          expect(item).toHaveProperty('imageHeight');
          expect(item).toHaveProperty('thumbnailUrl');
          expect(item).toHaveProperty('link');
          expect(item).toHaveProperty('position');
        });
      }
    });
  });

  describe('Places Results Format', () => {
    it('should have required fields for each place result', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'places');

      if ('places' in result) {
        result.places.forEach((item) => {
          expect(item).toHaveProperty('title');
          expect(item).toHaveProperty('address');
          expect(item).toHaveProperty('position');
        });
      }
    });
  });

  describe('Credits Field', () => {
    it('should always include credits field as number', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      expect(result).toHaveProperty('credits');
      expect(typeof result.credits).toBe('number');
    });

    it('credits should be 0 for self-hosted SearXNG', () => {
      const result = transformSearchResponse(mockWebSearchResponse, request, 'search');

      expect(result.credits).toBe(0);
    });
  });

  describe('Type Coercion', () => {
    it('should handle missing or null values gracefully', () => {
      const sparseResponse = {
        query: 'test',
        number_of_results: 1,
        results: [
          {
            title: null as any,
            url: 'https://example.com',
            content: undefined as any,
            engine: 'test',
          },
        ],
        answers: [],
        suggestions: [],
        infoboxes: [],
      };

      const result = transformSearchResponse(sparseResponse as any, request, 'search');

      if ('organic' in result) {
        expect(result.organic[0].title).toBe('');
        expect(result.organic[0].snippet).toBe('');
      }
    });
  });
});

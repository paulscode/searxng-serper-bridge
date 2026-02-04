/**
 * Transformer Unit Tests
 * Tests the SearXNG to Serper response transformation
 */

import { transformSearchResponse } from '../../src/services/transformer';
import { SerperSearchRequest } from '../../src/types/serper';
import {
  mockWebSearchResponse,
  mockNewsSearchResponse,
  mockImageSearchResponse,
  mockPlacesSearchResponse,
  mockEmptyResponse,
  mockInfoboxOnlyResponse,
  mockResultWithAttributes,
} from '../mocks/searxng-responses';

describe('Transformer', () => {
  const defaultRequest: SerperSearchRequest = {
    q: 'test query',
    gl: 'us',
    hl: 'en',
    num: 10,
  };

  describe('transformSearchResponse - Web Search', () => {
    it('should transform basic web search results to Serper format', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');

      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('organic');
      expect(result).toHaveProperty('credits', 0);
    });

    it('should include correct searchParameters', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');

      expect(result.searchParameters).toEqual({
        q: 'test query',
        gl: 'us',
        hl: 'en',
        num: 10,
        type: 'search',
      });
    });

    it('should transform organic results with correct structure', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('organic' in result) {
        expect(result.organic).toHaveLength(3);
        
        const firstResult = result.organic[0];
        expect(firstResult).toHaveProperty('title', '"Hello, World!" program - Wikipedia');
        expect(firstResult).toHaveProperty('link', 'https://en.wikipedia.org/wiki/%22Hello,_World!%22_program');
        expect(firstResult).toHaveProperty('snippet');
        expect(firstResult).toHaveProperty('position', 1);
      }
    });

    it('should assign sequential positions to results', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('organic' in result) {
        result.organic.forEach((item, index) => {
          expect(item.position).toBe(index + 1);
        });
      }
    });

    it('should include date when publishedDate is present', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('organic' in result) {
        const resultWithDate = result.organic.find(r => r.date);
        expect(resultWithDate).toBeDefined();
        expect(resultWithDate?.date).toBe('2024-01-15');
      }
    });

    it('should transform infobox to knowledgeGraph', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('knowledgeGraph' in result && result.knowledgeGraph) {
        expect(result.knowledgeGraph).toHaveProperty('title', 'Hello World');
        expect(result.knowledgeGraph).toHaveProperty('description');
        expect(result.knowledgeGraph).toHaveProperty('imageUrl');
        expect(result.knowledgeGraph).toHaveProperty('website');
        expect(result.knowledgeGraph).toHaveProperty('attributes');
        expect(result.knowledgeGraph.attributes).toHaveProperty('First appeared', '1972');
      }
    });

    it('should transform answers to answerBox', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('answerBox' in result && result.answerBox) {
        expect(result.answerBox).toHaveProperty('answer');
        expect(result.answerBox).toHaveProperty('snippet');
        expect(result.answerBox.answer).toContain('Hello World');
      }
    });

    it('should transform suggestions to relatedSearches', () => {
      const result = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      
      if ('relatedSearches' in result && result.relatedSearches) {
        expect(result.relatedSearches).toHaveLength(3);
        expect(result.relatedSearches[0]).toHaveProperty('query', 'hello world python');
      }
    });
  });

  describe('transformSearchResponse - News Search', () => {
    it('should transform news results to Serper news format', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'news');

      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('news');
      expect(result).toHaveProperty('credits', 0);
    });

    it('should include news-specific fields', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'news');
      
      if ('news' in result) {
        expect(result.news).toHaveLength(2);
        
        const firstNews = result.news[0];
        expect(firstNews).toHaveProperty('title');
        expect(firstNews).toHaveProperty('link');
        expect(firstNews).toHaveProperty('snippet');
        expect(firstNews).toHaveProperty('date');
        expect(firstNews).toHaveProperty('source');
        expect(firstNews).toHaveProperty('position');
      }
    });

    it('should extract source from URL domain', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'news');
      
      if ('news' in result) {
        const firstNews = result.news[0];
        expect(firstNews.source).toBe('news.example.com');
      }
    });

    it('should include thumbnail as imageUrl when available', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'news');
      
      if ('news' in result) {
        const firstNews = result.news[0];
        expect(firstNews.imageUrl).toBe('https://news.example.com/images/ai-thumb.jpg');
      }
    });
  });

  describe('transformSearchResponse - Image Search', () => {
    it('should transform image results to Serper images format', () => {
      const result = transformSearchResponse(mockImageSearchResponse, defaultRequest, 'images');

      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('images');
      expect(result).toHaveProperty('credits', 0);
    });

    it('should include image-specific fields', () => {
      const result = transformSearchResponse(mockImageSearchResponse, defaultRequest, 'images');
      
      if ('images' in result) {
        expect(result.images).toHaveLength(2);
        
        const firstImage = result.images[0];
        expect(firstImage).toHaveProperty('title');
        expect(firstImage).toHaveProperty('imageUrl');
        expect(firstImage).toHaveProperty('imageWidth');
        expect(firstImage).toHaveProperty('imageHeight');
        expect(firstImage).toHaveProperty('thumbnailUrl');
        expect(firstImage).toHaveProperty('link');
        expect(firstImage).toHaveProperty('domain');
        expect(firstImage).toHaveProperty('position');
      }
    });

    it('should parse resolution into width and height', () => {
      const result = transformSearchResponse(mockImageSearchResponse, defaultRequest, 'images');
      
      if ('images' in result) {
        const firstImage = result.images[0];
        expect(firstImage.imageWidth).toBe(1920);
        expect(firstImage.imageHeight).toBe(1080);
      }
    });

    it('should handle resolution with various separators', () => {
      const result = transformSearchResponse(mockImageSearchResponse, defaultRequest, 'images');
      
      if ('images' in result) {
        // Second image has "3840 x 2160" format
        const secondImage = result.images[1];
        expect(secondImage.imageWidth).toBe(3840);
        expect(secondImage.imageHeight).toBe(2160);
      }
    });
  });

  describe('transformSearchResponse - Places Search', () => {
    it('should transform places results to Serper places format', () => {
      const result = transformSearchResponse(mockPlacesSearchResponse, defaultRequest, 'places');

      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('places');
      expect(result).toHaveProperty('credits', 0);
    });

    it('should include place-specific fields', () => {
      const result = transformSearchResponse(mockPlacesSearchResponse, defaultRequest, 'places');
      
      if ('places' in result) {
        expect(result.places).toHaveLength(2);
        
        const firstPlace = result.places[0];
        expect(firstPlace).toHaveProperty('title', 'Sunrise Coffee House');
        expect(firstPlace).toHaveProperty('address');
        expect(firstPlace).toHaveProperty('position');
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty results gracefully', () => {
      const result = transformSearchResponse(mockEmptyResponse, defaultRequest, 'search');

      expect(result).toHaveProperty('searchParameters');
      expect(result).toHaveProperty('credits', 0);
      
      if ('organic' in result) {
        expect(result.organic).toHaveLength(0);
      }
    });

    it('should handle response without infoboxes', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'search');

      if ('knowledgeGraph' in result) {
        expect(result.knowledgeGraph).toBeUndefined();
      }
    });

    it('should handle response without answers', () => {
      const result = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'search');

      if ('answerBox' in result) {
        expect(result.answerBox).toBeUndefined();
      }
    });

    it('should handle response without suggestions', () => {
      const result = transformSearchResponse(mockEmptyResponse, defaultRequest, 'search');

      if ('relatedSearches' in result) {
        expect(result.relatedSearches).toBeUndefined();
      }
    });

    it('should transform result attributes correctly', () => {
      const result = transformSearchResponse(mockResultWithAttributes, defaultRequest, 'search');

      if ('organic' in result) {
        const firstResult = result.organic[0];
        expect(firstResult.attributes).toBeDefined();
        expect(firstResult.attributes).toHaveProperty('Rating', '4.5/5');
        expect(firstResult.attributes).toHaveProperty('Price', '$99.99');
      }
    });

    it('should handle infobox with multiple attributes', () => {
      const result = transformSearchResponse(mockInfoboxOnlyResponse, defaultRequest, 'search');

      if ('knowledgeGraph' in result && result.knowledgeGraph) {
        expect(result.knowledgeGraph.attributes).toHaveProperty('Born');
        expect(result.knowledgeGraph.attributes).toHaveProperty('Died');
        expect(result.knowledgeGraph.attributes).toHaveProperty('Known for');
        expect(result.knowledgeGraph.attributes).toHaveProperty('Awards');
      }
    });

    it('should respect num limit from request', () => {
      const limitedRequest: SerperSearchRequest = { ...defaultRequest, num: 2 };
      const result = transformSearchResponse(mockWebSearchResponse, limitedRequest, 'search');

      if ('organic' in result) {
        expect(result.organic.length).toBeLessThanOrEqual(2);
      }
    });
  });

  describe('Credits', () => {
    it('should always return credits as 0 for all search types', () => {
      const webResult = transformSearchResponse(mockWebSearchResponse, defaultRequest, 'search');
      const newsResult = transformSearchResponse(mockNewsSearchResponse, defaultRequest, 'news');
      const imageResult = transformSearchResponse(mockImageSearchResponse, defaultRequest, 'images');
      const placesResult = transformSearchResponse(mockPlacesSearchResponse, defaultRequest, 'places');

      expect(webResult.credits).toBe(0);
      expect(newsResult.credits).toBe(0);
      expect(imageResult.credits).toBe(0);
      expect(placesResult.credits).toBe(0);
    });
  });
});

/**
 * Mock SearXNG Response Data
 * Realistic mock responses for testing the transformer
 */

import { SearxngSearchResponse } from '../../src/types/searxng';

/**
 * Basic web search response
 */
export const mockWebSearchResponse: SearxngSearchResponse = {
  query: 'hello world',
  number_of_results: 5,
  results: [
    {
      title: '"Hello, World!" program - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/%22Hello,_World!%22_program',
      content: 'A "Hello, World!" program is generally a simple computer program which outputs "Hello, World!" on a display device.',
      engine: 'google',
      category: 'general',
      score: 1.0,
      parsed_url: ['https', 'en.wikipedia.org', '/%22Hello,_World!%22_program', '', '', ''],
    },
    {
      title: 'Hello World - First Program',
      url: 'https://www.example.com/hello-world',
      content: 'Learn how to write your first Hello World program in various programming languages.',
      engine: 'bing',
      category: 'general',
      score: 0.9,
      parsed_url: ['https', 'www.example.com', '/hello-world', '', '', ''],
    },
    {
      title: 'Hello World Tutorial',
      url: 'https://tutorial.example.org/hello',
      content: 'Step by step tutorial for beginners on creating Hello World applications.',
      engine: 'duckduckgo',
      category: 'general',
      score: 0.85,
      parsed_url: ['https', 'tutorial.example.org', '/hello', '', '', ''],
      publishedDate: '2024-01-15',
    },
  ],
  answers: ['Hello World is traditionally the first program written when learning a new programming language.'],
  suggestions: ['hello world python', 'hello world javascript', 'hello world c++'],
  infoboxes: [
    {
      infobox: 'Hello World',
      id: 'hello-world-infobox',
      content: 'A "Hello, World!" program is a computer program that outputs "Hello, World!" on a display device.',
      img_src: 'https://upload.wikimedia.org/hello_world.png',
      urls: [
        { title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Hello_World' },
      ],
      attributes: [
        { label: 'First appeared', value: '1972' },
        { label: 'Creator', value: 'Brian Kernighan' },
      ],
    },
  ],
};

/**
 * News search response
 */
export const mockNewsSearchResponse: SearxngSearchResponse = {
  query: 'technology news',
  number_of_results: 3,
  results: [
    {
      title: 'Breaking: New AI Model Released',
      url: 'https://news.example.com/ai-model',
      content: 'A revolutionary new AI model has been released today, promising unprecedented capabilities.',
      engine: 'google news',
      category: 'news',
      score: 1.0,
      publishedDate: '2026-02-03',
      thumbnail: 'https://news.example.com/images/ai-thumb.jpg',
      parsed_url: ['https', 'news.example.com', '/ai-model', '', '', ''],
    },
    {
      title: 'Tech Giants Report Earnings',
      url: 'https://finance.example.com/earnings',
      content: 'Major technology companies reported their quarterly earnings today.',
      engine: 'bing news',
      category: 'news',
      score: 0.95,
      publishedDate: '2026-02-02',
      parsed_url: ['https', 'finance.example.com', '/earnings', '', '', ''],
    },
  ],
  answers: [],
  suggestions: [],
  infoboxes: [],
};

/**
 * Image search response
 */
export const mockImageSearchResponse: SearxngSearchResponse = {
  query: 'sunset beach',
  number_of_results: 3,
  results: [
    {
      title: 'Beautiful Sunset at the Beach',
      url: 'https://photos.example.com/sunset1',
      content: '',
      engine: 'google images',
      category: 'images',
      img_src: 'https://photos.example.com/images/sunset1-full.jpg',
      thumbnail_src: 'https://photos.example.com/images/sunset1-thumb.jpg',
      resolution: '1920x1080',
      score: 1.0,
      parsed_url: ['https', 'photos.example.com', '/sunset1', '', '', ''],
    },
    {
      title: 'Tropical Beach Sunset',
      url: 'https://images.example.org/tropical',
      content: '',
      engine: 'bing images',
      category: 'images',
      img_src: 'https://images.example.org/tropical-full.png',
      thumbnail_src: 'https://images.example.org/tropical-thumb.png',
      resolution: '3840 x 2160',
      score: 0.9,
      parsed_url: ['https', 'images.example.org', '/tropical', '', '', ''],
    },
  ],
  answers: [],
  suggestions: [],
  infoboxes: [],
};

/**
 * Places/Map search response
 */
export const mockPlacesSearchResponse: SearxngSearchResponse = {
  query: 'coffee shops near me',
  number_of_results: 2,
  results: [
    {
      title: 'Sunrise Coffee House',
      url: 'https://maps.example.com/sunrise-coffee',
      content: '123 Main Street, Downtown - Open 7am-9pm - Excellent coffee and pastries',
      engine: 'openstreetmap',
      category: 'map',
      score: 1.0,
      parsed_url: ['https', 'maps.example.com', '/sunrise-coffee', '', '', ''],
    },
    {
      title: 'Bean & Brew Cafe',
      url: 'https://maps.example.com/bean-brew',
      content: '456 Oak Avenue - Cozy atmosphere with free WiFi',
      engine: 'openstreetmap',
      category: 'map',
      score: 0.85,
      parsed_url: ['https', 'maps.example.com', '/bean-brew', '', '', ''],
    },
  ],
  answers: [],
  suggestions: ['best coffee shops', 'coffee shops with wifi'],
  infoboxes: [],
};

/**
 * Empty response (no results)
 */
export const mockEmptyResponse: SearxngSearchResponse = {
  query: 'xyznonexistentquery123456',
  number_of_results: 0,
  results: [],
  answers: [],
  suggestions: [],
  infoboxes: [],
};

/**
 * Response with only infobox (like knowledge graph queries)
 */
export const mockInfoboxOnlyResponse: SearxngSearchResponse = {
  query: 'albert einstein',
  number_of_results: 5,
  results: [
    {
      title: 'Albert Einstein - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Albert_Einstein',
      content: 'Albert Einstein was a German-born theoretical physicist.',
      engine: 'wikipedia',
      category: 'general',
      score: 1.0,
      parsed_url: ['https', 'en.wikipedia.org', '/wiki/Albert_Einstein', '', '', ''],
    },
  ],
  answers: [],
  suggestions: [],
  infoboxes: [
    {
      infobox: 'Albert Einstein',
      id: 'einstein-infobox',
      content: 'German-born theoretical physicist who developed the theory of relativity.',
      img_src: 'https://upload.wikimedia.org/einstein.jpg',
      urls: [
        { title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Albert_Einstein' },
        { title: 'Nobel Prize', url: 'https://nobelprize.org/einstein' },
      ],
      attributes: [
        { label: 'Born', value: 'March 14, 1879' },
        { label: 'Died', value: 'April 18, 1955' },
        { label: 'Known for', value: 'Theory of Relativity, E=mc²' },
        { label: 'Awards', value: 'Nobel Prize in Physics (1921)' },
      ],
    },
  ],
};

/**
 * Response with attributes on results
 */
export const mockResultWithAttributes: SearxngSearchResponse = {
  query: 'product review',
  number_of_results: 1,
  results: [
    {
      title: 'Premium Widget Review',
      url: 'https://reviews.example.com/widget',
      content: 'Comprehensive review of the Premium Widget 3000.',
      engine: 'google',
      category: 'general',
      score: 1.0,
      parsed_url: ['https', 'reviews.example.com', '/widget', '', '', ''],
      attributes: [
        { label: 'Rating', value: '4.5/5' },
        { label: 'Price', value: '$99.99' },
        { label: 'Availability', value: 'In Stock' },
      ],
    },
  ],
  answers: [],
  suggestions: [],
  infoboxes: [],
};

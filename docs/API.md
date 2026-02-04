# API Documentation

The SearXNG-Serper Bridge exposes a Serper-compatible API. AI agents and applications that integrate with Serper can use this bridge by simply changing the API URL.

## Base URL

```
http://localhost:3000  (development)
http://your-bridge-host:3000  (production)
```

## Authentication

If `BRIDGE_API_KEY` is configured, include the API key in the `X-API-KEY` header:

```bash
curl -X POST http://localhost:3000/search \
  -H "X-API-KEY: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"q": "search query"}'
```

## Endpoints

### POST /search

General web search.

**Request Body:**
```json
{
  "q": "search query",      // Required: Search query
  "gl": "us",               // Optional: Country code (default: us)
  "hl": "en",               // Optional: Language code (default: en)
  "num": 10,                // Optional: Number of results (default: 10)
  "page": 1,                // Optional: Page number (default: 1)
  "tbs": "qdr:d"            // Optional: Time range (qdr:d, qdr:w, qdr:m, qdr:y)
}
```

**Response:**
```json
{
  "searchParameters": {
    "q": "search query",
    "gl": "us",
    "hl": "en",
    "num": 10,
    "type": "search"
  },
  "organic": [
    {
      "title": "Result Title",
      "link": "https://example.com",
      "snippet": "Description of the result...",
      "position": 1
    }
  ],
  "knowledgeGraph": {
    "title": "Topic",
    "type": "Category",
    "description": "Information about the topic...",
    "attributes": {
      "Key": "Value"
    }
  },
  "answerBox": {
    "answer": "Direct answer if available",
    "snippet": "Extended snippet..."
  },
  "relatedSearches": [
    { "query": "related search 1" },
    { "query": "related search 2" }
  ],
  "credits": 0
}
```

### POST /news

News search.

**Request Body:** Same as `/search`

**Response:**
```json
{
  "searchParameters": { ... },
  "news": [
    {
      "title": "News Article Title",
      "link": "https://news-site.com/article",
      "snippet": "Article summary...",
      "date": "2 hours ago",
      "source": "News Source",
      "imageUrl": "https://...",
      "position": 1
    }
  ],
  "credits": 0
}
```

### POST /images

Image search.

**Request Body:** Same as `/search`

**Response:**
```json
{
  "searchParameters": { ... },
  "images": [
    {
      "title": "Image Title",
      "imageUrl": "https://full-image.jpg",
      "imageWidth": 1920,
      "imageHeight": 1080,
      "thumbnailUrl": "https://thumbnail.jpg",
      "thumbnailWidth": 200,
      "thumbnailHeight": 112,
      "source": "Website Name",
      "domain": "example.com",
      "link": "https://page-with-image.com",
      "position": 1
    }
  ],
  "credits": 0
}
```

### POST /places

Places/maps search.

**Request Body:** Same as `/search`

**Response:**
```json
{
  "searchParameters": { ... },
  "places": [
    {
      "title": "Place Name",
      "address": "123 Main St, City, State",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "rating": 4.5,
      "ratingCount": 100,
      "category": "Restaurant",
      "position": 1
    }
  ],
  "credits": 0
}
```

> **Note:** Places search uses OpenStreetMap data via SearXNG, not Google Maps. Results may differ from Serper.dev.

### POST /scholar

Academic/scientific paper search.

**Request Body:** Same as `/search`

**Response:**
```json
{
  "searchParameters": { ... },
  "scholar": [
    {
      "title": "Machine Learning: A Review",
      "link": "https://arxiv.org/abs/...",
      "snippet": "This paper provides a comprehensive review of...",
      "publication": "arxiv",
      "year": "2024",
      "pdfUrl": "https://arxiv.org/pdf/...",
      "position": 1
    }
  ],
  "credits": 0
}
```

**Sources:** Google Scholar, arXiv, PubMed, Semantic Scholar, CrossRef, OpenAlex (via SearXNG's `science` category)

> **Note:** Author names and citation counts are not always available from SearXNG science engines.

### GET /health

Health check endpoint.

**Response (healthy):**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-03T12:00:00.000Z",
  "services": {
    "bridge": "up",
    "searxng": "up"
  }
}
```

**Response (degraded):**
```json
{
  "status": "degraded",
  "timestamp": "2026-02-03T12:00:00.000Z",
  "services": {
    "bridge": "up",
    "searxng": "down"
  }
}
```

### GET /status

Detailed status information.

**Response:**
```json
{
  "bridge": {
    "version": "1.0.0",
    "uptime": 3600,
    "memoryUsage": { ... }
  },
  "searxng": {
    "url": "https://searxng.local.lan",
    "healthy": true,
    "info": { ... }
  },
  "config": {
    "defaultNumResults": 10,
    "defaultCountry": "us",
    "defaultLanguage": "en"
  }
}
```

### GET /

API information and documentation.

**Response:**
```json
{
  "name": "SearXNG-Serper Bridge",
  "version": "1.0.0",
  "description": "API bridge that exposes a Serper-compatible interface for SearXNG",
  "endpoints": { ... }
}
```

## Error Responses

All errors return a consistent format:

```json
{
  "error": "Error Type",
  "message": "Human-readable error description"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request - Missing or invalid parameters |
| 401 | Unauthorized - Invalid or missing API key |
| 404 | Not Found - Unknown endpoint |
| 500 | Internal Server Error |
| 503 | Service Unavailable - SearXNG is down |

## Usage Examples

### cURL

```bash
# Basic search
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{"q": "artificial intelligence"}'

# Search with parameters
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{"q": "AI news", "num": 5, "tbs": "qdr:d"}'

# News search
curl -X POST http://localhost:3000/news \
  -H "Content-Type: application/json" \
  -d '{"q": "technology"}'

# With API key
curl -X POST http://localhost:3000/search \
  -H "X-API-KEY: your-key" \
  -H "Content-Type: application/json" \
  -d '{"q": "test"}'
```

### Python

```python
import requests

# Basic search
response = requests.post(
    "http://localhost:3000/search",
    json={"q": "artificial intelligence"}
)
results = response.json()
print(results["organic"])
```

### JavaScript

```javascript
const response = await fetch("http://localhost:3000/search", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ q: "artificial intelligence" })
});
const results = await response.json();
console.log(results.organic);
```

### LangChain Integration

```python
from langchain_community.utilities import GoogleSerperAPIWrapper

# Point to your bridge instead of Serper
import os
os.environ["SERPER_API_KEY"] = "your-bridge-api-key"  # Optional

# The wrapper will work with the bridge
# You may need to modify the base URL in the wrapper
```

## Rate Limits

The bridge does not currently implement rate limiting. Rate limiting may be added in future versions.

## Differences from Serper

1. **Credits** - Always returns `0` (self-hosted, no cost)
2. **Some fields** - May not be populated if SearXNG doesn't provide them
3. **Places** - Limited compared to Google Places API
4. **Autocomplete** - Not currently implemented

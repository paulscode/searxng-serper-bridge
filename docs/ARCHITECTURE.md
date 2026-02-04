# Architecture Documentation

## Overview

The SearXNG-Serper Bridge is a translation layer that accepts requests in Serper API format and converts them to SearXNG queries, then transforms the responses back to Serper format.

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│   AI Agent      │     │  SearXNG-Serper      │     │    SearXNG      │
│   (LangChain,   │────▶│      Bridge          │────▶│    Instance     │
│    CrewAI, etc) │     │                      │     │   (Start9)      │
└─────────────────┘     └──────────────────────┘     └─────────────────┘
        │                        │                           │
        │  Serper API Format     │                           │
        │  POST /search          │  SearXNG API Format       │
        │  X-API-KEY header      │  GET /search?format=json  │
        │                        │                           │
        ▼                        ▼                           ▼
   ┌─────────┐            ┌─────────────┐            ┌─────────────┐
   │ Request │            │  Transform  │            │   Search    │
   │  JSON   │───────────▶│   Layer     │───────────▶│   Results   │
   └─────────┘            └─────────────┘            └─────────────┘
```

## Component Architecture

### 1. Entry Point (`src/index.ts`)

The main Express.js application that:
- Configures middleware (CORS, helmet, morgan)
- Sets up routes
- Handles graceful shutdown

### 2. Configuration (`src/config.ts`)

Loads and validates environment configuration:
- `SEARXNG_BASE_URL` - Upstream SearXNG instance URL
- `BRIDGE_API_KEY` - Optional API authentication
- `PORT`, `LOG_LEVEL`, etc.

### 3. Services Layer

#### SearXNG Client (`src/services/searxng-client.ts`)
- HTTP client for SearXNG communication
- Handles SSL verification options
- Request/response logging
- Health check functionality

#### Transformer (`src/services/transformer.ts`)
- Converts SearXNG response format to Serper format
- Maps fields between different schemas
- Handles various result types (organic, news, images, places)

#### Search Service (`src/services/search-service.ts`)
- Orchestrates the search flow
- Maps Serper parameters to SearXNG parameters
- Delegates to client and transformer

### 4. Routes

#### Search Routes (`src/routes/search.ts`)
- `POST /search` - General web search
- `POST /news` - News search
- `POST /images` - Image search
- `POST /places` - Places/maps search

#### Health Routes (`src/routes/health.ts`)
- `GET /health` - Basic health check
- `GET /status` - Detailed status info
- `GET /` - API documentation

### 5. Middleware

#### Authentication (`src/middleware/auth.ts`)
- Validates X-API-KEY header
- Optional (disabled if BRIDGE_API_KEY not set)

#### Error Handler (`src/middleware/error-handler.ts`)
- Consistent error response format
- Logging of errors

## Data Flow

### Request Flow

1. AI Agent sends POST request with Serper format:
   ```json
   {
     "q": "search query",
     "gl": "us",
     "hl": "en",
     "num": 10
   }
   ```

2. Bridge validates and extracts parameters

3. Parameters mapped to SearXNG format:
   ```
   GET /search?q=search+query&language=en-US&format=json&categories=general
   ```

4. SearXNG returns results

5. Transformer converts to Serper format:
   ```json
   {
     "searchParameters": { ... },
     "organic": [ ... ],
     "knowledgeGraph": { ... },
     "relatedSearches": [ ... ]
   }
   ```

### Parameter Mapping

| Serper | SearXNG | Notes |
|--------|---------|-------|
| `q` | `q` | Direct mapping |
| `gl` | `language` (combined) | Combined with `hl` to form `en-US` |
| `hl` | `language` (combined) | Language code |
| `num` | (post-filter) | SearXNG doesn't limit, we filter |
| `tbs` | `time_range` | `qdr:d` → `day`, etc. |
| `page` | `pageno` | Direct mapping |
| (type) | `categories` | `search` → `general`, etc. |

### Response Mapping

| SearXNG Field | Serper Field |
|---------------|--------------|
| `results[].url` | `organic[].link` |
| `results[].title` | `organic[].title` |
| `results[].content` | `organic[].snippet` |
| `infoboxes[]` | `knowledgeGraph` |
| `answers[]` | `answerBox` |
| `suggestions[]` | `relatedSearches[]` |

## Security Considerations

1. **API Key Authentication** - Optional X-API-KEY header matching
2. **SSL Verification** - Configurable for self-signed certificates
3. **CORS** - Enabled by default (configure as needed)
4. **Helmet** - Security headers applied
5. **Input Validation** - Query parameter validation

## Error Handling

All errors return consistent JSON format:
```json
{
  "error": "Error Type",
  "message": "Human-readable description",
  "code": "OPTIONAL_CODE"
}
```

HTTP status codes:
- `400` - Bad request (missing/invalid parameters)
- `401` - Unauthorized (invalid API key)
- `404` - Route not found
- `500` - Internal server error
- `503` - SearXNG unavailable

## Deployment Options

### Local Development
```bash
npm run dev  # Uses tsx for hot-reload
```

### Production
```bash
npm run build
npm start
```

### Docker (Future)
```bash
docker build -t searxng-serper-bridge .
docker run -p 3000:3000 -e SEARXNG_BASE_URL=... searxng-serper-bridge
```

## Performance Considerations

1. **Connection Pooling** - Axios handles keep-alive
2. **Timeouts** - Configurable via `REQUEST_TIMEOUT`
3. **Caching** - Not implemented (planned)
4. **Rate Limiting** - Not implemented (planned)

## Testing Strategy

1. **Unit Tests** - Transformer logic
2. **Integration Tests** - Full request/response cycle
3. **E2E Tests** - Against real SearXNG instance

## Future Enhancements

1. **Response Caching** - Cache frequent queries
2. **Rate Limiting** - Prevent abuse
3. **Metrics** - Prometheus endpoint
4. **Batch Requests** - Multiple queries in one request
5. **Autocomplete** - Search suggestions endpoint

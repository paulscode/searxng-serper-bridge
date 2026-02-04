# SearXNG-Serper Bridge

An API bridge that exposes a **Serper-compatible interface** for **SearXNG**, enabling AI agents designed for Serper to seamlessly use a self-hosted SearXNG instance without any code modifications.

## Why This Exists

Many AI agent frameworks (LangChain, CrewAI, AutoGPT, etc.) integrate with [Serper](https://serper.dev) for web search capabilities. This bridge allows you to:

- **Use your own SearXNG instance** instead of a paid API
- **Preserve privacy** by keeping searches on your own infrastructure
- **Drop-in replacement** - just change the API URL
- **Works with Start9** - designed for SearXNG running on Start9 servers

## Quick Start

### Prerequisites

- Node.js 18+
- A running SearXNG instance (e.g., on Start9)
- SearXNG must have JSON format enabled

### Installation

```bash
# Clone and enter directory
cd searxng-serper-bridge

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your SearXNG URL

# Start development server
npm run dev

# Or build and run production
npm run build
npm start
```

### Configuration

Edit `.env` file:

```env
# Required: Your SearXNG instance URL
SEARXNG_BASE_URL=https://searxng.local.lan

# Optional: API key for authentication
BRIDGE_API_KEY=your-secret-key

# Server port (default: 3000)
PORT=3000
```

### Test It

```bash
# Basic search
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{"q": "test query"}'

# News search
curl -X POST http://localhost:3000/news \
  -H "Content-Type: application/json" \
  -d '{"q": "technology news"}'

# Scholar/Academic search
curl -X POST http://localhost:3000/scholar \
  -H "Content-Type: application/json" \
  -d '{"q": "machine learning"}'

# Shopping/Product search
curl -X POST http://localhost:3000/shopping \
  -H "Content-Type: application/json" \
  -d '{"q": "wireless headphones"}'

# Health check
curl http://localhost:3000/health
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/search` | POST | General web search |
| `/news` | POST | News search |
| `/images` | POST | Image search |
| `/places` | POST | Places/maps search |
| `/scholar` | POST | Academic/scientific paper search |
| `/shopping` | POST | Product search (requires SearXNG shopping engines enabled) |
| `/health` | GET | Health check |
| `/status` | GET | Detailed status |

> **Note on Shopping**: The `/shopping` endpoint requires SearXNG to have shopping engines enabled (e.g., eBay, Geizhals). See [SearXNG Shopping Setup](#shopping-setup) for configuration details.

### Request Format

```json
{
  "q": "search query",      // Required
  "gl": "us",               // Country code (default: us)
  "hl": "en",               // Language code (default: en)
  "num": 10,                // Number of results (default: 10)
  "page": 1,                // Page number (default: 1)
  "tbs": "qdr:d"            // Time range: qdr:d (day), qdr:w (week), qdr:m (month), qdr:y (year)
}
```

### Response Format

```json
{
  "searchParameters": {
    "q": "search query",
    "type": "search"
  },
  "organic": [
    {
      "title": "Result Title",
      "link": "https://example.com",
      "snippet": "Description...",
      "position": 1
    }
  ],
  "knowledgeGraph": { ... },
  "answerBox": { ... },
  "relatedSearches": [ ... ],
  "credits": 0
}
```

## LangChain Integration

The bridge is designed to work with LangChain's `GoogleSerperAPIWrapper`:

```python
from langchain_community.utilities import GoogleSerperAPIWrapper
import os

# Set environment variables
os.environ["SERPER_API_KEY"] = "your-bridge-api-key"  # Optional if bridge auth disabled

# Note: You may need to modify the wrapper to use your bridge URL
# or use a custom implementation that points to your bridge
```

## SearXNG Configuration

Ensure your SearXNG instance has JSON format enabled. In your SearXNG `settings.yml`:

```yaml
search:
  formats:
    - html
    - json  # Must be enabled!
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System design and components
- [API Reference](docs/API.md) - Complete API documentation
- [Living Memory](LIVING_MEMORY.md) - Project status and context

## Project Structure

```
searxng-serper-bridge/
├── src/
│   ├── index.ts          # Application entry point
│   ├── config.ts         # Configuration
│   ├── logger.ts         # Logging setup
│   ├── types/            # TypeScript types
│   ├── services/         # Business logic
│   ├── middleware/       # Express middleware
│   └── routes/           # API routes
├── docs/                 # Documentation
├── package.json
├── tsconfig.json
└── .env.example
```

## Development

```bash
# Install dependencies
npm install

# Run with hot-reload
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## Docker

### Quick Start with Docker

```bash
# Build the image
docker build -t serper-bridge:latest .

# Run with environment variables
docker run -d \
  --name serper-bridge \
  -p 3000:3000 \
  -e SEARXNG_BASE_URL=https://your-searxng-instance.local \
  -e BRIDGE_API_KEY=your-secret-key \
  -e VERIFY_SSL=false \
  serper-bridge:latest
```

### Using Docker Compose

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with your settings

# Start the bridge
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `SEARXNG_BASE_URL` | `http://searxng:8080` | SearXNG instance URL |
| `BRIDGE_API_KEY` | (empty) | Optional API key for auth |
| `PORT` | `3000` | Bridge listening port |
| `DEFAULT_NUM_RESULTS` | `10` | Default search results |
| `DEFAULT_COUNTRY` | `us` | Default country code |
| `DEFAULT_LANGUAGE` | `en` | Default language code |
| `REQUEST_TIMEOUT` | `30000` | SearXNG request timeout (ms) |
| `LOG_LEVEL` | `info` | Logging level |
| `VERIFY_SSL` | `true` | Verify SSL certificates |

## Shopping Setup

The `/shopping` endpoint uses SearXNG's native shopping category. For best results, enable shopping engines in your SearXNG `settings.yml`:

```yaml
engines:
  # eBay - global product marketplace
  - name: ebay
    engine: ebay
    shortcut: eb
    base_url: https://www.ebay.com
    disabled: false
    categories: [shopping]

  # eBay DE - German eBay  
  - name: ebay de
    engine: ebay
    shortcut: ebde
    base_url: https://www.ebay.de
    disabled: false
    categories: [shopping]

  # eBay UK
  - name: ebay uk
    engine: ebay
    shortcut: ebuk
    base_url: https://www.ebay.co.uk
    disabled: false
    categories: [shopping]

  # Geizhals - German price comparison
  - name: geizhals
    engine: geizhals
    shortcut: gz
    disabled: false
    categories: [shopping]
```

After updating the configuration, restart SearXNG for changes to take effect.

## License

MIT

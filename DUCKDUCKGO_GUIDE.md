# DuckDuckGo Search Integration Guide

## Overview

FactCheck360 now includes DuckDuckGo search integration, allowing users to search for news headlines directly from the application and verify them for authenticity.

## Features

### 1. **Headline Search Tab** (New!)
- Search for news headlines using natural language queries
- No API key required - uses DuckDuckGo's public search
- Customizable number of results (1-50)
- Direct click-to-verify workflow

### 2. **How It Works**

#### Backend (`src/app.py`)
- **Endpoint**: `POST /api/search-headlines`
- **Parameters**:
  - `query` (string): Search query (required)
  - `max_results` (integer): Number of results (1-100, default: 20)

```json
{
  "query": "artificial intelligence news",
  "max_results": 10
}
```

- **Response**:
```json
{
  "query": "artificial intelligence news",
  "results_count": 10,
  "results": [
    {
      "title": "Article Title",
      "url": "https://example.com/article",
      "snippet": "Article preview text..."
    },
    ...
  ]
}
```

#### Frontend (`templates/index.html` & `static/js/main.js`)
- New "🔎 Search Headlines" tab in the main interface
- Search query input field
- Results per query slider (1-50)
- Clickable search results that auto-load into URL verification tab
- Responsive design with scrollable results list

## Installation

The required package is already added to `requirements.txt`:

```bash
pip install duckduckgo-search==3.9.10
```

## Usage

### Via Web Interface

1. Open FactCheck360 in your browser: `http://localhost:5000`
2. Click the **"🔎 Search Headlines"** tab
3. Enter your search query (e.g., "climate change", "AI news")
4. Set desired number of results (1-50)
5. Click **"Search Headlines"**
6. Results appear in a scrollable list below
7. Click any result to:
   - Auto-populate the URL field
   - Switch to the URL verification tab
   - Auto-verify the article

### Via Python Script

```python
from duckduckgo_search import DDGS
import time

def search_headlines(query, max_results=20):
    results = []
    with DDGS() as ddgs:
        for r in ddgs.text(query, max_results=max_results):
            results.append({
                'title': r.get('title'),
                'url': r.get('href'),
                'snippet': r.get('body')
            })
            time.sleep(0.05)  # Polite pause
    return results

# Example usage
headlines = search_headlines('technology news', max_results=10)
for h in headlines:
    print(f"{h['title']}\n{h['url']}\n{h['snippet']}\n")
```

Or run the demo:
```bash
python scripts/ddg_headlines.py
```

## API Endpoints

### Search Headlines
**Endpoint**: `POST /api/search-headlines`

**Request**:
```bash
curl -X POST http://localhost:5000/api/search-headlines \
  -H "Content-Type: application/json" \
  -d '{
    "query": "fake news detection",
    "max_results": 15
  }'
```

**Success Response** (200):
```json
{
  "query": "fake news detection",
  "results_count": 15,
  "results": [
    {
      "title": "How to Spot Fake News Online",
      "url": "https://example.com/article-1",
      "snippet": "A guide to identifying misinformation..."
    },
    ...
  ]
}
```

**Error Response** (404/500):
```json
{
  "error": "No results found",
  "details": "The search query returned no results"
}
```

## Configuration

### Rate Limiting
- Default polite delay: 0.05 seconds between requests
- Maximum results per query: 50 (capped on backend)
- No API keys or authentication required

### Performance
- Search typically completes in 2-5 seconds depending on network
- Results are cached in browser during same session
- Supports concurrent searches (new search cancels previous)

## Troubleshooting

### No Results Found
- Try a simpler, more specific query
- Check internet connection
- DuckDuckGo may rate-limit extremely broad searches

### Connection Errors
- Verify `duckduckgo-search` package is installed
- Check Flask server is running (`python run.py`)
- Ensure network connectivity

### Slow Search
- Try reducing the number of results requested
- Network latency may affect search speed
- DuckDuckGo server response time varies

## Advanced Usage

### Custom Queries with Operators

DuckDuckGo supports several query operators:

```python
# Search within specific domain
'site:bbc.com climate change'

# Exclude certain words
'artificial intelligence -hype'

# Search for exact phrase
'"fake news" detection'

# News from specific date range
'technology news 2024'
```

## Security Notes

- DuckDuckGo API: No authentication required (public API)
- Search queries are not logged locally
- URLs fetched are subject to the same security checks as direct URL verification
- Polite delays prevent excessive requests

## Integration with Fact Checking

1. **Search** for relevant headlines
2. **Click** to auto-load URL
3. **Verify** authenticity using AI model
4. **Review** confidence scores and probability distribution

## Files Modified/Created

- **Backend**: `src/app.py` - Added `/api/search-headlines` endpoint
- **Frontend**: `templates/index.html` - Added search tab
- **JavaScript**: `static/js/main.js` - Added `searchHeadlines()` function
- **Dependencies**: `requirements.txt` - Added `duckduckgo-search==3.9.10`
- **Script**: `scripts/ddg_headlines.py` - Standalone search demo

## Future Enhancements

- [ ] Search result caching
- [ ] Advanced query syntax helpers
- [ ] Search history tracking
- [ ] Filter results by date or domain
- [ ] Batch verification of search results
- [ ] Export search results as report

## Support

For issues with DuckDuckGo search:
- Check DuckDuckGo availability
- Verify network connectivity
- Review browser console for error details
- Check `logs/app.log` for backend errors

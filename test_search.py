#!/usr/bin/env python
"""Test DuckDuckGo search functionality"""

from duckduckgo_search import DDGS

try:
    print("Testing DuckDuckGo search...")
    ddgs = DDGS(timeout=10)
    results = list(ddgs.text('artificial intelligence', max_results=5))
    print(f'Found {len(results)} results')
    
    for i, r in enumerate(results[:3], 1):
        print(f'\n{i}. {r.get("title")}')
        print(f'   URL: {r.get("href")}')
        print(f'   Snippet: {r.get("body", "N/A")[:100]}...')
        
except Exception as e:
    print(f'Error: {type(e).__name__}: {str(e)}')
    import traceback
    traceback.print_exc()

"""
DuckDuckGo Headlines Search Demo
Demonstrates how to search for headlines using DuckDuckGo
"""

from duckduckgo_search import DDGS
import time

def ddg_headlines(query, max_results=20):
    """
    Search for headlines using DuckDuckGo
    
    Args:
        query (str): Search query
        max_results (int): Maximum number of results to return
    
    Returns:
        list: List of dictionaries with 'title', 'url', and 'snippet' keys
    """
    results = []
    try:
        with DDGS() as ddgs:
            for r in ddgs.text(query, max_results=max_results):
                # r keys: 'title', 'href', 'body' (summary)
                results.append({
                    'title': r.get('title'),
                    'url': r.get('href'),
                    'snippet': r.get('body')
                })
                time.sleep(0.05)  # Polite pause between requests
    except Exception as e:
        print(f"Error during search: {str(e)}")
    
    return results

if __name__ == "__main__":
    # Example searches
    queries = [
        'artificial intelligence news',
        'climate change latest',
        'technology innovation 2024'
    ]
    
    for q in queries:
        print(f"\n{'='*60}")
        print(f"Searching for: {q}")
        print(f"{'='*60}")
        
        headlines = ddg_headlines(q, max_results=5)
        
        for i, h in enumerate(headlines, 1):
            print(f"\n{i}. {h['title']}")
            print(f"   URL: {h['url']}")
            if h['snippet']:
                print(f"   Summary: {h['snippet'][:150]}...")
        
        time.sleep(0.5)  # Polite pause between different queries
    
    print(f"\n{'='*60}")
    print("Search demo completed!")

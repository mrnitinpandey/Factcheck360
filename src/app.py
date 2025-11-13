from flask import Flask, render_template, request, jsonify, make_response
import pickle
import pandas as pd
import os
import logging
from datetime import datetime
import requests
from bs4 import BeautifulSoup
import re
import time
from duckduckgo_search import DDGS

# Configure logging
logging.basicConfig(
    filename='logs/app.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

app = Flask(__name__, template_folder='../templates', static_folder='../static')

# Load the trained model and vectorizer
model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
model_path = os.path.join(model_dir, 'fact_checker_model.pkl')
vectorizer_path = os.path.join(model_dir, 'tfidf_vectorizer.pkl')

try:
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    with open(vectorizer_path, 'rb') as f:
        vectorizer = pickle.load(f)
    logging.info("Model and vectorizer loaded successfully")
except Exception as e:
    logging.error(f"Error loading model: {str(e)}")
    print(f"Error loading model: {str(e)}")

@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST')
    return response

def predict_fake_news(text):
    """Predict if text is fake news"""
    try:
        # Transform the text using the loaded vectorizer
        text_vectorized = vectorizer.transform([text])
        # Make prediction
        prediction = model.predict(text_vectorized)[0]
        # Get prediction probability
        proba = model.predict_proba(text_vectorized)[0]
        confidence = max(proba) * 100
        
        return {
            'is_fake': bool(prediction),
            'confidence': round(confidence, 2),
            'prediction': 'FAKE NEWS' if prediction == 1 else 'REAL NEWS',
            'probability': {
                'real': round(proba[0] * 100, 2),
                'fake': round(proba[1] * 100, 2)
            }
        }
    except Exception as e:
        logging.error(f"Error in predict_fake_news: {str(e)}")
        raise

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/check', methods=['POST'])
def check_news():
    """API endpoint to check news authenticity"""
    try:
        if not request.is_json:
            response = make_response(jsonify({
                'error': 'Invalid content type',
                'details': 'Request must be JSON'
            }), 400)
            response.headers['Content-Type'] = 'application/json'
            return response

        data = request.get_json()
        if not data:
            response = make_response(jsonify({
                'error': 'No data provided',
                'details': 'Request body is empty'
            }), 400)
            response.headers['Content-Type'] = 'application/json'
            return response
        
        text = data.get('text', '').strip()
        if not text:
            response = make_response(jsonify({
                'error': 'No text provided',
                'details': 'Please enter some text to analyze'
            }), 400)
            response.headers['Content-Type'] = 'application/json'
            return response
        
        # Check text length
        if len(text) < 10:
            response = make_response(jsonify({
                'error': 'Text too short',
                'details': 'Please enter at least 10 characters'
            }), 400)
            response.headers['Content-Type'] = 'application/json'
            return response
        
        # Perform prediction
        result = predict_fake_news(text)
        
        # Validate the result structure
        if not all(key in result for key in ['is_fake', 'confidence', 'prediction', 'probability']):
            response = make_response(jsonify({
                'error': 'Invalid result format',
                'details': 'Model output is incomplete'
            }), 500)
            response.headers['Content-Type'] = 'application/json'
            return response
        
        logging.info(f"Prediction made: {result['prediction']} (confidence: {result['confidence']}%)")
        
        response = make_response(jsonify(result), 200)
        response.headers['Content-Type'] = 'application/json'
        return response
        
    except ValueError as ve:
        logging.error(f"ValueError: {str(ve)}")
        response = make_response(jsonify({
            'error': 'Invalid input',
            'details': str(ve)
        }), 400)
        response.headers['Content-Type'] = 'application/json'
        return response
    except Exception as e:
        logging.error(f"Error processing request: {str(e)}")
        response = make_response(jsonify({
            'error': 'Server error',
            'details': 'An error occurred while processing your request. Please try again.'
        }), 500)
        response.headers['Content-Type'] = 'application/json'
        return response

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/api/check-batch', methods=['POST'])
def check_batch():
    """Check multiple headlines for authenticity"""
    try:
        data = request.get_json()
        if not data or 'headlines' not in data:
            return jsonify({
                'error': 'No headlines provided',
                'details': 'Headlines list is required'
            }), 400
        
        headlines = data.get('headlines', [])
        
        if not isinstance(headlines, list) or len(headlines) == 0:
            return jsonify({
                'error': 'Invalid input',
                'details': 'Please provide a non-empty list of headlines'
            }), 400
        
        # Limit to 50 headlines per request
        headlines = headlines[:50]
        
        results = []
        try:
            for headline in headlines:
                if not headline or not isinstance(headline, str):
                    continue
                
                text = headline.strip()
                if len(text) < 10:
                    results.append({
                        'headline': headline,
                        'error': 'Text too short',
                        'prediction': None
                    })
                    continue
                
                try:
                    # Perform prediction
                    text_vectorized = vectorizer.transform([text])
                    prediction = model.predict(text_vectorized)[0]
                    proba = model.predict_proba(text_vectorized)[0]
                    confidence = max(proba) * 100
                    
                    results.append({
                        'headline': headline,
                        'is_fake': bool(prediction),
                        'confidence': round(confidence, 2),
                        'prediction': 'FAKE NEWS' if prediction == 1 else 'REAL NEWS',
                        'probability': {
                            'real': round(proba[0] * 100, 2),
                            'fake': round(proba[1] * 100, 2)
                        },
                        'error': None
                    })
                except Exception as e:
                    logging.error(f"Error checking headline '{headline}': {str(e)}")
                    results.append({
                        'headline': headline,
                        'error': 'Processing error',
                        'prediction': None
                    })
            
            logging.info(f"Batch check completed for {len(results)} headlines")
            
            return jsonify({
                'total': len(results),
                'results': results
            }), 200
            
        except Exception as e:
            logging.error(f"Error in batch processing: {str(e)}")
            return jsonify({
                'error': 'Batch processing failed',
                'details': 'An error occurred while processing headlines'
            }), 500
            
    except Exception as e:
        logging.error(f"Error in check_batch: {str(e)}")
        return jsonify({
            'error': 'Server error',
            'details': 'An unexpected error occurred'
        }), 500

@app.route('/api/search-headlines', methods=['POST'])
def search_headlines():
    """Search for headlines using DuckDuckGo"""
    try:
        data = request.get_json()
        if not data or 'query' not in data:
            return jsonify({
                'error': 'No query provided',
                'details': 'Search query is required'
            }), 400
        
        query = data.get('query', '').strip()
        max_results = data.get('max_results', 20)
        
        if not query:
            return jsonify({
                'error': 'Empty query',
                'details': 'Please provide a search query'
            }), 400
        
        if max_results < 1 or max_results > 100:
            max_results = 20
        
        try:
            results = []
            # Use DDGS with the new API (version 8.1.1+)
            ddgs = DDGS(timeout=10)
            
            # The new API returns a generator, convert to list
            search_results = list(ddgs.text(query, max_results=max_results))
            
            for r in search_results:
                if r and r.get('title') and r.get('href'):
                    results.append({
                        'title': r.get('title'),
                        'url': r.get('href'),
                        'snippet': r.get('body', '')
                    })
                time.sleep(0.02)  # Minimal polite pause
            
            if not results:
                return jsonify({
                    'error': 'No results found',
                    'details': 'Try a different search query or check your internet connection'
                }), 404
            
            logging.info(f"Search completed for query '{query}': {len(results)} results found")
            
            return jsonify({
                'query': query,
                'results_count': len(results),
                'results': results
            }), 200
            
        except Exception as e:
            logging.error(f"DuckDuckGo search error: {type(e).__name__}: {str(e)}")
            return jsonify({
                'error': 'Search service temporarily unavailable',
                'details': 'Please try again in a moment or use the URL/Text input methods'
            }), 503
            
    except Exception as e:
        logging.error(f"Error in search_headlines: {type(e).__name__}: {str(e)}")
        return jsonify({
            'error': 'Server error',
            'details': 'An unexpected error occurred'
        }), 500

@app.route('/api/fetch-url', methods=['POST'])
def fetch_url():
    """Fetch and extract text content from a URL"""
    try:
        data = request.get_json()
        if not data or 'url' not in data:
            return jsonify({
                'error': 'No URL provided',
                'details': 'URL is required'
            }), 400
        
        url = data.get('url', '').strip()
        
        if not url:
            return jsonify({
                'error': 'Empty URL',
                'details': 'Please provide a valid URL'
            }), 400
        
        # Validate URL format
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        try:
            # Use a session with retries for transient network errors
            from requests.adapters import HTTPAdapter
            from urllib3.util.retry import Retry

            session = requests.Session()
            retries = Retry(total=2, backoff_factor=0.3, status_forcelist=(429, 500, 502, 503, 504))
            adapter = HTTPAdapter(max_retries=retries)
            session.mount('https://', adapter)
            session.mount('http://', adapter)

            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }

            # Try to fetch the page
            resp = session.get(url, timeout=10, headers=headers, allow_redirects=True)
            resp.raise_for_status()

            # Parse HTML content
            soup = BeautifulSoup(resp.content, 'html.parser')

            # Remove script and style elements
            for script in soup(['script', 'style']):
                script.decompose()

            # Extract text from common article elements
            article = soup.find('article') or soup.find('main') or soup.find(class_='content') or soup.find(class_='post')
            if article:
                content = article.get_text(separator=' ', strip=True)
            else:
                # Fallback: get all visible text
                content = soup.get_text(separator=' ', strip=True)

            # Clean up whitespace
            content = re.sub(r'\s+', ' ', content).strip()

            if not content or len(content) < 10:
                logging.info(f"Insufficient content extracted from URL: {url}")
                return jsonify({
                    'error': 'Insufficient content',
                    'details': 'Could not extract enough text from the URL. Try opening the page in a browser to verify it is accessible.'
                }), 400

            # Limit content to avoid processing too much text
            content = content[:5000]

            logging.info(f"Successfully fetched content from URL: {url}")

            return jsonify({
                'content': content,
                'url': url,
                'length': len(content)
            }), 200

        except requests.exceptions.SSLError as e:
            logging.error(f"SSL error fetching URL {url}: {str(e)}")
            return jsonify({
                'error': 'SSL error',
                'details': 'SSL verification failed when connecting to the URL. The site certificate may be invalid.'
            }), 525
        except requests.exceptions.Timeout as e:
            logging.error(f"Timeout fetching URL {url}: {str(e)}")
            return jsonify({
                'error': 'Request timeout',
                'details': 'The URL took too long to respond. Try again or check the URL in your browser.'
            }), 408
        except requests.exceptions.ConnectionError as e:
            logging.error(f"Connection error fetching URL {url}: {type(e).__name__}: {str(e)}")
            return jsonify({
                'error': 'Connection error',
                'details': 'Could not connect to the URL. Check your network, the URL, or whether the site is blocking automated requests.'
            }), 400
        except requests.exceptions.RequestException as e:
            logging.error(f"RequestException fetching URL {url}: {type(e).__name__}: {str(e)}")
            return jsonify({
                'error': 'Failed to fetch URL',
                'details': 'Could not retrieve content from the provided URL. See server logs for details.'
            }), 400
        
    except Exception as e:
        logging.error(f"Error in fetch_url: {str(e)}")
        return jsonify({
            'error': 'Server error',
            'details': 'An error occurred while fetching the URL'
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

// FactCheck360 - Main JavaScript

// Helper function to show errors
function showError(message) {
    const resultBox = document.getElementById('resultBox');
    resultBox.style.display = 'block';
    resultBox.classList.remove('fake-news', 'real-news');
    resultBox.classList.add('error-box');
    
    document.getElementById('resultTitle').textContent = 'Error';
    document.getElementById('resultConfidence').textContent = message;
    document.getElementById('resultSource').textContent = '';
    
    clearProbabilityBars();
}

// Helper function to clear probability bars
function clearProbabilityBars() {
    const realProb = document.getElementById('realProb');
    const fakeProb = document.getElementById('fakeProb');
    
    realProb.style.width = '0%';
    realProb.textContent = '';
    fakeProb.style.width = '0%';
    fakeProb.textContent = '';
}

// Helper function to update probability bars
function updateProbabilityBars(probability) {
    const realProb = document.getElementById('realProb');
    const fakeProb = document.getElementById('fakeProb');
    const realProbText = document.getElementById('realProbText');
    const fakeProbText = document.getElementById('fakeProbText');
    
    const realValue = probability.real || 0;
    const fakeValue = probability.fake || 0;
    
    realProb.style.width = `${realValue}%`;
    realProb.textContent = `${realValue.toFixed(1)}%`;
    if (realProbText) realProbText.textContent = `${realValue.toFixed(1)}%`;
    
    fakeProb.style.width = `${fakeValue}%`;
    fakeProb.textContent = `${fakeValue.toFixed(1)}%`;
    if (fakeProbText) fakeProbText.textContent = `${fakeValue.toFixed(1)}%`;
}

// Function to search headlines
async function searchHeadlines() {
    try {
        const query = document.getElementById('searchQuery').value.trim();
        const maxResults = parseInt(document.getElementById('searchResults').value) || 10;
        
        if (!query) {
            showError('Please enter a search query');
            return;
        }
        
        // Show loading
        document.querySelector('.loading').style.display = 'block';
        document.getElementById('searchResultsList').style.display = 'none';
        
        const response = await fetch('/api/search-headlines', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                query: query,
                max_results: Math.min(maxResults, 50)
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            document.querySelector('.loading').style.display = 'none';
            showError(data.details || data.error || 'Failed to search headlines');
            return;
        }
        
        // Now check all headlines for authenticity
        if (data.results && data.results.length > 0) {
            const headlines = data.results.map(r => r.title);
            
            try {
                const checkResponse = await fetch('/api/check-batch', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ headlines: headlines })
                });
                
                const checkData = await checkResponse.json();
                document.querySelector('.loading').style.display = 'none';
                
                if (checkResponse.ok && checkData.results) {
                    // Display search results with authenticity badges
                    const resultsList = document.getElementById('searchResultsList');
                    resultsList.innerHTML = '';
                    
                    checkData.results.forEach((result, index) => {
                        const originalResult = data.results[index];
                        const resultItem = document.createElement('div');
                        resultItem.className = 'search-result-item';
                        
                        let badge = '';
                        if (!result.error && result.prediction) {
                            const isFake = result.is_fake;
                            const badgeClass = isFake ? 'badge-danger' : 'badge-success';
                            const badgeText = isFake ? '🚨 FAKE' : '✅ REAL';
                            badge = `<span class="badge ${badgeClass}" style="margin-left: 10px;">${badgeText} (${result.confidence}%)</span>`;
                        }
                        
                        resultItem.innerHTML = `
                            <div class="search-result-title">
                                ${index + 1}. ${escapeHtml(originalResult.title)}
                                ${badge}
                            </div>
                            <div class="search-result-snippet">${escapeHtml(originalResult.snippet || 'No preview available')}</div>
                            <div class="search-result-url">${escapeHtml(originalResult.url)}</div>
                        `;
                        
                        // Add click handler to check the result
                        resultItem.addEventListener('click', function() {
                            document.getElementById('newsUrl').value = originalResult.url;
                            const urlTab = document.getElementById('url-tab');
                            const urlPane = new bootstrap.Tab(urlTab);
                            urlPane.show();
                            setTimeout(() => checkNews('url'), 100);
                        });
                        
                        resultsList.appendChild(resultItem);
                    });
                    
                    resultsList.style.display = 'block';
                } else {
                    throw new Error('Failed to check headlines');
                }
            } catch (checkError) {
                document.querySelector('.loading').style.display = 'none';
                console.error('Error checking headlines:', checkError);
                showError('Could not verify headlines. Try clicking individual results to check them.');
            }
        } else {
            document.querySelector('.loading').style.display = 'none';
            showError('No results found for your search query');
        }
        
    } catch (error) {
        console.error('Error:', error);
        document.querySelector('.loading').style.display = 'none';
        showError(error.message || 'An error occurred while searching');
    }
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Main function to check news
async function checkNews(type) {
    try {
        let text = '';
        let source = '';
        
        if (type === 'text') {
            text = document.getElementById('newsText').value.trim();
            source = 'Text Input';
            
            if (!text) {
                showError('Please enter some text to verify');
                return;
            }
            
            if (text.length < 10) {
                showError('Please enter at least 10 characters');
                return;
            }
        } else if (type === 'url') {
            const url = document.getElementById('newsUrl').value.trim();
            source = 'URL: ' + url;
            
            if (!url) {
                showError('Please enter a URL');
                return;
            }
            
            // Validate URL format
            try {
                new URL(url);
            } catch (e) {
                showError('Please enter a valid URL');
                return;
            }
            
            // Show loading
            document.querySelector('.loading').style.display = 'block';
            document.getElementById('resultBox').style.display = 'none';
            
            // Fetch content from URL
            try {
                const response = await fetch('/api/fetch-url', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ url: url })
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.details || data.error || 'Failed to fetch URL content');
                }
                
                text = data.content;
                
                if (!text || text.length < 10) {
                    throw new Error('Could not extract sufficient text from the URL');
                }
            } catch (error) {
                document.querySelector('.loading').style.display = 'none';
                showError(error.message || 'Failed to fetch URL content');
                return;
            }
        }
        
        // Show loading indicator
        document.querySelector('.loading').style.display = 'block';
        document.getElementById('resultBox').style.display = 'none';

        const response = await fetch('/api/check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();
        
        // Hide loading indicator
        document.querySelector('.loading').style.display = 'none';

        if (!response.ok) {
            throw new Error(data.details || data.error || 'Server error');
        }

        const resultBox = document.getElementById('resultBox');
        resultBox.style.display = 'block';
        resultBox.classList.remove('error-box', 'fake-news', 'real-news');
        
        if (data.error) {
            resultBox.classList.add('error-box');
            document.getElementById('resultTitle').textContent = 'Error';
            document.getElementById('resultConfidence').textContent = data.details || data.error;
            document.getElementById('resultSource').textContent = '';
            clearProbabilityBars();
            return;
        }
        
        // Update result box class based on prediction
        resultBox.classList.add(data.is_fake ? 'fake-news' : 'real-news');
        
        // Update result title and confidence
        document.getElementById('resultTitle').textContent = data.prediction || 'Analysis Complete';
        document.getElementById('resultConfidence').textContent = 
            `Confidence: ${data.confidence || 0}%`;
        document.getElementById('resultSource').textContent = `Source: ${source}`;
        
        // Update probability bars
        updateProbabilityBars(data.probability || { real: 0, fake: 0 });
        
    } catch (error) {
        console.error('Error:', error);
        document.querySelector('.loading').style.display = 'none';
        showError(error.message || 'An error occurred while processing your request');
    }
}

// Allow Enter key to submit
document.addEventListener('DOMContentLoaded', function() {
    const newsText = document.getElementById('newsText');
    const newsUrl = document.getElementById('newsUrl');
    const searchQuery = document.getElementById('searchQuery');
    
    if (newsText) {
        newsText.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && e.ctrlKey) {
                checkNews('text');
            }
        });
    }
    
    if (newsUrl) {
        newsUrl.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkNews('url');
            }
        });
    }
    
    if (searchQuery) {
        searchQuery.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchHeadlines();
            }
        });
    }
});

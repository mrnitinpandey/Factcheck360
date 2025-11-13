# FactCheck360 - Updated Features Guide

## New Features: Text & URL Input Options

Your FactCheck360 application now supports two ways to verify news:

### 1. **Paste Text** (Default Tab)
- Paste news headlines, articles, or any text content
- Minimum 10 characters required
- Perfect for:
  - News headlines
  - Article excerpts
  - Social media posts
  - News content you've copied

**How to use:**
1. Click the "📝 Paste Text" tab
2. Paste your news text or headline
3. Click "Verify Text"
4. View the results with confidence scores

---

### 2. **Enter URL** (New Feature)
- Paste the URL of a news article
- App automatically extracts the content
- Perfect for:
  - Full news articles
  - Blog posts
  - News websites
  - Online publications

**How to use:**
1. Click the "🔗 Enter URL" tab
2. Paste the full article URL (e.g., https://example.com/news)
3. Click "Verify URL"
4. App fetches and analyzes the article content
5. View the results

---

## API Endpoints

### Check Text
**POST** `/api/check`
```json
{
  "text": "Your news text here..."
}
```

### Fetch and Check URL
**POST** `/api/fetch-url`
```json
{
  "url": "https://example.com/news-article"
}
```

---

## Features & Capabilities

✅ **Text Analysis** - Check any text content
✅ **URL Fetching** - Automatically extract article content from URLs
✅ **95.2% Accuracy** - Trained on 44,898 news articles
✅ **Real-time Results** - Instant fake news detection
✅ **Confidence Scores** - Probability percentages
✅ **Source Tracking** - Shows which content was analyzed
✅ **Error Handling** - Clear error messages for invalid inputs

---

## Browser Compatibility

Works on:
- Chrome/Edge (Latest)
- Firefox (Latest)
- Safari (Latest)
- Mobile browsers (Responsive design)

---

## Keyboard Shortcuts

| Input Type | Shortcut |
|-----------|----------|
| Text | Ctrl + Enter (in textarea) |
| URL | Enter (in URL field) |

---

## Troubleshooting

### URL Fetching Issues

**Error: "Connection error"**
- The website may not be accessible
- Check if URL is correct
- Some websites block automated access
- Try a different article URL

**Error: "Request timeout"**
- The website is taking too long to respond
- Try again or use a different URL
- Consider using the text input instead

**Error: "Insufficient content"**
- The website doesn't have enough readable text
- Website content may be blocked or behind paywall
- Try copying the article text manually instead

### General Issues

**Results not showing?**
- Ensure you have at least 10 characters of text
- Check browser console for errors (F12)
- Verify you have internet connection

---

## How It Works

1. **User Input**: Text or URL
2. **Content Extraction**: For URLs, the system extracts article content
3. **Text Processing**: Content is cleaned and prepared
4. **Feature Extraction**: TF-IDF vectorization
5. **ML Prediction**: Naive Bayes classifier analyzes content
6. **Results**: Fake/Real classification with confidence score

---

## Technical Details

- **Algorithm**: Multinomial Naive Bayes
- **Vectorization**: TF-IDF with n-grams
- **Training Data**: 44,898 verified news articles
- **Model Accuracy**: 95.2%
- **Content Limit**: 5,000 characters (per URL)
- **Timeout**: 10 seconds (URL fetch)

---

## Sample URLs to Test

Try these legitimate news URLs:
- BBC: https://www.bbc.com/news
- Reuters: https://www.reuters.com/
- AP News: https://apnews.com/
- NPR: https://www.npr.org/

---

## Security & Privacy

✅ **No Data Storage** - Content is not saved
✅ **No Tracking** - Anonymous analysis
✅ **HTTPS Support** - Secure connections
✅ **Content Limits** - Prevents abuse
✅ **Timeout Protection** - Prevents hanging

---

For more information, check the main README.md or QUICKSTART.md files.

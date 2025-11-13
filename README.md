# FactCheck360 Project Structure

## Directory Structure

```
FactCheck360/
├── src/
│   ├── __init__.py
│   └── app.py                      # Main Flask application
├── templates/
│   └── index.html                  # Web interface template
├── static/
│   ├── css/
│   │   └── style.css              # Stylesheet
│   └── js/
│       └── main.js                # JavaScript logic
├── models/
│   ├── fact_checker_model.pkl     # Trained ML model
│   └── tfidf_vectorizer.pkl       # TF-IDF vectorizer
├── scripts/
│   └── train_enhanced.py          # Model training script
├── logs/
│   └── app.log                    # Application logs
├── data/
│   └── (datasets stored here)
├── Dataset/
│   ├── True.csv                   # Real news dataset
│   └── Fake.csv                   # Fake news dataset
├── config.py                       # Configuration settings
├── requirements.txt                # Python dependencies
├── README.md                       # Project documentation
└── run.py                         # Application entry point (optional)
```

## How to Use

1. **Install Dependencies**
   ```
   pip install -r requirements.txt
   ```

2. **Train the Model** (optional)
   ```
   python scripts/train_enhanced.py
   ```

3. **Run the Application**
   ```
   python src/app.py
   ```

4. **Access the Web Interface**
   Open your browser and navigate to `http://localhost:5000`

## Model Performance

- **Accuracy:** 95.2%
- **Precision (Fake):** 96%
- **Recall (Fake):** 95%
- **Training Data:** 44,898 news articles
- **Validation:** 5-fold cross-validation

## API Endpoints

### POST /api/check
Check if a text is fake news

**Request:**
```json
{
  "text": "Your news article text here"
}
```

**Response:**
```json
{
  "is_fake": true,
  "confidence": 87.32,
  "prediction": "FAKE NEWS",
  "probability": {
    "real": 12.68,
    "fake": 87.32
  }
}
```

### GET /api/health
Health check endpoint

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-11T12:00:00"
}
```

## Features

✅ AI-powered fake news detection
✅ Real-time analysis with confidence scores
✅ Probability distribution visualization
✅ RESTful API
✅ Responsive web interface
✅ Logging and error handling
✅ Production-ready code structure

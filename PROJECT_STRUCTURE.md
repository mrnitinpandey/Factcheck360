# FactCheck360 - Project Overview

## 📊 Complete File Structure

```
FactCheck360/
│
├── 📁 src/                          # Source code
│   ├── __init__.py                  # Package initialization
│   └── app.py                       # Main Flask application
│
├── 📁 templates/                    # HTML templates
│   └── index.html                   # Web interface
│
├── 📁 static/                       # Static assets
│   ├── 📁 css/
│   │   └── style.css                # Custom styling
│   └── 📁 js/
│       └── main.js                  # Frontend JavaScript
│
├── 📁 scripts/                      # Utility scripts
│   ├── train_enhanced.py            # Model training (improved)
│   ├── train_kaggle_api.py          # Kaggle dataset training
│   └── setup_kaggle_and_train.py    # Kaggle setup & training
│
├── 📁 models/                       # Trained ML models
│   ├── fact_checker_model.pkl       # Trained classifier
│   └── tfidf_vectorizer.pkl         # TF-IDF vectorizer
│
├── 📁 logs/                         # Application logs
│   └── app.log                      # Runtime logs
│
├── 📁 Dataset/                      # Training datasets
│   ├── True.csv                     # Real news (21,417 articles)
│   └── Fake.csv                     # Fake news (23,481 articles)
│
├── 📄 config.py                     # Configuration settings
├── 📄 requirements.txt              # Python dependencies
├── 📄 .gitignore                    # Git ignore rules
├── 📄 run.py                        # Application entry point
├── 📄 README.md                     # Full documentation
└── 📄 QUICKSTART.md                 # Quick start guide
```

## 🚀 Quick Start

```powershell
# 1. Activate virtual environment
.\venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the application
python run.py
```

**Access:** http://localhost:5000

## 📈 Model Performance

| Metric | Value |
|--------|-------|
| **Accuracy** | 95.2% |
| **Precision (Fake News)** | 96% |
| **Recall (Fake News)** | 95% |
| **F1-Score** | 95% |
| **CV Score** | 94.82% ± 0.07% |
| **Training Samples** | 35,918 |
| **Test Samples** | 8,980 |
| **Total Data** | 44,898 articles |

## 🔧 Technology Stack

- **Backend:** Flask 3.0.0
- **ML Framework:** scikit-learn 1.3.2
- **Data Processing:** pandas 2.1.3
- **Vectorization:** TF-IDF (scikit-learn)
- **Algorithm:** Multinomial Naive Bayes
- **Frontend:** Bootstrap 5.1.3, Vanilla JavaScript
- **Database:** File-based (pickle)

## 📡 API Endpoints

### POST /api/check
Analyze text for fake news

```json
Request:
{
  "text": "News article content here..."
}

Response:
{
  "is_fake": false,
  "confidence": 92.45,
  "prediction": "REAL NEWS",
  "probability": {
    "real": 92.45,
    "fake": 7.55
  }
}
```

### GET /api/health
Server health check

```json
{
  "status": "healthy",
  "timestamp": "2025-11-11T12:00:00"
}
```

## 💡 Key Features

- ✅ Real-time fake news detection
- ✅ Confidence scoring (0-100%)
- ✅ Probability distribution visualization
- ✅ Responsive web interface
- ✅ RESTful API for integration
- ✅ Comprehensive error handling
- ✅ Application logging
- ✅ Production-ready architecture

## 📚 File Descriptions

| File | Purpose |
|------|---------|
| `src/app.py` | Flask application with API endpoints |
| `config.py` | Configuration and settings management |
| `run.py` | Application entry point |
| `requirements.txt` | Python package dependencies |
| `templates/index.html` | Web interface template |
| `static/css/style.css` | UI styling |
| `static/js/main.js` | Frontend logic |
| `scripts/train_enhanced.py` | Model training script |

## 🎯 How to Use

### Web Interface
1. Go to http://localhost:5000
2. Paste news text in the textarea
3. Click "Verify News"
4. View results with confidence scores

### API Integration
```python
import requests

url = "http://localhost:5000/api/check"
data = {"text": "Your news article here..."}
response = requests.post(url, json=data)
result = response.json()

print(f"Prediction: {result['prediction']}")
print(f"Confidence: {result['confidence']}%")
```

## 📝 Training New Model

```powershell
python scripts/train_enhanced.py
```

The script will:
1. Load True.csv and Fake.csv
2. Clean and prepare data
3. Train Naive Bayes classifier
4. Evaluate with cross-validation
5. Save models to `models/` directory

## 🔐 Security Notes

- ⚠️ Change `SECRET_KEY` in `config.py` for production
- ⚠️ Use HTTPS in production
- ⚠️ Add authentication if deploying publicly
- ⚠️ Set `DEBUG = False` in production

## 📦 Deployment

For production deployment:
```bash
gunicorn --bind 0.0.0.0:5000 src.app:app
```

## 📞 Support

- Check `logs/app.log` for errors
- Review `README.md` for detailed documentation
- See `QUICKSTART.md` for quick reference

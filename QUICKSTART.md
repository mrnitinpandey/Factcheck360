# Quick Start Guide for FactCheck360

## Project Structure

```
FactCheck360/
├── src/
│   └── app.py                    # Main Flask application
├── templates/
│   └── index.html                # Web interface
├── static/
│   ├── css/style.css             # Styling
│   └── js/main.js                # Frontend logic
├── scripts/
│   └── train_enhanced.py         # Model training
├── models/                       # Trained models (auto-created)
├── logs/                         # Application logs
├── config.py                     # Configuration
├── requirements.txt              # Dependencies
├── README.md                     # Documentation
└── run.py                        # Application entry point
```

## Installation & Setup

### 1. Create Virtual Environment
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 2. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 3. Train the Model (Optional - already trained)
```powershell
python scripts/train_enhanced.py
```

### 4. Run the Application
```powershell
python run.py
```

The application will start at: **http://localhost:5000**

## API Usage

### Check News Authenticity
**POST** `/api/check`

**Request:**
```bash
curl -X POST http://localhost:5000/api/check \
  -H "Content-Type: application/json" \
  -d '{"text": "Your news article here"}'
```

**Response:**
```json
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

### Health Check
**GET** `/api/health`

```bash
curl http://localhost:5000/api/health
```

## Model Information

- **Algorithm:** Naive Bayes with TF-IDF Vectorization
- **Training Data:** 44,898 news articles (real & fake)
- **Accuracy:** 95.2%
- **Precision (Fake):** 96%
- **Recall (Fake):** 95%

## Features

✅ Web-based news verification interface
✅ RESTful API for integration
✅ 95.2% accuracy on fake news detection
✅ Real-time probability visualization
✅ Comprehensive error handling
✅ Application logging
✅ Production-ready code structure

## Troubleshooting

### Model Not Loading
- Ensure `models/fact_checker_model.pkl` exists
- Run `python scripts/train_enhanced.py` to retrain

### Port Already in Use
Change the port in `src/app.py`:
```python
app.run(debug=True, port=5001)
```

### Missing Dependencies
```powershell
pip install -r requirements.txt --force-reinstall
```

## Next Steps

1. Integrate the API into your application
2. Customize the web interface styling
3. Add more training data for better accuracy
4. Deploy to production using Gunicorn/WSGI

## Support & Issues

For issues or improvements, check:
- Application logs: `logs/app.log`
- Model training output during training
- Browser console for frontend errors

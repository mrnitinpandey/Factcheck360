"""
FactCheck360 - Main Application Entry Point
"""

import sys
import os

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from app import app

if __name__ == '__main__':
    print("""
    ╔════════════════════════════════════════════╗
    ║       FactCheck360 - Fake News Detector    ║
    ║                                            ║
    ║    Starting Flask Application...           ║
    ║    Open: http://localhost:5000             ║
    ╚════════════════════════════════════════════╝
    """)
    app.run(debug=True, port=5000, host='127.0.0.1')

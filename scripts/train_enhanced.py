import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import pickle
import warnings
import os

warnings.filterwarnings('ignore')

def train_enhanced_model():
    """
    Train an enhanced fact-checking model with improved preprocessing
    and cross-validation using True.csv and Fake.csv datasets
    """
    try:
        print("Loading Fake and True news datasets...")
        dataset_path = r"C:\Users\NITIN Kumar\OneDrive\Desktop\FactCheck360\Dataset"
        
        # Load true news
        true_csv = os.path.join(dataset_path, "True.csv")
        true_df = pd.read_csv(true_csv)
        true_df['label'] = 0  # 0 for real news
        
        # Load fake news
        fake_csv = os.path.join(dataset_path, "Fake.csv")
        fake_df = pd.read_csv(fake_csv)
        fake_df['label'] = 1  # 1 for fake news
        
        print(f"True news samples: {len(true_df)}")
        print(f"Fake news samples: {len(fake_df)}")
        
        # Combine datasets
        df = pd.concat([true_df, fake_df], ignore_index=True)
        print(f"Combined dataset: {df.shape[0]} samples, {df.shape[1]} columns")
        print(f"Columns: {df.columns.tolist()}")
        
        # Data cleaning
        print("\nCleaning data...")
        df['title'] = df['title'].fillna('').astype(str)
        df['text'] = df['text'].fillna('').astype(str)
        
        # Combine title and text for better feature extraction
        df['combined_text'] = df['title'] + " " + df['text']
        
        # Remove empty rows
        df = df[df['combined_text'].str.strip().astype(bool)]
        df['combined_text'] = df['combined_text'].str.strip()
        
        print(f"Data cleaned: {df.shape[0]} samples remaining")
        print(f"Label distribution:\n{df['label'].value_counts()}")
        
        X = df['combined_text']
        y = df['label']
        
        # Split the dataset
        print("\nSplitting dataset into train/test...")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        print(f"Train set: {len(X_train)} samples")
        print(f"Test set: {len(X_test)} samples")
        
        # Create and train the model
        print("\nTraining model with TF-IDF + Naive Bayes...")
        
        # Method 1: Simple Naive Bayes
        vectorizer = TfidfVectorizer(
            max_features=5000,
            ngram_range=(1, 2),
            min_df=2,
            max_df=0.8
        )
        X_train_tfidf = vectorizer.fit_transform(X_train)
        X_test_tfidf = vectorizer.transform(X_test)
        
        classifier = MultinomialNB()
        classifier.fit(X_train_tfidf, y_train)
        
        # Make predictions
        predictions = classifier.predict(X_test_tfidf)
        
        # Print performance metrics
        accuracy = accuracy_score(y_test, predictions)
        
        print("\n" + "="*60)
        print("MODEL PERFORMANCE METRICS")
        print("="*60)
        print(f"Accuracy: {accuracy:.4f}")
        print(f"\nClassification Report:\n{classification_report(y_test, predictions)}")
        print(f"\nConfusion Matrix:\n{confusion_matrix(y_test, predictions)}")
        
        # Cross-validation score
        print("\nPerforming 5-fold cross-validation...")
        cv_scores = cross_val_score(
            classifier,
            X_train_tfidf,
            y_train,
            cv=5,
            scoring='accuracy'
        )
        print(f"Cross-validation scores: {cv_scores}")
        print(f"Mean CV score: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
        
        # Save the model and vectorizer
        print("\n" + "="*60)
        print("Saving model and vectorizer...")
        print("="*60)
        
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        os.makedirs(model_dir, exist_ok=True)
        
        with open(os.path.join(model_dir, 'fact_checker_model.pkl'), 'wb') as f:
            pickle.dump(classifier, f)
        with open(os.path.join(model_dir, 'tfidf_vectorizer.pkl'), 'wb') as f:
            pickle.dump(vectorizer, f)
            
        print("✓ Model saved: models/fact_checker_model.pkl")
        print("✓ Vectorizer saved: models/tfidf_vectorizer.pkl")
        print("\nModel training completed successfully!")
        
    except Exception as e:
        print(f"Error occurred: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    train_enhanced_model()

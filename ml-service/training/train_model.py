
import pandas as pd
import joblib

from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "training" / "dataset" / "network_metrics.csv"
MODEL_PATH = BASE_DIR / "app" / "models" / "outage_model.pkl"

# 1. Load dataset
df = pd.read_csv(DATASET_PATH)

# 2. Select model features
FEATURES = [
    "latency",
    "jitter",
    "packet_loss",
    "throughput",
    "cpu_usage",
    "memory_usage",
    "temperature",
    "alarm_count"
]

TARGET = "outage"

X = df[FEATURES]
y = df[TARGET]

# 3. Split dataset into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("Training records:", len(X_train))
print("Testing records:", len(X_test))

# 4. Create Random Forest model
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1
)

# 5. Train model
print("\nTraining Random Forest model...")
model.fit(X_train, y_train)

# 6. Make predictions
y_pred = model.predict(X_test)
y_probability = model.predict_proba(X_test)[:, 1]

# 7. Evaluate model
print("\n========== MODEL EVALUATION ==========")

print("\nAccuracy:")
print(accuracy_score(y_test, y_pred))

print("\nClassification Report:")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Normal", "Outage"],
    zero_division=0
))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))

print("\nROC-AUC Score:")
print(roc_auc_score(y_test, y_probability))

# 8. Feature importance
print("\nFeature Importance:")

importance = pd.Series(
    model.feature_importances_,
    index=FEATURES
).sort_values(ascending=False)

print(importance)

# 9. Save trained model and feature information
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

model_data = {
    "model": model,
    "features": FEATURES,
    "model_version": "1.0"
}

joblib.dump(model_data, MODEL_PATH)

print("\nModel saved successfully!")
print("Location:", MODEL_PATH)

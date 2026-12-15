
import joblib
from pathlib import Path

# Locate the trained model
BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "app" / "models" / "outage_model.pkl"


def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found: {MODEL_PATH}"
        )

    model_data = joblib.load(MODEL_PATH)

    print("Outage prediction model loaded successfully!")

    return model_data


# Load model once when the module is imported
model_data = load_model()

model = model_data["model"]
FEATURES = model_data["features"]
MODEL_VERSION = model_data["model_version"]

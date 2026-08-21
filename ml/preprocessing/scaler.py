from pathlib import Path

import joblib
from sklearn.preprocessing import StandardScaler


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

SCALER_PATH = MODEL_DIR / "scaler.pkl"


def create_scaler():
    return StandardScaler()


def fit_scaler(X):
    scaler = create_scaler()

    X_scaled = scaler.fit_transform(X)

    joblib.dump(scaler, SCALER_PATH)

    return scaler, X_scaled


def load_scaler():
    if not SCALER_PATH.exists():
        raise FileNotFoundError(
            f"Scaler not found: {SCALER_PATH}"
        )

    return joblib.load(SCALER_PATH)


def transform(X):
    scaler = load_scaler()

    return scaler.transform(X)
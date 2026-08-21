from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import IsolationForest


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

MODEL_PATH = MODEL_DIR / "anomaly_model.pkl"


class IoTAnomalyDetector:

    def __init__(
        self,
        contamination=0.05,
        random_state=42
    ):
        self.model = IsolationForest(
            contamination=contamination,
            n_estimators=200,
            random_state=random_state,
            n_jobs=-1
        )

    def train(self, X):
        self.model.fit(X)
        joblib.dump(self.model, MODEL_PATH)

        return self.model

    def predict(self, X):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                "Anomaly model has not been trained yet."
            )

        model = joblib.load(MODEL_PATH)

        predictions = model.predict(X)

        # Isolation Forest:
        # 1  = normal
        # -1 = anomaly

        return np.where(predictions == -1, 1, 0)

    def anomaly_score(self, X):

        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                "Anomaly model has not been trained yet."
            )

        model = joblib.load(MODEL_PATH)

        raw_scores = model.decision_function(X)

        # Convert into 0-100 risk score
        risk = 1 / (1 + np.exp(raw_scores * 5))

        return np.clip(risk * 100, 0, 100)
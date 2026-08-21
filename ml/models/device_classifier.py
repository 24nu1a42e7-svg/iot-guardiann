from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestClassifier


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

CLASSIFIER_PATH = MODEL_DIR / "classifier.pkl"


class IoTDeviceClassifier:

    def __init__(self):

        self.model = RandomForestClassifier(
            n_estimators=150,
            random_state=42,
            class_weight="balanced"
        )

    def train(self, X, y):

        self.model.fit(X, y)

        joblib.dump(
            self.model,
            CLASSIFIER_PATH
        )

        return self.model

    def predict(self, X):

        if not CLASSIFIER_PATH.exists():
            raise FileNotFoundError(
                "Device classifier has not been trained."
            )

        model = joblib.load(CLASSIFIER_PATH)

        return model.predict(X)

    def predict_probability(self, X):

        if not CLASSIFIER_PATH.exists():
            raise FileNotFoundError(
                "Device classifier has not been trained."
            )

        model = joblib.load(CLASSIFIER_PATH)

        return model.predict_proba(X)
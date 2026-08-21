from pathlib import Path

import joblib
import numpy as np
from sklearn.neural_network import MLPRegressor


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

AUTOENCODER_PATH = MODEL_DIR / "autoencoder.pkl"


class IoTAutoencoder:

    def __init__(self, random_state=42):

        self.model = MLPRegressor(
            hidden_layer_sizes=(16, 8, 16),
            activation="relu",
            solver="adam",
            max_iter=300,
            random_state=random_state
        )

    def train(self, X):

        self.model.fit(X, X)

        joblib.dump(
            self.model,
            AUTOENCODER_PATH
        )

        return self.model

    def reconstruction_error(self, X):

        if not AUTOENCODER_PATH.exists():
            raise FileNotFoundError(
                "Autoencoder model has not been trained yet."
            )

        model = joblib.load(AUTOENCODER_PATH)

        reconstructed = model.predict(X)

        error = np.mean(
            np.square(X - reconstructed),
            axis=1
        )

        return error

    def detect(self, X, threshold=None):

        errors = self.reconstruction_error(X)

        if threshold is None:
            threshold = np.percentile(errors, 95)

        return errors > threshold
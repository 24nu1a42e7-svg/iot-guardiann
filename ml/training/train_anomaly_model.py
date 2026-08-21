from pathlib import Path
import sys

import pandas as pd

CURRENT_DIR = Path(__file__).resolve().parent
ML_DIR = CURRENT_DIR.parent

if str(ML_DIR) not in sys.path:
    sys.path.append(str(ML_DIR))

from preprocessing.clean_data import load_dataset
from preprocessing.feature_engineering import (
    create_features,
    select_features
)
from preprocessing.scaler import fit_scaler
from models.isolation_forest import IoTAnomalyDetector


DATASET_PATH = (
    ML_DIR /
    "datasets" /
    "iot_network_traffic.csv"
)


def train():

    print("=" * 60)
    print("IoT GUARDIAN - ANOMALY MODEL TRAINING")
    print("=" * 60)

    if not DATASET_PATH.exists():

        print(
            f"\nDataset not found:\n{DATASET_PATH}"
        )

        print(
            "\nCreate the dataset file first."
        )

        return

    df = load_dataset(
        str(DATASET_PATH)
    )

    df = create_features(df)

    X = select_features(df)

    print(
        f"\nRecords: {len(X)}"
    )

    print(
        f"Features: {list(X.columns)}"
    )

    scaler, X_scaled = fit_scaler(X)

    detector = IoTAnomalyDetector()

    detector.train(X_scaled)

    print(
        "\nAnomaly model trained successfully."
    )

    print(
        "Saved: ml/saved_models/anomaly_model.pkl"
    )

    print(
        "Saved: ml/saved_models/scaler.pkl"
    )


if __name__ == "__main__":
    train()
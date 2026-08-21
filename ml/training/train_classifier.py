from pathlib import Path
import sys

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

CURRENT_DIR = Path(__file__).resolve().parent
ML_DIR = CURRENT_DIR.parent

if str(ML_DIR) not in sys.path:
    sys.path.append(str(ML_DIR))

from preprocessing.clean_data import load_dataset
from preprocessing.feature_engineering import (
    create_features,
    select_features
)
from preprocessing.scaler import load_scaler
from models.device_classifier import IoTDeviceClassifier


DATASET_PATH = (
    ML_DIR /
    "datasets" /
    "iot_network_traffic.csv"
)


def train():

    if not DATASET_PATH.exists():

        print(
            f"Dataset not found: {DATASET_PATH}"
        )

        return

    df = load_dataset(
        str(DATASET_PATH)
    )

    if "device_type" not in df.columns:

        print(
            "Dataset must contain a "
            "'device_type' column."
        )

        return

    df = create_features(df)

    X = select_features(df)

    y = df["device_type"]

    scaler = load_scaler()

    X_scaled = scaler.transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    classifier = IoTDeviceClassifier()

    classifier.train(
        X_train,
        y_train
    )

    predictions = classifier.predict(
        X_test
    )

    accuracy = accuracy_score(
        y_test,
        predictions
    )

    print(
        f"\nDevice classifier accuracy: "
        f"{accuracy * 100:.2f}%"
    )

    print(
        "Saved: ml/saved_models/classifier.pkl"
    )


if __name__ == "__main__":
    train()
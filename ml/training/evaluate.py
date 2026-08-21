from pathlib import Path
import sys

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)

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
from models.isolation_forest import IoTAnomalyDetector


DATASET_PATH = (
    ML_DIR /
    "datasets" /
    "iot_network_traffic.csv"
)


def evaluate():

    if not DATASET_PATH.exists():

        print("Dataset not found.")

        return

    df = load_dataset(
        str(DATASET_PATH)
    )

    df = create_features(df)

    X = select_features(df)

    scaler = load_scaler()

    X_scaled = scaler.transform(X)

    detector = IoTAnomalyDetector()

    predictions = detector.predict(
        X_scaled
    )

    print("\nMODEL EVALUATION")
    print("=" * 40)

    print(
        f"Anomalies detected: "
        f"{predictions.sum()}"
    )

    print(
        f"Normal events: "
        f"{len(predictions) - predictions.sum()}"
    )

    # If the dataset contains a binary attack label,
    # calculate supervised metrics as well.
    if "label" in df.columns:

        y_true = (
            df["label"]
            .astype(str)
            .str.lower()
            .isin([
                "1",
                "attack",
                "anomaly",
                "malicious"
            ])
            .astype(int)
        )

        print(
            "\nAccuracy:",
            accuracy_score(
                y_true,
                predictions
            )
        )

        print(
            "Precision:",
            precision_score(
                y_true,
                predictions,
                zero_division=0
            )
        )

        print(
            "Recall:",
            recall_score(
                y_true,
                predictions,
                zero_division=0
            )
        )

        print(
            "F1 Score:",
            f1_score(
                y_true,
                predictions,
                zero_division=0
            )
        )

        print(
            "\nConfusion Matrix:"
        )

        print(
            confusion_matrix(
                y_true,
                predictions
            )
        )


if __name__ == "__main__":
    evaluate()
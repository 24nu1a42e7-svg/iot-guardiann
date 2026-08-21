"""
IoT Guardian
ML Inference - Anomaly Prediction

Loads the trained anomaly model and scaler,
performs a prediction, and returns a risk assessment.
"""

from pathlib import Path

import joblib
import pandas as pd


# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "ml" / "saved_models" / "anomaly_model.pkl"
SCALER_PATH = BASE_DIR / "ml" / "saved_models" / "scaler.pkl"


# =========================================================
# FEATURES
# =========================================================

FEATURES = [
    "flow_duration",
    "packet_count",
    "bytes_sent",
    "bytes_received",
    "connection_count",
    "destination_count",
]


# =========================================================
# LOAD TRAINED MODEL
# =========================================================

try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
except FileNotFoundError as error:
    print("ERROR: Trained ML model files were not found.")
    print(f"Expected model: {MODEL_PATH}")
    print(f"Expected scaler: {SCALER_PATH}")
    raise error


# =========================================================
# ANOMALY PREDICTION
# =========================================================

def predict_anomaly(
    flow_duration,
    packet_count,
    bytes_sent,
    bytes_received,
    connection_count,
    destination_count,
):
    """
    Predict whether a network event is anomalous.
    """

    # Create a DataFrame using the exact feature names
    # used during model training.
    data = pd.DataFrame(
        [
            {
                "flow_duration": flow_duration,
                "packet_count": packet_count,
                "bytes_sent": bytes_sent,
                "bytes_received": bytes_received,
                "connection_count": connection_count,
                "destination_count": destination_count,
            }
        ]
    )

    # Make sure the feature order is correct.
    data = data[FEATURES]

    # Scale the input.
    scaled_data = scaler.transform(data)

    # Isolation Forest prediction:
    #  1  = Normal
    # -1  = Anomaly
    prediction = model.predict(scaled_data)[0]

    anomaly_detected = prediction == -1

    # Model decision score.
    decision_score = model.decision_function(scaled_data)[0]

    # Convert model score to a 0-100 anomaly score.
    anomaly_score = max(
        0,
        min(
            100,
            (0.5 - decision_score) * 100
        )
    )

    # Convert anomaly score into a risk score.
    risk_score = max(
        0,
        min(
            100,
            anomaly_score / 2
        )
    )

    # Determine risk level.
    if risk_score >= 75:
        risk_level = "Critical"

    elif risk_score >= 50:
        risk_level = "High"

    elif risk_score >= 25:
        risk_level = "Medium"

    else:
        risk_level = "Low"

    return {
        "anomaly_detected": bool(anomaly_detected),
        "anomaly_score": round(float(anomaly_score), 2),
        "risk_score": round(float(risk_score), 2),
        "risk_level": risk_level,
    }


# =========================================================
# TEST PREDICTION
# =========================================================

if __name__ == "__main__":

    print("=" * 60)
    print("IoT GUARDIAN - ML ANOMALY PREDICTION")
    print("=" * 60)

    result = predict_anomaly(
        flow_duration=120,
        packet_count=85,
        bytes_sent=45000,
        bytes_received=38000,
        connection_count=8,
        destination_count=5,
    )

    print()
    print("Prediction Result:")
    print(result)
    print()
    print("=" * 60)
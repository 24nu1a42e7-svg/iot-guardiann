def explain_anomaly(
    features,
    anomaly_detected,
    risk_score
):
    """
    Generate a simple human-readable explanation
    for the IoT Guardian dashboard.
    """

    reasons = []

    if len(features) >= 1 and features[0] > 60:
        reasons.append(
            "Unusual flow duration detected"
        )

    if len(features) >= 2 and features[1] > 1000:
        reasons.append(
            "Unusual packet volume"
        )

    if len(features) >= 3 and features[2] > 50000:
        reasons.append(
            "High outbound traffic"
        )

    if len(features) >= 4 and features[3] > 50000:
        reasons.append(
            "High inbound traffic"
        )

    if len(features) >= 5 and features[4] > 100:
        reasons.append(
            "Abnormal connection frequency"
        )

    if len(features) >= 6 and features[5] > 20:
        reasons.append(
            "Unexpected destination activity"
        )

    if not reasons:
        reasons.append(
            "Network behavior is within the learned normal range."
        )

    return {
        "anomaly_detected": anomaly_detected,
        "risk_score": risk_score,
        "reasons": reasons
    }
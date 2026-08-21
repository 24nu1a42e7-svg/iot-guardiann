def calculate_risk_score(
    anomaly_score,
    traffic_score=0,
    connection_score=0,
    device_score=0
):
    """
    Calculate final IoT device security risk score.

    Values should be between 0 and 100.
    """

    score = (
        anomaly_score * 0.50
        + traffic_score * 0.20
        + connection_score * 0.15
        + device_score * 0.15
    )

    score = max(0, min(100, score))

    if score >= 80:
        level = "Critical"
    elif score >= 60:
        level = "High"
    elif score >= 30:
        level = "Medium"
    else:
        level = "Low"

    return {
        "risk_score": round(score, 2),
        "risk_level": level
    }
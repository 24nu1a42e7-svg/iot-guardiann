import pandas as pd


DEFAULT_FEATURES = [
    "flow_duration",
    "packet_count",
    "bytes_sent",
    "bytes_received",
    "connection_count",
    "destination_count",
]


def create_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Create ML features from IoT network traffic.
    """

    result = df.copy()

    # Create useful derived features if the required columns exist
    if "bytes_sent" in result.columns and "bytes_received" in result.columns:
        result["total_bytes"] = (
            result["bytes_sent"] + result["bytes_received"]
        )

    if "packet_count" in result.columns and "flow_duration" in result.columns:
        result["packets_per_second"] = (
            result["packet_count"] /
            result["flow_duration"].replace(0, 1)
        )

    if "bytes_sent" in result.columns and "packet_count" in result.columns:
        result["bytes_per_packet"] = (
            result["bytes_sent"] /
            result["packet_count"].replace(0, 1)
        )

    return result


def select_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Select available network features.
    """

    available = [
        feature for feature in DEFAULT_FEATURES
        if feature in df.columns
    ]

    if not available:
        raise ValueError(
            "No expected IoT network features were found in the dataset."
        )

    return df[available].copy()
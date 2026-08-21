import pandas as pd


def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clean IoT network traffic data before ML processing.
    """

    df = df.copy()

    # Remove completely empty columns
    df = df.dropna(axis=1, how="all")

    # Replace infinite values
    df = df.replace([float("inf"), float("-inf")], pd.NA)

    # Remove duplicate records
    df = df.drop_duplicates()

    # Convert numeric columns where possible
    for column in df.columns:
        if df[column].dtype == "object":
            try:
                df[column] = pd.to_numeric(df[column])
            except (ValueError, TypeError):
                pass

    # Fill missing numeric values
    numeric_columns = df.select_dtypes(include=["number"]).columns

    for column in numeric_columns:
        df[column] = df[column].fillna(df[column].median())

    return df


def load_dataset(file_path: str) -> pd.DataFrame:
    """
    Load CSV IoT traffic dataset.
    """

    df = pd.read_csv(file_path)

    return clean_dataset(df)
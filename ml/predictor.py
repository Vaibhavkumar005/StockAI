import yfinance as yf
import pandas as pd
import numpy as np

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error


def get_stock_data(ticker, period="2y"):

    ticker = ticker.upper().strip()

    data = yf.download(
        ticker,
        period=period,
        interval="1d",
        auto_adjust=True,
        progress=False
    )

    if data.empty:
        raise ValueError(
            f"No stock data found for ticker: {ticker}"
        )

    # Handle yfinance multi-level columns
    if isinstance(data.columns, pd.MultiIndex):
        data.columns = data.columns.get_level_values(0)

    data = data.reset_index()

    required_columns = [
        "Open",
        "High",
        "Low",
        "Close",
        "Volume"
    ]

    for column in required_columns:

        if column not in data.columns:
            raise ValueError(
                f"Missing column: {column}"
            )

    data = data.dropna()

    return data


def prepare_features(data):

    df = data.copy()

    # Previous closing prices
    df["Close_Lag_1"] = df["Close"].shift(1)
    df["Close_Lag_2"] = df["Close"].shift(2)
    df["Close_Lag_3"] = df["Close"].shift(3)

    # Moving averages
    df["MA_5"] = df["Close"].rolling(5).mean()
    df["MA_10"] = df["Close"].rolling(10).mean()
    df["MA_20"] = df["Close"].rolling(20).mean()

    # Daily return
    df["Daily_Return"] = (
        df["Close"].pct_change()
    )

    # Target = next day's closing price
    df["Target"] = df["Close"].shift(-1)

    df = df.dropna()

    return df


def train_and_predict(ticker):

    data = get_stock_data(ticker)

    df = prepare_features(data)

    features = [
        "Open",
        "High",
        "Low",
        "Close",
        "Volume",
        "Close_Lag_1",
        "Close_Lag_2",
        "Close_Lag_3",
        "MA_5",
        "MA_10",
        "MA_20",
        "Daily_Return"
    ]

    X = df[features]
    y = df["Target"]

    # Time-series split
    split_index = int(len(df) * 0.8)

    X_train = X.iloc[:split_index]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:split_index]
    y_test = y.iloc[split_index:]

    model = RandomForestRegressor(
        n_estimators=200,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    mae = mean_absolute_error(
        y_test,
        predictions
    )

    rmse = np.sqrt(
        mean_squared_error(
            y_test,
            predictions
        )
    )

    # Latest data for tomorrow's prediction
    latest_features = X.iloc[[-1]]

    predicted_price = model.predict(
        latest_features
    )[0]

    current_price = float(
        data["Close"].iloc[-1]
    )

    change_percent = (
        (predicted_price - current_price)
        / current_price
    ) * 100

    if change_percent > 1:
        trend = "Bullish"

    elif change_percent < -1:
        trend = "Bearish"

    else:
        trend = "Neutral"

    # Simple accuracy-style metric
    accuracy = max(
        0,
        100 - (
            mae / current_price * 100
        )
    )

    return {
        "ticker": ticker.upper(),
        "current_price": round(
            current_price,
            2
        ),
        "predicted_price": round(
            float(predicted_price),
            2
        ),
        "change_percent": round(
            float(change_percent),
            2
        ),
        "trend": trend,
        "mae": round(
            float(mae),
            2
        ),
        "rmse": round(
            float(rmse),
            2
        ),
        "accuracy": round(
            float(accuracy),
            2
        ),
        "history": data.tail(90)
    }
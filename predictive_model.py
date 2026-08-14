# Predictive Analytics & Revenue Forecasting
# Trains Linear Regression and Random Forest models on 2 years of daily data

import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

np.random.seed(42)

# 1. Generate 2 years of historical daily records
dates = pd.date_range(start="2022-01-01", periods=730, freq="D")
df = pd.DataFrame({"Date": dates})

# Time-based features
df["DayOfWeek"] = df["Date"].dt.dayofweek
df["Month"] = df["Date"].dt.month
df["DayOfYear"] = df["Date"].dt.dayofyear
df["IsWeekend"] = df["DayOfWeek"].isin([5, 6]).astype(int)

# Daily marketing budget with occasional campaigns
base_spend = np.random.normal(500, 100, size=len(df)).clip(200, 1000)
campaign_bursts = np.random.choice(len(df), size=20, replace=False)
base_spend[campaign_bursts] += np.random.normal(1500, 300, size=20)
df["MarketingSpend"] = base_spend

# Seasonality curve + upward business growth trend
seasonality = 1000 * np.sin(2 * np.pi * df["DayOfYear"] / 365)
trend = np.linspace(2000, 4500, len(df))

# Combine factors to get revenue
df["Revenue"] = (
    trend 
    + seasonality 
    + (df["MarketingSpend"] * np.random.uniform(2.5, 3.5, size=len(df))) 
    + (df["IsWeekend"] * 800) 
    + np.random.normal(0, 400, size=len(df))
)
df["Revenue"] = df["Revenue"].clip(lower=0)

print(f"Generated {len(df)} daily historical records.")

# 2. Chronological Train / Test Split (80% train, 20% test)
features = ["DayOfWeek", "Month", "DayOfYear", "IsWeekend", "MarketingSpend"]
X = df[features]
y = df["Revenue"]

split_idx = int(len(df) * 0.8)
X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]
dates_test = df["Date"].iloc[split_idx:]

# 3. Train Models
lr = LinearRegression()
lr.fit(X_train, y_train)
lr_preds = lr.predict(X_test)

rf = RandomForestRegressor(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
rf_preds = rf.predict(X_test)

# 4. Model Evaluation
def eval_model(name, y_actual, y_hat):
    mae = mean_absolute_error(y_actual, y_hat)
    rmse = np.sqrt(mean_squared_error(y_actual, y_hat))
    r2 = r2_score(y_actual, y_hat)
    print(f"\n--- {name} ---")
    print(f"MAE:  ${mae:.2f}")
    print(f"RMSE: ${rmse:.2f}")
    print(f"R2:   {r2:.4f}")
    return {"mae": mae, "rmse": rmse, "r2": r2}

metrics = {
    "LinearRegression": eval_model("Linear Regression", y_test, lr_preds),
    "RandomForest": eval_model("Random Forest", y_test, rf_preds)
}

test_results = pd.DataFrame({
    "Date": dates_test.dt.strftime('%Y-%m-%d'),
    "ActualRevenue": y_test.round(2),
    "LR_Prediction": np.round(lr_preds, 2),
    "RF_Prediction": np.round(rf_preds, 2)
})

# 5. 30-Day Forward Forecast
future_dates = pd.date_range(start=df["Date"].iloc[-1] + pd.Timedelta(days=1), periods=30, freq="D")
future_df = pd.DataFrame({"Date": future_dates})
future_df["DayOfWeek"] = future_df["Date"].dt.dayofweek
future_df["Month"] = future_df["Date"].dt.month
future_df["DayOfYear"] = future_df["Date"].dt.dayofyear
future_df["IsWeekend"] = future_df["DayOfWeek"].isin([5, 6]).astype(int)
future_df["MarketingSpend"] = df["MarketingSpend"].mean()

future_X = future_df[features]
future_rf_preds = rf.predict(future_X)

forecast_results = pd.DataFrame({
    "Date": future_dates.dt.strftime('%Y-%m-%d'),
    "ForecastRevenue": np.round(future_rf_preds, 2)
})

# 6. Save JSON bundle for dashboard use
output_dir = os.path.dirname(os.path.abspath(__file__))
export_data = {
    "metrics": metrics,
    "feature_importance": dict(zip(features, rf.feature_importances_)),
    "historical_sample": df.tail(100).assign(Date=df["Date"].dt.strftime('%Y-%m-%d')).to_dict(orient="records"),
    "test_predictions": test_results.to_dict(orient="records"),
    "future_forecast": forecast_results.to_dict(orient="records")
}

output_path = os.path.join(output_dir, "predictive_results.json")
with open(output_path, "w") as f:
    json.dump(export_data, f, indent=2)

print(f"\nSaved forecast results to {output_path}")

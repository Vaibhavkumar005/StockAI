from flask import Flask, render_template, request, jsonify
from ml.predictor import train_and_predict

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        ticker = data.get("ticker", "AAPL").upper().strip()

        if not ticker:
            return jsonify({
                "success": False,
                "error": "Please enter a stock ticker."
            }), 400

        result = train_and_predict(ticker)

        # Convert pandas objects to JSON-safe data
        history = result.get("history")

        if history is not None:
            try:
                history_data = history.to_dict(orient="records")
            except Exception:
                history_data = []
        else:
            history_data = []

        response = {
            "success": True,
            "ticker": result.get("ticker"),
            "current_price": result.get("current_price"),
            "predicted_price": result.get("predicted_price"),
            "change_percent": result.get("change_percent"),
            "trend": result.get("trend"),
            "mae": result.get("mae"),
            "rmse": result.get("rmse"),
            "accuracy": result.get("accuracy"),
            "history": history_data
        }

        return jsonify(response)

    except Exception as e:
        print("Prediction error:", str(e))

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
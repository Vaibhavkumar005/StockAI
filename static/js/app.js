// ============================================
// StockAI - Frontend JavaScript
// ============================================

let priceChart = null;


// ============================================
// GET ELEMENTS
// ============================================

const form = document.getElementById("predictionForm");
const tickerInput = document.getElementById("ticker");
const predictBtn = document.getElementById("predictBtn");

const loading = document.getElementById("loading");

const currentPrice = document.getElementById("currentPrice");
const predictedPrice = document.getElementById("predictedPrice");
const changePercent = document.getElementById("changePercent");
const accuracy = document.getElementById("accuracy");

const stockTicker = document.getElementById("stockTicker");
const trendText = document.getElementById("trendText");

const detailCurrent = document.getElementById("detailCurrent");
const detailPredicted = document.getElementById("detailPredicted");
const detailChange = document.getElementById("detailChange");
const detailAccuracy = document.getElementById("detailAccuracy");

const mae = document.getElementById("mae");
const rmse = document.getElementById("rmse");
const modelAccuracy = document.getElementById("modelAccuracy");

const signalBox = document.getElementById("signalBox");
const signalText = document.getElementById("signalText");


// ============================================
// FORM SUBMISSION
// ============================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const ticker = tickerInput.value.trim().toUpperCase();

    if (!ticker) {
        alert("Please enter a stock ticker.");
        return;
    }

    await predictStock(ticker);
});


// ============================================
// PREDICT STOCK
// ============================================

async function predictStock(ticker) {

    // Show loading
    loading.classList.remove("hidden");

    predictBtn.disabled = true;

    predictBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Analyzing...
    `;


    try {

        /*
         * IMPORTANT:
         *
         * This endpoint should match the Flask route
         * in your app.py.
         *
         * We first try /predict.
         */

        const response = await fetch("/predict", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                ticker: ticker
            })

        });


        if (!response.ok) {

            throw new Error(
                "Server returned error " + response.status
            );

        }


        const data = await response.json();


        console.log("Prediction response:", data);


        // Display result
        displayPrediction(data);

    }

    catch (error) {

        console.error("Prediction error:", error);

        alert(
            "Unable to generate prediction.\n\n" +
            "Please check that Flask is running and the /predict route exists."
        );

    }

    finally {

        loading.classList.add("hidden");

        predictBtn.disabled = false;

        predictBtn.innerHTML = `
            <i class="fa-solid fa-wand-magic-sparkles"></i>
            Predict Stock
        `;
    }
}


// ============================================
// DISPLAY PREDICTION
// ============================================

function displayPrediction(data) {

    /*
     * Expected backend response:
     *
     * {
     *   ticker: "AAPL",
     *   current_price: 310.03,
     *   predicted_price: 280.49,
     *   change_percent: -9.53,
     *   trend: "Bearish",
     *   mae: 20.54,
     *   rmse: 25.76,
     *   accuracy: 93.38,
     *   history: [...]
     * }
     */


    const ticker = data.ticker || "UNKNOWN";

    const current = Number(data.current_price);
    const predicted = Number(data.predicted_price);
    const change = Number(data.change_percent);
    const modelAcc = Number(data.accuracy);

    const modelMae = Number(data.mae);
    const modelRmse = Number(data.rmse);

    const trend = data.trend || getTrend(change);


    // ========================================
    // BASIC VALUES
    // ========================================

    stockTicker.textContent = ticker;

    currentPrice.textContent =
        formatPrice(current);

    predictedPrice.textContent =
        formatPrice(predicted);

    changePercent.textContent =
        formatPercent(change);

    accuracy.textContent =
        formatNumber(modelAcc) + "%";


    // ========================================
    // TREND
    // ========================================

    trendText.textContent =
        trend + " market outlook";


    // ========================================
    // DETAILS
    // ========================================

    detailCurrent.textContent =
        formatPrice(current);

    detailPredicted.textContent =
        formatPrice(predicted);

    detailChange.textContent =
        formatPercent(change);

    detailAccuracy.textContent =
        formatNumber(modelAcc) + "%";


    // ========================================
    // MODEL METRICS
    // ========================================

    mae.textContent =
        formatNumber(modelMae);

    rmse.textContent =
        formatNumber(modelRmse);

    modelAccuracy.textContent =
        formatNumber(modelAcc) + "%";


    // ========================================
    // SIGNAL
    // ========================================

    updateSignal(trend, change);


    // ========================================
    // CHART
    // ========================================

    updateChart(data);


    // ========================================
    // COLOR CHANGE
    // ========================================

    if (change >= 0) {

        changePercent.style.color =
            "#22c55e";

    } else {

        changePercent.style.color =
            "#ef4444";

    }
}


// ============================================
// UPDATE SIGNAL
// ============================================

function updateSignal(trend, change) {

    signalBox.classList.remove(
        "neutral",
        "bullish",
        "bearish"
    );


    const normalizedTrend =
        String(trend).toLowerCase();


    if (
        normalizedTrend.includes("bull") ||
        change > 0
    ) {

        signalBox.classList.add("bullish");

        signalText.textContent =
            "Bullish";

        signalBox.querySelector(".signal-icon").innerHTML =
            `<i class="fa-solid fa-arrow-trend-up"></i>`;

    }

    else if (
        normalizedTrend.includes("bear") ||
        change < 0
    ) {

        signalBox.classList.add("bearish");

        signalText.textContent =
            "Bearish";

        signalBox.querySelector(".signal-icon").innerHTML =
            `<i class="fa-solid fa-arrow-trend-down"></i>`;

    }

    else {

        signalBox.classList.add("neutral");

        signalText.textContent =
            "Neutral";

        signalBox.querySelector(".signal-icon").innerHTML =
            `<i class="fa-solid fa-minus"></i>`;
    }
}


// ============================================
// CHART
// ============================================

function updateChart(data) {

    const canvas =
        document.getElementById("priceChart");

    if (!canvas) {
        return;
    }


    let labels = [];
    let prices = [];


    /*
     * Your Python model currently returns
     * history as a pandas DataFrame.
     *
     * Depending on how app.py serializes it,
     * the history can arrive in different formats.
     */


    if (Array.isArray(data.history)) {

        data.history.forEach(row => {

            if (row.Date !== undefined) {

                labels.push(
                    formatDate(row.Date)
                );

            }

            else if (row.date !== undefined) {

                labels.push(
                    formatDate(row.date)
                );

            }

            if (row.Close !== undefined) {

                prices.push(
                    Number(row.Close)
                );

            }

            else if (row.close !== undefined) {

                prices.push(
                    Number(row.close)
                );
            }

        });

    }


    /*
     * If historical data wasn't returned,
     * create a simple chart using current
     * and predicted values.
     */

    if (prices.length === 0) {

        labels = [
            "Current",
            "Prediction"
        ];

        prices = [
            Number(data.current_price),
            Number(data.predicted_price)
        ];
    }


    // Destroy old chart

    if (priceChart) {

        priceChart.destroy();

    }


    // Create gradient

    const ctx =
        canvas.getContext("2d");

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            300
        );

    gradient.addColorStop(
        0,
        "rgba(79, 140, 255, 0.30)"
    );

    gradient.addColorStop(
        1,
        "rgba(79, 140, 255, 0)"
    );


    // Create chart

    priceChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [

                {
                    label: data.ticker
                        ? data.ticker + " Price"
                        : "Stock Price",

                    data: prices,

                    borderColor:
                        "#4f8cff",

                    backgroundColor:
                        gradient,

                    borderWidth: 2,

                    fill: true,

                    tension: 0.35,

                    pointRadius: 0,

                    pointHoverRadius: 5,

                    pointHoverBackgroundColor:
                        "#4f8cff",

                    pointHoverBorderColor:
                        "#ffffff"
                }

            ]
        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {

                intersect: false,

                mode: "index"
            },


            plugins: {

                legend: {

                    display: false
                },

                tooltip: {

                    backgroundColor:
                        "#111827",

                    titleColor:
                        "#ffffff",

                    bodyColor:
                        "#a8b3c5",

                    borderColor:
                        "#263348",

                    borderWidth: 1,

                    padding: 12,

                    displayColors: false,

                    callbacks: {

                        label: function(context) {

                            return "$" +
                                Number(
                                    context.raw
                                ).toFixed(2);
                        }
                    }
                }
            },


            scales: {

                x: {

                    grid: {

                        display: false
                    },

                    ticks: {

                        color: "#66758b",

                        maxTicksLimit: 8,

                        font: {

                            size: 9
                        }
                    },

                    border: {

                        display: false
                    }
                },


                y: {

                    grid: {

                        color:
                            "rgba(255,255,255,0.04)"
                    },

                    ticks: {

                        color: "#66758b",

                        font: {

                            size: 9
                        },

                        callback: function(value) {

                            return "$" + value;
                        }
                    },

                    border: {

                        display: false
                    }
                }
            }
        }

    });

}


// ============================================
// FORMAT PRICE
// ============================================

function formatPrice(value) {

    if (
        value === undefined ||
        value === null ||
        Number.isNaN(value)
    ) {

        return "$--";
    }


    return "$" +
        Number(value).toLocaleString(
            "en-US",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );
}


// ============================================
// FORMAT PERCENT
// ============================================

function formatPercent(value) {

    if (
        value === undefined ||
        value === null ||
        Number.isNaN(value)
    ) {

        return "--%";
    }


    const number =
        Number(value);

    return (
        number >= 0 ? "+" : ""
    ) +
        number.toFixed(2) +
        "%";
}


// ============================================
// FORMAT NUMBER
// ============================================

function formatNumber(value) {

    if (
        value === undefined ||
        value === null ||
        Number.isNaN(value)
    ) {

        return "--";
    }


    return Number(value).toFixed(2);
}


// ============================================
// FORMAT DATE
// ============================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "";
    }


    const date =
        new Date(dateValue);


    if (Number.isNaN(date.getTime())) {

        return String(dateValue);
    }


    return date.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric"
        }
    );
}


// ============================================
// GET TREND
// ============================================

function getTrend(change) {

    if (change > 1) {

        return "Bullish";

    }

    if (change < -1) {

        return "Bearish";

    }

    return "Neutral";
}


// ============================================
// INITIAL STATE
// ============================================

console.log(
    "StockAI frontend loaded successfully."
);
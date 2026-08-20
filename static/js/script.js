const tickerInput = document.getElementById("ticker");
const analyzeBtn = document.getElementById("analyzeBtn");

const currentPrice = document.getElementById("currentPrice");
const predictedPrice = document.getElementById("predictedPrice");
const trend = document.getElementById("trend");
const accuracy = document.getElementById("accuracy");
const priceChange = document.getElementById("priceChange");
const insightText = document.getElementById("insightText");


function analyzeStock(ticker) {

    tickerInput.value = ticker;

    currentPrice.textContent = "Loading...";
    predictedPrice.textContent = "Loading...";
    trend.textContent = "Analyzing...";
    accuracy.textContent = "...";

    insightText.textContent =
        "Stock analysis is being prepared...";

    analyzeBtn.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';

    setTimeout(() => {

        currentPrice.textContent = "$--";
        predictedPrice.textContent = "$--";
        trend.textContent = "--";
        accuracy.textContent = "--";

        priceChange.textContent = "--";

        insightText.textContent =
            `AI analysis for ${ticker} will appear here once the machine learning model is connected.`;

        analyzeBtn.innerHTML =
            '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze Stock';

    }, 1200);
}


analyzeBtn.addEventListener("click", () => {

    const ticker = tickerInput.value
        .trim()
        .toUpperCase();

    if (!ticker) {

        tickerInput.focus();

        return;
    }

    analyzeStock(ticker);
});


document.querySelectorAll(".ticker-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            analyzeStock(
                button.dataset.ticker
            );

        });

    });


tickerInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        analyzeBtn.click();

    }

});
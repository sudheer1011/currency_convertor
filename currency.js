// DOM Elements
const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const resultInput = document.getElementById('result');
const convertBtn = document.getElementById('convertBtn');
const swapBtn = document.getElementById('swapBtn');
const rateInfo = document.getElementById('rateInfo');
const rateText = document.getElementById('rateText');
const errorMessage = document.getElementById('errorMessage');
const timestamp = document.getElementById('timestamp');

// API Configuration
const API_URL = 'https://api.exchangerate-api.com/v4/latest/';

// Event Listeners
convertBtn.addEventListener('click', convert);
amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') convert();
});
fromCurrency.addEventListener('change', convert);
toCurrency.addEventListener('change', convert);
swapBtn.addEventListener('click', swapCurrencies);

// Initialize
convert();

// Main conversion function
async function convert() {
    const amount = parseFloat(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    // Validation
    if (isNaN(amount) || amount < 0) {
        showError('Please enter a valid amount');
        resultInput.value = '';
        return;
    }

    if (from === to) {
        resultInput.value = amount.toFixed(2);
        rateText.textContent = 'Same currency selected';
        hideError();
        return;
    }

    // Show loading state
    convertBtn.disabled = true;
    convertBtn.textContent = 'Converting...';
    errorMessage.classList.remove('show');

    try {
        // Fetch exchange rate
        const response = await fetch(`${API_URL}${from}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch exchange rates');
        }

        const data = await response.json();
        const exchangeRate = data.rates[to];

        if (!exchangeRate) {
            throw new Error('Exchange rate not found');
        }

        // Calculate result
        const result = amount * exchangeRate;
        resultInput.value = result.toFixed(2);

        // Update rate info
        rateText.textContent = `1 ${from} = ${exchangeRate.toFixed(4)} ${to}`;

        // Update timestamp
        const date = new Date(data.date);
        timestamp.textContent = `Last updated: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;

        hideError();

    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Unable to fetch exchange rates. Please try again.');
        resultInput.value = '';
    } finally {
        convertBtn.disabled = false;
        convertBtn.textContent = 'Convert';
    }
}

// Swap currencies
function swapCurrencies() {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    convert();
}

// Error handling
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function hideError() {
    errorMessage.classList.remove('show');
}

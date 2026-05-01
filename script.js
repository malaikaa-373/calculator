// global array : to store history that will disappear after refresh
let historyList = [];

let inputScreen = document.getElementById('input');
let historyScreen = document.getElementById('result');

// Function to handle button clicks and input values
function press(val) {
    let screen = inputScreen.value;
    let lastChar = screen.slice(-1);
    let operators = ["+", "-", "*", "/", "%"];

    // If screen displays "0" and the user presses a number or a dot, replace the "0"
    if (screen === "0" && !operators.includes(val) && val !== ".") {
        inputScreen.value = val;
        return;
    }

    // Display scientific symbols (√, ^, π) directly on the screen   
    if (val === "√" || val === "^" || val === "π") {
        if (screen === "0") {
            inputScreen.value = val;
        } else {
            inputScreen.value += val;
        }
        return;
    }

    // Decimal validation
    if (val === ".") {
        let parts = screen.split(/[+\-*/%]/);
        let lastNumber = parts[parts.length - 1];
        if (lastNumber.includes(".")) {
            return;
        }
    }

    // Operations check
    if (operators.includes(val)) {
        if (operators.includes(lastChar)) {
            inputScreen.value = screen.slice(0, -1) + val;
        } else {
            inputScreen.value += val;
        }
    } else {
        inputScreen.value += val;
    }
}

function solve() {
    try {
        let expression = inputScreen.value;

        // Control zero
        expression = expression.replace(/\b0+(\d+)/g, '$1');

        let historyExpression = expression;

        // Expression Conversion
        let calcExpression = expression
            .replace(/%/g, '/100')
            .replace(/\^/g, '**')
            .replace(/π/g, 'Math.PI');

        // Square root replacement: transform '√' into 'Math.sqrt('
        calcExpression = calcExpression.replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
        calcExpression = calcExpression.replace(/√/g, 'Math.sqrt(');

        // Open aur Close brackets
        let openBrackets = (calcExpression.match(/\(/g) || []).length;
        let closeBrackets = (calcExpression.match(/\)/g) || []).length;

        if (openBrackets > closeBrackets) {
            calcExpression += ')'.repeat(openBrackets - closeBrackets);
        }
        // new Function() at the place of eval()
        let result = new Function('return ' + calcExpression)();

        // Check for Division by Zero
        if (!isFinite(result)) {
            inputScreen.value = "Math Error";
            return;
        }

        // History expression readable
        let readableExpression = historyExpression
            .replace(/Math.sqrt/g, '√')
            .replace(/\*\*/g, '^')
            .replace(/Math.PI/g, 'π');

        let currentCalculation = readableExpression + "=" + Number(result.toFixed(5));

        // History max length
        historyList.push(currentCalculation);
        if (historyList.length > 5) {
            historyList.shift();
        }

        historyScreen.value = historyList.join(' | ');

        // exponential form and large no
        if (result > 999999999999999) {
            inputScreen.value = result.toExponential(15);
        } else {
            inputScreen.value = Number(result.toFixed(5));
        }
    } catch (error) {
        inputScreen.value = "Syntax Error";
    }
}

// ClearScreen function 
function ClearScreen() {
    inputScreen.value = "0";
}

// Backspace function 
function backspace() {
    inputScreen.value = (inputScreen.value.length > 1)
        ? inputScreen.value.slice(0, -1)
        : "0";
}

// Scientific Panel Toggle Function
function toggleScientific() {
    let panel = document.getElementById('scientific');
    panel.classList.toggle('show');
}
// Keyboard Support
document.addEventListener('keydown', function (event) {
    const key = event.key;
    const operators = ["+", "-", "*", "/", "%"];
    if (!isNaN(key) || operators.includes(key) || key === ".") {
        press(key);
    }
    if (key === "Enter") {
        event.preventDefault();
        solve();
    }
    if (key === "Escape") {
        ClearScreen();
    }
    if (key === "Backspace") {
        backspace();
    }
});
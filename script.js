document.addEventListener('DOMContentLoaded', () => {
    const resultInput = document.getElementById('result');
    const buttons = document.querySelectorAll('.btn');
    
    // State variables
    let currentInput = '0';
    let previousInput = null;
    let operator = null;
    let justCalculated = false;

    /* ------------------------
       LOCAL STORAGE FUNCTIONS
    -------------------------*/
    const saveState = () => {
        const state = {
            currentInput,
            previousInput,
            operator,
            justCalculated
        };
        localStorage.setItem('calculatorState', JSON.stringify(state));
    };

    const loadState = () => {
        const saved = localStorage.getItem('calculatorState');
        if (saved) {
            const state = JSON.parse(saved);
            currentInput = state.currentInput || '0';
            previousInput = state.previousInput;
            operator = state.operator;
            justCalculated = state.justCalculated;
        }
    };

    /* ------------------------
       OTHER FUNCTIONS
    -------------------------*/

    const updateDisplay = () => {
        resultInput.value = currentInput.length > 15 && currentInput.includes('.') ?
                            parseFloat(currentInput).toPrecision(10) :
                            currentInput;

        saveState(); // Save the state every time display updates
    };

    const handleNumber = (value) => {
        if (justCalculated || currentInput === '0') {
            currentInput = value === '.' ? '0.' : value;
            justCalculated = false;
        } else if (value === '.') {
            if (!currentInput.includes('.')) {
                currentInput += '.';
            }
        } else {
            currentInput += value;
        }
        updateDisplay();
    };

    const calculate = () => {
        if (previousInput === null || operator === null) return;

        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);

        if (isNaN(prev) || isNaN(current)) {
            currentInput = 'Error';
            updateDisplay();
            return;
        }

        let result;

        switch (operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    currentInput = 'Error';
                    previousInput = null;
                    operator = null;
                    justCalculated = true;
                    updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            case '%':
                result = prev * (current / 100);
                break;
            default:
                return;
        }

        currentInput = parseFloat(result.toFixed(10)).toString();
        previousInput = null;
        operator = null;
        justCalculated = true;
    };

    const handleOperator = (nextOperator) => {
        if (previousInput !== null && operator !== null && !justCalculated) {
            calculate();
            previousInput = currentInput;
            operator = nextOperator;
            justCalculated = true;
        } else if (currentInput !== 'Error') {
            previousInput = currentInput;
            operator = nextOperator;
            justCalculated = true;
        }
        updateDisplay();
    };

    const handleFunction = (value) => {
        if (value === 'C') {
            currentInput = '0';
            previousInput = null;
            operator = null;
            justCalculated = false;
        } else if (value === 'DEL') {
            if (currentInput === 'Error') {
                currentInput = '0';
            } else if (currentInput.length > 1) {
                currentInput = currentInput.slice(0, -1);
            } else {
                currentInput = '0';
            }
        }
        updateDisplay();
    };

    /* ------------------------
       EVENT LISTENERS
    -------------------------*/

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.getAttribute('data-value');
            
            if (button.classList.contains('number') || value === '.') {
                handleNumber(value);
            } else if (button.classList.contains('function')) {
                handleFunction(value);
            } else if (button.classList.contains('operator')) {
                handleOperator(value);
            } else if (value === '=') {
                calculate();
                updateDisplay();
            }
        });
    });

    /* Load saved state when page loads */
    loadState();
    updateDisplay();
});

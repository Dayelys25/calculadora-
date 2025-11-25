// Seleccionar la calculadora y las dos nuevas pantallas
const calculator = document.querySelector('.calculator');
const keys = calculator.querySelector('.calculator-keys');
const historyDisplay = document.querySelector('.calculator-history'); // Pantalla de historial
const mainDisplay = document.querySelector('.calculator-display'); // Pantalla principal

// Variables de estado
let firstValue = null; // Primer operando
let operator = null; // Operador pendiente
let waitingForSecondValue = false; // Indica si estamos esperando el segundo número
let currentExpression = ''; // Cadena de la expresión completa (ej: "8 + 7")
let savedSecondValue = null; // Almacena el segundo valor para operaciones repetidas


// --- FUNCIONES DE ACTUALIZACIÓN DE PANTALLA ---

function updateHistory(content) {
    historyDisplay.textContent = content;
}

function updateMainDisplay(content) {
    // Limitar la longitud del número mostrado para evitar desbordamiento
    if (String(content).length > 15) {
        content = parseFloat(content).toPrecision(10);
    }
    mainDisplay.textContent = content;
}

// --- LÓGICA CENTRAL ---

// Función para manejar la entrada de números
function inputDigit(digit) {
    const currentValue = mainDisplay.textContent;

    if (waitingForSecondValue) {
        // Estamos ingresando el segundo número, así que reemplazamos el display
        updateMainDisplay(digit);
        waitingForSecondValue = false;
    } else {
        // Si es el primer valor o seguimos añadiendo al actual
        if (currentValue === '0' && digit !== '.') {
             updateMainDisplay(digit);
        } else {
             updateMainDisplay(currentValue + digit);
        }
    }
}

// Función para manejar el punto decimal
function inputDecimal() {
    if (waitingForSecondValue) {
        updateMainDisplay('0.');
        waitingForSecondValue = false;
        return;
    }

    if (!mainDisplay.textContent.includes('.')) {
        updateMainDisplay(mainDisplay.textContent + '.');
    }
}

// Función para manejar los operadores (+, -, *, /)
function handleOperator(nextOperator) {
    const inputValue = parseFloat(mainDisplay.textContent);

    // 1. Si no hay un primer valor, este es el inicio de la operación.
    if (firstValue === null) {
        firstValue = inputValue;
    } 
    
    // 2. Si ya hay un operador pendiente y estamos esperando el segundo valor,
    //    simplemente cambiamos el operador (ej: 8 + * se convierte en 8 *).
    else if (operator && waitingForSecondValue) {
        operator = nextOperator;
        currentExpression = `${firstValue} ${operator} `;
        updateHistory(currentExpression);
        return;
    }
    
    // 3. ¡La clave! Si hay un operador, pero el usuario presiona otro operador
    //    (ej: 8 + 7 +), calculamos el resultado parcial antes de continuar.
    else if (operator) {
        const result = calculate(firstValue, inputValue, operator);
        firstValue = result; // El resultado es el nuevo 'firstValue'
        updateMainDisplay(String(result));
    }

    // Actualizar el estado para el siguiente paso
    operator = nextOperator;
    waitingForSecondValue = true;
    savedSecondValue = null; // Limpiamos el segundo valor guardado

    // Actualizar la expresión de historial (solo el primer número y el operador)
    currentExpression = `${firstValue} ${operator} `;
    updateHistory(currentExpression);
}

// La función central de cálculo
function calculate(n1, n2, op) {
    // Manejo de error de división por cero
    if (op === '/' && n2 === 0) return 'Error'; 
    
    if (op === '+') return n1 + n2;
    if (op === '-') return n1 - n2;
    if (op === '*') return n1 * n2;
    if (op === '/') return n1 / n2;
    
    return n2;
}

// Función para mostrar el resultado final
function handleEquals() {
    let inputValue;

    // Si no hay operador, no hacemos nada.
    if (!operator) return; 

    // 1. Determinar el segundo valor (inputValue)
    if (waitingForSecondValue) {
        // Caso de repetición: Si el usuario presiona "=" inmediatamente después de un operador
        // Usamos el segundo valor de la operación anterior (ej: 8 + 7 = 15. Si presiona =, hace 15 + 7)
        if (savedSecondValue !== null) {
            inputValue = savedSecondValue;
        } else {
            // Si no hay segundo valor guardado, el segundo valor es el primer valor (ej: 5 + = hace 5 + 5)
            inputValue = firstValue;
        }
        updateMainDisplay(String(inputValue)); // Mostrar el valor usado en el display principal
    } else {
        // Caso normal: El usuario tecleó el segundo número
        inputValue = parseFloat(mainDisplay.textContent);
        savedSecondValue = inputValue; // Guardamos el valor para repetición
    }
    
    // 2. Crear la expresión final y calcular
    const finalExpression = `${firstValue} ${operator} ${inputValue}`;
    let result = calculate(firstValue, inputValue, operator);
    
    // 3. Manejar error
    if (result === 'Error') {
        updateHistory(finalExpression + ' =');
        updateMainDisplay('Error');
        clearState();
        return;
    }

    // 4. Actualizar las pantallas con el resultado
    updateHistory(finalExpression + ' =');
    updateMainDisplay(String(result));
    
    // 5. Preparar para la siguiente operación
    firstValue = result;
    waitingForSecondValue = true;
    operator = null; // El operador se borra después del "="
}


// Función de reseteo total
function clear() {
    firstValue = null;
    operator = null;
    waitingForSecondValue = false;
    currentExpression = '';
    savedSecondValue = null;
    updateMainDisplay('0');
    updateHistory('');
}

// Función de reseteo de estado (usada después de errores)
function clearState() {
    firstValue = null;
    operator = null;
    waitingForSecondValue = false;
    currentExpression = '';
    savedSecondValue = null;
}

// Manejador de eventos principal
keys.addEventListener('click', (event) => {
    const { target } = event;
    const { value } = target;

    if (!target.matches('button')) return;

    switch (value) {
        case '+':
        case '-':
        case '*':
        case '/':
            handleOperator(value);
            break;
        case '.':
            inputDecimal();
            break;
        case 'all-clear':
            clear();
            break;
        case '=':
            handleEquals();
            break;
        default:
            if (Number.isFinite(parseFloat(value))) {
                inputDigit(value);
            }
    }
});

// Inicializar la pantalla principal al cargar
clear();
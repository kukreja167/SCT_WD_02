
    const display = document.getElementById('display');
    const historyPanel = document.getElementById('historyPanel');
    const historyList = document.getElementById('historyList');
    const calculator = document.getElementById('calculator');
    const buttonsContainer = document.getElementById('buttons');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn'); // Get the new button

    let isDark = false;
    let isScientific = false;
    let current = '';
    let history = [];

    // Theme Toggle
    document.getElementById('themeToggle').onclick = () => {
        document.body.classList.toggle('dark');
        isDark = !isDark;
        document.getElementById('themeToggle').textContent = isDark ? '🌙' : '🌙';
    };

    // Mode Toggle (Basic/Scientific)
    document.getElementById('modeToggle').onclick = () => {
        calculator.classList.toggle('scientific');
        buttonsContainer.classList.toggle('scientific-grid');
        isScientific = !isScientific;
        renderButtons();
    };

    // History Panel Toggle
    document.getElementById('historyToggle').onclick = () => {
        historyPanel.classList.toggle('show');
    };

    // Clear History Button
    clearHistoryBtn.onclick = () => {
        history = [];
        updateHistory();
    };

    function renderButtons() {
    buttonsContainer.innerHTML = '';
    const basicBtns = ['C', '⌫', '±', '%', '/', 
                       '7', '8', '9', '*', 
                       '4', '5', '6', '-', 
                       '1', '2', '3', '+', 
                       '0', '.', '='];
    const sciBtns = ['sin', 'cos', 'tan', 'log', 'ln', '√', 
                     'x²', 'x³', 'xʸ', 'π', 'e', '!', '(', ')'];
    const btns = isScientific ? [...basicBtns, ...sciBtns] : basicBtns;

    btns.forEach(b => {
        const btn = document.createElement('button');
        btn.textContent = b;
        if (b === '=') btn.id = 'equals';
        btn.onclick = () => press(b);
        buttonsContainer.appendChild(btn);
    });
}

function press(key) {
    if (key === 'C') {
        current = '';
    } else if (key === '⌫') {
        current = current.slice(0, -1);
    } else if (key === '=') {
        try {
            // Auto-close parentheses
            let openCount = (current.match(/\(/g) || []).length;
            let closeCount = (current.match(/\)/g) || []).length;
            while (closeCount < openCount) {
                current += ')';
                closeCount++;
            }

            let expression = current
                .replace(/π/g, Math.PI)
                .replace(/e/g, Math.E)
                .replace(/√\(/g, 'Math.sqrt(')
                .replace(/sin\(([^)]+)\)/g, (_, val) => `Math.sin((${val} * Math.PI / 180))`)
                .replace(/cos\(([^)]+)\)/g, (_, val) => `Math.cos((${val} * Math.PI / 180))`)
                .replace(/tan\(([^)]+)\)/g, (_, val) => `Math.tan((${val} * Math.PI / 180))`)
                .replace(/log\(/g, 'Math.log10(')
                .replace(/ln\(/g, 'Math.log(')
                .replace(/x²/g, '**2')
                .replace(/x³/g, '**3')
                .replace(/xʸ/g, '**')
                .replace(/(\d+)!/g, 'factorial($1)');

            const result = Number(eval(expression).toFixed(10)); // rounding fix
            history.push(`${current} = ${result}`);
            updateHistory();
            current = result.toString();
        } catch {
            current = 'Error';
        }
    } else if (key === '±') {
        if (current.startsWith('-')) {
            current = current.slice(1);
        } else if (current !== '' && current !== '0') {
            current = '-' + current;
        }
    } else if (key === '%') {
        try {
            current = (parseFloat(current) / 100).toString();
        } catch {
            current = 'Error';
        }
    } else if (key === 'x²') {
        current = `(${current})**2`;
        press('=');
    } else if (key === 'x³') {
        current = `(${current})**3`;
        press('=');
    } else if (key === 'xʸ') {
        current += '**';
    } else if (['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(key)) {
        current += key + '(';
    } else {
        current += key;
    }

    display.textContent = current || '0';
}

    function updateHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No calculations done';
        li.style.fontStyle = 'italic';
        historyList.appendChild(li);
        return;
    }
    history.slice().reverse().forEach(h => { // Display most recent at top
        const li = document.createElement('li');
        li.textContent = h;
        historyList.appendChild(li);
    });
}


    // Factorial function for scientific calculations
    function factorial(n) {
        if (n < 0) return NaN; // Factorial is not defined for negative numbers
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    // Keyboard input handling
    document.addEventListener('keydown', (event) => {
        const key = event.key;

        // Prevent default browser behavior for certain keys (e.g., spacebar, F5)
        if (event.code === 'Space') {
            event.preventDefault();
        }

        if (key >= '0' && key <= '9') {
            press(key);
        } else if (['+', '-', '*', '/'].includes(key)) {
            press(key);
        } else if (key === '.') {
            press('.');
        } else if (key === 'Enter') {
            event.preventDefault(); // Prevent new line in some contexts
            press('=');
        } else if (key === 'Backspace') {
            current = current.slice(0, -1);
            display.textContent = current || '0';
        } else if (key === 'Escape') { // 'C' key for clear
            press('C');
        } else if (key === '(' || key === ')') {
            press(key);
        }
        // Add more keyboard mappings for scientific functions if desired, e.g.,
        // else if (key.toLowerCase() === 's') press('sin');
        // else if (key.toLowerCase() === 'l') press('log');
    });

    renderButtons();
    createBubbles(); // Call bubble creation on load

    function createBubbles() {
        for (let i = 0; i < 15; i++) {
            const bubble = document.createElement('div');
            bubble.classList.add('bubble');
            bubble.style.width = bubble.style.height = `${Math.random() * 20 + 10}px`;
            bubble.style.left = `${Math.random() * 100}vw`;
            bubble.style.animationDuration = `${Math.random() * 10 + 5}s`;
            bubble.style.animationDelay = `-${Math.random() * 5}s`;
            document.body.appendChild(bubble);
        }
    }

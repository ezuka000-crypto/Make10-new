/**
 * Make 10 Application Logic
 */

const App = (() => {
    // State
    const state = {
        numbers: [],
        operators: [], // Array of strings: '+', '-', '×', '÷'
        parens: [],    // Array of booleans
        target: 10,
        mistakes: 0,
        solution: null // Store the solution for the current problem
    };

    const OPERATOR_ORDER = ['+', '-', '×', '÷'];

    // DOM Elements
    const els = {
        gameArea: document.getElementById('game-area'),
        targetValue: document.getElementById('target-value'),
        btnUpdate: document.getElementById('btn-update'),
        btnAnswer: document.getElementById('btn-answer'),
        feedback: document.getElementById('feedback-message'),
        dialogOverlay: document.getElementById('dialog-overlay'),
        btnShowAnswer: document.getElementById('btn-show-answer'),
        btnRetry: document.getElementById('btn-retry'),
        successOverlay: document.getElementById('success-overlay'),
        btnNext: document.getElementById('btn-next'),
        confettiContainer: document.querySelector('.confetti-container')
    };

    // Initialization
    function init() {
        els.btnUpdate.addEventListener('click', newGame);
        els.btnAnswer.addEventListener('click', checkAnswer);
        els.btnShowAnswer.addEventListener('click', showAnswer);
        els.btnRetry.addEventListener('click', closeDialog);
        els.btnNext.addEventListener('click', () => {
            closeSuccess();
            newGame();
        });

        newGame();
    }

    function newGame() {
        // Generate problem
        const problem = Make10Logic.generateProblem(4, state.target);
        state.numbers = problem.numbers;
        state.solution = problem.solution;

        // Reset state
        state.operators = new Array(state.numbers.length - 1).fill('+');
        state.parens = new Array(state.numbers.length).fill(false);
        state.mistakes = 0;

        // Reset UI
        els.feedback.textContent = '';
        els.feedback.className = '';
        closeDialog();
        closeSuccess();

        render();
    }

    function render() {
        els.gameArea.innerHTML = '';

        let inGroup = false;

        state.numbers.forEach((num, index) => {
            // Number Group
            const group = document.createElement('div');
            group.className = 'number-group';

            // Calculate Parens
            const isParen = state.parens[index];
            let showOpen = false;
            let showClose = false;

            if (isParen && !inGroup) {
                showOpen = true;
                inGroup = true;
            }

            if (inGroup) {
                if (index === state.numbers.length - 1 || !state.parens[index + 1]) {
                    showClose = true;
                    inGroup = false;
                }
            }

            // Open Paren
            const openSpan = document.createElement('span');
            openSpan.className = 'paren-char';
            openSpan.textContent = showOpen ? '(' : '';
            openSpan.style.visibility = showOpen ? 'visible' : 'hidden'; // Keep layout stable? Or just empty text.
            // Let's use empty text for now, but maybe we want it to take up space?
            // User wants to see it.

            // Number
            const numDisplay = document.createElement('div');
            numDisplay.className = 'number-display';
            numDisplay.textContent = num;

            // Close Paren
            const closeSpan = document.createElement('span');
            closeSpan.className = 'paren-char';
            closeSpan.textContent = showClose ? ')' : '';
            // closeSpan.style.visibility = showClose ? 'visible' : 'hidden';

            // Paren Toggle Button (Keep it for interaction)
            const parenBtn = document.createElement('button');
            parenBtn.className = `paren-btn ${state.parens[index] ? 'active' : ''}`;
            parenBtn.textContent = '括弧'; // Changed text to be clearer? Or keep ( )
            parenBtn.textContent = '( )';
            parenBtn.onclick = () => toggleParen(index);

            // Assemble
            // We want ( 7 )
            // Layout: Row
            const visualRow = document.createElement('div');
            visualRow.className = 'visual-row';
            visualRow.style.display = 'flex';
            visualRow.style.alignItems = 'center';
            visualRow.style.justifyContent = 'center';
            visualRow.style.gap = '2px';

            visualRow.appendChild(openSpan);
            visualRow.appendChild(numDisplay);
            visualRow.appendChild(closeSpan);

            group.appendChild(visualRow);
            group.appendChild(parenBtn);

            els.gameArea.appendChild(group);

            // Operator (between numbers)
            if (index < state.numbers.length - 1) {
                const opBtn = document.createElement('button');
                opBtn.className = 'operator-btn';
                opBtn.textContent = state.operators[index];
                opBtn.onclick = () => cycleOperator(index);
                els.gameArea.appendChild(opBtn);
            }
        });
    }

    function toggleParen(index) {
        state.parens[index] = !state.parens[index];
        render();
    }

    function cycleOperator(index) {
        const currentOp = state.operators[index];
        const nextIndex = (OPERATOR_ORDER.indexOf(currentOp) + 1) % OPERATOR_ORDER.length;
        state.operators[index] = OPERATOR_ORDER[nextIndex];
        render();
    }

    function checkAnswer() {
        const result = Make10Logic.evaluate(state.numbers, state.operators, state.parens);

        if (result !== null && Math.abs(result - state.target) < 0.000001) {
            // Correct
            showSuccess();
        } else {
            // Incorrect
            handleMistake();
        }
    }

    function handleMistake() {
        state.mistakes++;
        els.gameArea.classList.add('shake'); // Add shake animation class if we had one
        setTimeout(() => els.gameArea.classList.remove('shake'), 500);

        if (state.mistakes >= 3) {
            els.feedback.textContent = "おしい！あきらめないで！";
            openDialog();
        } else {
            els.feedback.textContent = "おしい！もう一度考えてみて";
        }
    }

    function openDialog() {
        els.dialogOverlay.classList.remove('hidden');
    }

    function closeDialog() {
        els.dialogOverlay.classList.add('hidden');
    }

    function showAnswer() {
        closeDialog();
        if (state.solution) {
            // Format solution for display
            // The solution object has { operators, parens }
            // We can just apply them to the state and render!
            // But wait, the prompt says "Display an example of the correct formula".
            // Applying it to the board is the easiest way to show it.
            state.operators = state.solution.operators;
            state.parens = state.solution.parens;
            render();
            els.feedback.textContent = "これが正解の一例です！";
        }
    }

    function showSuccess() {
        els.successOverlay.classList.remove('hidden');
        startConfetti();
    }

    function closeSuccess() {
        els.successOverlay.classList.add('hidden');
        stopConfetti();
    }

    // Simple Confetti Implementation
    let confettiInterval;
    function startConfetti() {
        const colors = ['#FF9F1C', '#2EC4B6', '#E71D36', '#FDFFFC'];
        els.confettiContainer.innerHTML = '';

        confettiInterval = setInterval(() => {
            const el = document.createElement('div');
            el.style.position = 'absolute';
            el.style.width = '10px';
            el.style.height = '10px';
            el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            el.style.left = Math.random() * 100 + '%';
            el.style.top = '-10px';
            el.style.transform = `rotate(${Math.random() * 360}deg)`;
            el.style.transition = 'top 2s linear, transform 2s linear';

            els.confettiContainer.appendChild(el);

            // Animate
            setTimeout(() => {
                el.style.top = '110%';
                el.style.transform = `rotate(${Math.random() * 360 + 360}deg)`;
            }, 10);

            // Cleanup
            setTimeout(() => el.remove(), 2000);
        }, 50);
    }

    function stopConfetti() {
        clearInterval(confettiInterval);
        els.confettiContainer.innerHTML = '';
    }

    return { init };
})();

// Start the app
window.addEventListener('DOMContentLoaded', App.init);

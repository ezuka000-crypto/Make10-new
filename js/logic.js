/**
 * Make 10 Logic Module
 * Handles game logic, calculation, and problem generation.
 * Designed to be flexible for N numbers and variable targets.
 */

class Fraction {
    constructor(numerator, denominator = 1) {
        if (denominator === 0) {
            throw new Error("Division by zero");
        }
        this.n = numerator;
        this.d = denominator;
        this.simplify();
    }

    simplify() {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const common = gcd(Math.abs(this.n), Math.abs(this.d));
        this.n = this.n / common;
        this.d = this.d / common;
        if (this.d < 0) {
            this.n = -this.n;
            this.d = -this.d;
        }
    }

    add(other) {
        return new Fraction(this.n * other.d + other.n * this.d, this.d * other.d);
    }

    sub(other) {
        return new Fraction(this.n * other.d - other.n * this.d, this.d * other.d);
    }

    mul(other) {
        return new Fraction(this.n * other.n, this.d * other.d);
    }

    div(other) {
        if (other.n === 0) throw new Error("Division by zero");
        return new Fraction(this.n * other.d, this.d * other.n);
    }

    toNumber() {
        return this.n / this.d;
    }

    toString() {
        return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`;
    }
}

const OPS = {
    '+': (a, b) => a.add(b),
    '-': (a, b) => a.sub(b),
    '*': (a, b) => a.mul(b),
    '/': (a, b) => a.div(b), // Can throw
    '×': (a, b) => a.mul(b),
    '÷': (a, b) => a.div(b)
};

const PRECEDENCE = {
    '+': 1, '-': 1,
    '*': 2, '/': 2,
    '×': 2, '÷': 2
};

/**
 * Evaluates the expression based on numbers, operators, and parenthesis states.
 * Uses "Merge Adjacent Parentheses" logic compatible with the UI.
 * 
 * @param {number[]} numbers - Array of numbers
 * @param {string[]} operators - Array of operators (length = numbers.length - 1)
 * @param {boolean[]} parens - Array of boolean flags for each number
 * @returns {number|null} - Result or null if error (div by zero)
 */
function evaluate(numbers, operators, parens) {
    try {
        let tokens = [];
        let inGroup = false;

        for (let i = 0; i < numbers.length; i++) {
            const isParen = parens[i];

            // Start of a group
            if (isParen && !inGroup) {
                tokens.push('(');
                inGroup = true;
            }

            tokens.push(new Fraction(numbers[i]));

            // End of a group
            if (inGroup) {
                if (i === numbers.length - 1 || !parens[i + 1]) {
                    tokens.push(')');
                    inGroup = false;
                }
            }

            if (i < operators.length) {
                tokens.push(operators[i]);
            }
        }

        return evaluateTokens(tokens);

    } catch (e) {
        return null;
    }
}

function evaluateTokens(tokens) {
    // Shunting-yard algorithm to convert to RPN
    const outputQueue = [];
    const operatorStack = [];

    for (let token of tokens) {
        if (token instanceof Fraction) {
            outputQueue.push(token);
        } else if (token === '(') {
            operatorStack.push(token);
        } else if (token === ')') {
            while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
                outputQueue.push(operatorStack.pop());
            }
            operatorStack.pop(); // Pop '('
        } else {
            // Operator
            while (
                operatorStack.length > 0 &&
                operatorStack[operatorStack.length - 1] !== '(' &&
                PRECEDENCE[operatorStack[operatorStack.length - 1]] >= PRECEDENCE[token]
            ) {
                outputQueue.push(operatorStack.pop());
            }
            operatorStack.push(token);
        }
    }

    while (operatorStack.length > 0) {
        outputQueue.push(operatorStack.pop());
    }

    // Evaluate RPN
    const evalStack = [];
    for (let token of outputQueue) {
        if (token instanceof Fraction) {
            evalStack.push(token);
        } else {
            if (evalStack.length < 2) throw new Error("Invalid expression");
            const b = evalStack.pop();
            const a = evalStack.pop();
            evalStack.push(OPS[token](a, b));
        }
    }

    if (evalStack.length !== 1) throw new Error("Invalid expression");
    return evalStack[0].toNumber();
}

/**
 * Solves the Make 10 problem by checking permutations and operator combinations.
 * Returns the solution configuration compatible with the UI.
 * 
 * @param {number[]} numbers 
 * @param {number} target 
 * @returns {object|null} { numbers, operators, parens } or null
 */
function solve(numbers, target) {
    // 1. Permutations of numbers
    const perms = getPermutations(numbers);
    const opOptions = ['+', '-', '×', '÷'];

    // 2. Operator combinations (4^3 = 64)
    const opCombs = [];
    const numOps = numbers.length - 1;
    const totalOpCombs = Math.pow(opOptions.length, numOps);

    for (let i = 0; i < totalOpCombs; i++) {
        let temp = i;
        const ops = [];
        for (let j = 0; j < numOps; j++) {
            ops.push(opOptions[temp % 4]);
            temp = Math.floor(temp / 4);
        }
        opCombs.push(ops);
    }

    // 3. Parenthesis combinations (2^4 = 16)
    // We only check UI-compatible paren patterns.
    const totalParenCombs = Math.pow(2, numbers.length);
    const parenCombs = [];
    for (let i = 0; i < totalParenCombs; i++) {
        let temp = i;
        const p = [];
        for (let j = 0; j < numbers.length; j++) {
            p.push((temp % 2) === 1);
            temp = Math.floor(temp / 2);
        }
        parenCombs.push(p);
    }

    // Brute force search
    for (let perm of perms) {
        for (let ops of opCombs) {
            for (let parens of parenCombs) {
                const res = evaluate(perm, ops, parens);
                if (res !== null && Math.abs(res - target) < 0.000001) {
                    return {
                        numbers: perm,
                        operators: ops,
                        parens: parens
                    };
                }
            }
        }
    }

    return null;
}

function getPermutations(arr) {
    if (arr.length <= 1) return [arr];
    const result = [];
    for (let i = 0; i < arr.length; i++) {
        const current = arr[i];
        const remaining = arr.slice(0, i).concat(arr.slice(i + 1));
        const remainingPerms = getPermutations(remaining);
        for (let p of remainingPerms) {
            result.push([current, ...p]);
        }
    }
    return result;
}

/**
 * Generates a solvable problem.
 * @param {number} count - Number of digits
 * @param {number} target - Target value
 * @returns {object} { numbers, solution }
 */
function generateProblem(count = 4, target = 10) {
    let numbers;
    let solution;
    let attempts = 0;

    do {
        numbers = [];
        for (let i = 0; i < count; i++) {
            numbers.push(Math.floor(Math.random() * 10));
        }

        solution = solve(numbers, target);
        attempts++;

        if (attempts > 1000) {
            // Fallback
            return {
                numbers: [1, 2, 3, 4],
                solution: solve([1, 2, 3, 4], 10)
            };
        }

    } while (!solution);

    // IMPORTANT: Return the numbers in the order that makes the solution valid!
    // The solver returns { numbers: [ordered], ... }
    return {
        numbers: solution.numbers,
        solution: solution
    };
}

// Export for Node.js testing and Browser usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { evaluate, solve, generateProblem, Fraction };
} else {
    window.Make10Logic = { evaluate, solve, generateProblem, Fraction };
}

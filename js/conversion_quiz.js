let currentQuestion = {};

function gcd(a, b) {
    return b ? gcd(b, a % b) : a;
}

function generateQuestion() {
    document.getElementById('quiz-area').style.display = 'block';
    document.getElementById('main-feedback').innerHTML = '';
    document.getElementById('breakdown-container').style.display = 'none';
    
    const isType1 = Math.random() < 0.5;
    
    if (isType1) {
        let f = Math.floor(Math.random() * 41); 
        let i = Math.floor(Math.random() * 12); 
        let s = Math.floor(Math.random() * 16); 
        
        let gcdVal = gcd(s, 16);
        let num = s === 0 ? 0 : s / gcdVal;
        let den = s === 0 ? 1 : 16 / gcdVal;
        
        let decVal = f + (i + s/16)/12;
        
        currentQuestion = {
            type: 1, f: f, i: i, s: s, num: num, den: den, decVal: decVal
        };
        
        let fracStr = s > 0 ? `${num}/${den}` : '';
        let inchStr = i > 0 || s > 0 ? `${i} ${fracStr}"`.trim() : '0"';
        let promptStr = `${f}' - ${inchStr}`;
        
        document.getElementById('question-text').innerText = `What is ${promptStr} in decimal feet?`;
        document.getElementById('main-input-area').innerHTML = `
            <input type="number" id="ans-dec" step="0.000001" placeholder="Decimal ft" style="width: 150px;">
            <span>feet</span>
        `;
    } else {
        let rollover = true;
        let decVal, decValNum, f, remainder, i, s_raw, s, gcdVal, num, den;
        while (rollover) {
            decVal = (Math.random() * 40).toFixed(6);
            // ensures up to 6 decimal places, avoids exact whole numbers making remainder 0 most of the time
            if (parseFloat(decVal) === Math.floor(parseFloat(decVal))) {
                decVal = (Math.random() * 40).toFixed(6);
            }
            decValNum = parseFloat(decVal);
            f = Math.floor(decValNum);
            remainder = (decValNum - f) * 12;
            i = Math.floor(remainder);
            s_raw = (remainder - i) * 16;
            s = Math.round(s_raw);
            if (s !== 16 && i !== 12) {
                rollover = false;
            }
        }
        
        gcdVal = gcd(s, 16);
        num = s === 0 ? 0 : s / gcdVal;
        den = s === 0 ? 1 : 16 / gcdVal;
        
        currentQuestion = {
            type: 2, decValNum: decValNum, decValDesc: decVal,
            f: f, i: i, s: s, num: num, den: den,
            remainder: remainder, s_raw: s_raw
        };
        
        document.getElementById('question-text').innerText = `What is ${decVal} feet in feet, inches and 16ths? (Reduce fraction to lowest terms)`;
        document.getElementById('main-input-area').innerHTML = `
            <input type="number" id="ans-f" placeholder="Feet" min="0"> ft 
            <input type="number" id="ans-i" placeholder="Inches" min="0" max="11"> in 
            <input type="text" id="ans-frac" class="fraction-input" placeholder="e.g. 1/2">
        `;
    }
}

function checkMainAnswer() {
    let isCorrect = false;
    let correctText = "";
    let formulaNote = "";
    
    if (currentQuestion.type === 1) {
        let userDec = parseFloat(document.getElementById('ans-dec').value);
        if (!isNaN(userDec) && Math.abs(userDec - currentQuestion.decVal) < 0.005) {
            isCorrect = true;
        }
        correctText = `${currentQuestion.decVal.toFixed(6)} feet`;
        formulaNote = `Formula: Feet + (Inches + Fraction/16) / 12`;
    } else {
        let userF = parseInt(document.getElementById('ans-f').value) || 0;
        let userI = parseInt(document.getElementById('ans-i').value) || 0;
        
        let userFracStr = document.getElementById('ans-frac').value.trim();
        let userNum = 0;
        let userDen = 1;
        
        if (userFracStr !== "") {
            if (userFracStr.includes('/')) {
                let parts = userFracStr.split('/');
                userNum = parseInt(parts[0]) || 0;
                userDen = parseInt(parts[1]) || 1;
            } else {
                userNum = parseInt(userFracStr) || 0;
                userDen = 1;
            }
        }
        
        let userFrac = userDen !== 0 ? userNum / userDen : 0;
        let expectedFrac = currentQuestion.den !== 0 ? currentQuestion.num / currentQuestion.den : 0;
        
        // Check logic
        if (userF === currentQuestion.f && userI === currentQuestion.i && Math.abs(userFrac - expectedFrac) < 0.001) {
            if (userDen === currentQuestion.den || userNum === 0) {
                isCorrect = true;
            } else {
                isCorrect = false; // "Reduce fraction to lowest terms"
            }
        }
        let fracStr = currentQuestion.num > 0 ? ` ${currentQuestion.num}/${currentQuestion.den}` : '';
        correctText = `${currentQuestion.f} ft ${currentQuestion.i} in${fracStr}`;
        formulaNote = `Formula: Multiply decimal by 12 for inches, then the new decimal remainder by 16 for 16ths.`;
    }
    
    let feedbackEl = document.getElementById('main-feedback');
    if (isCorrect) {
        feedbackEl.innerHTML = `<span class="correct">Correct!</span>`;
        document.getElementById('breakdown-container').style.display = 'none';
    } else {
        feedbackEl.innerHTML = `
            <span class="incorrect">Incorrect! The correct answer is: ${correctText}.</span>
            <div class="note">${formulaNote}</div>
        `;
        generateBreakdown();
    }
}

function generateBreakdown() {
    let stepsDiv = document.getElementById('breakdown-steps');
    let html = '';
    document.getElementById('breakdown-container').style.display = 'block';
    
    if (currentQuestion.type === 1) {
        let fracDec = currentQuestion.den !== 0 ? currentQuestion.num / currentQuestion.den : 0;
        
        html += createStep(1, `Convert the fraction (${currentQuestion.num}/${currentQuestion.den === 1 && currentQuestion.num === 0 ? "16" : currentQuestion.den}) to a decimal. (Round to 4 decimal places)`, `step1`, fracDec.toFixed(4), 'number');
        
        let s2_correct = (currentQuestion.i + fracDec).toFixed(4);
        html += createStep(2, `Add the whole inches (${currentQuestion.i}) to the decimal fraction.`, `step2`, s2_correct, 'number');
        
        let s3_correct = ((currentQuestion.i + fracDec) / 12).toFixed(6);
        html += createStep(3, `Divide total inches by 12 to convert to decimal feet. (Round to 6 decimal places)`, `step3`, s3_correct, 'number');
        
        let s4_correct = (currentQuestion.f + (currentQuestion.i + fracDec) / 12).toFixed(6);
        html += createStep(4, `Add the whole feet (${currentQuestion.f}) to the decimal feet to get the final answer.`, `step4`, s4_correct, 'number');
        
    } else {
        let Y = currentQuestion.decValNum;
        
        html += createStep(1, `The whole number part represents the whole feet. Extract the whole feet from ${Y.toFixed(6)}.`, `step1`, currentQuestion.f, 'number');
        
        let decOnly = Y - currentQuestion.f;
        let s2_correct = (decOnly * 12).toFixed(6);
        html += createStep(2, `Multiply the decimal portion (${decOnly.toFixed(6)}) by 12 to find the total inches.`, `step2`, s2_correct, 'number');
        
        html += createStep(3, `The whole number part of the result represents the whole inches. Extract the whole inches.`, `step3`, currentQuestion.i, 'number');
        
        let decInches = currentQuestion.remainder - currentQuestion.i;
        let s4_correct = (decInches * 16).toFixed(4);
        html += createStep(4, `Multiply the remaining decimal of the inches (${Math.abs(decInches).toFixed(6)}) by 16 to find the 16ths.`, `step4`, s4_correct, 'number');
        
        let fStr = currentQuestion.num === 0 ? "0" : `${currentQuestion.num}/${currentQuestion.den}`;
        html += `
            <div class="step">
                <label>Step 5: Round the 16ths to the nearest whole number and reduce the fraction to lowest terms. Format as Num/Den (e.g. 1/2). If 0, just enter 0.</label>
                <input type="text" id="step5_input" placeholder="e.g. 1/2">
                <button onclick="checkStep('step5', '${fStr}', 'string')">Check Step</button>
                <span id="step5_feedback" class="step-feedback"></span>
            </div>
        `;
    }
    
    stepsDiv.innerHTML = html;
}

function createStep(stepNum, instructions, stepId, correctAns, type) {
    return `
        <div class="step">
            <label>Step ${stepNum}: ${instructions}</label>
            <input type="${type === 'number' ? 'number' : 'text'}" id="${stepId}_input" step="any">
            <button onclick="checkStep('${stepId}', '${correctAns}', '${type}')">Check Step</button>
            <span id="${stepId}_feedback" class="step-feedback"></span>
        </div>
    `;
}

function checkStep(stepId, correctAns, type) {
    let userAns = document.getElementById(stepId + '_input').value;
    let feedbackEl = document.getElementById(stepId + '_feedback');
    let isCorrect = false;
    
    if (type === 'number') {
        if (Math.abs(parseFloat(userAns) - parseFloat(correctAns)) < 0.05) {
            isCorrect = true;
        }
    } else if (type === 'string') {
        let normUser = userAns.replace(/\s+/g, '');
        let normCorrect = correctAns.replace(/\s+/g, '');
        if (normUser === normCorrect || (normCorrect === "0" && (normUser === "0/16" || normUser === ""))) {
            isCorrect = true;
        }
    }
    
    if (isCorrect) {
        feedbackEl.innerHTML = `<span class="correct">Correct!</span>`;
    } else {
        feedbackEl.innerHTML = `<span class="incorrect">Incorrect. The correct answer is: ${correctAns}</span>`;
    }
}

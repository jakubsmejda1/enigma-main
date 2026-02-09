const rotor1 = "EKMFLGDQVZNTOWYHXUSPAIBRCJ".split("");
const reflektor = "YRUHQSLDPXNGOKIETZJFMWBAVC".split("");

// --- existing cipher logic (kept mostly as-is) ---
function sifrovani(inputText, rotor, reflektor) {
    let sifra = "";
    const chars = (inputText || "").toUpperCase().split("");
    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === " ") { sifra += " "; continue; }
        if (ch < "A" || ch > "Z") { sifra += ch; continue; }

        const index = ch.charCodeAt(0) - 65;
        const znakTam = rotor[index];
        const znakRef = reflektor[znakTam.charCodeAt(0) - 65];
        const indexZpet = rotor.indexOf(znakRef);
        const znakZpet = String.fromCharCode(indexZpet + 65);
        sifra += znakZpet;
        rotor.push(rotor.shift());
    }
    return sifra;
}

function desifrovani(inputSifra, rotor, reflektor) {
    let text = "";
    const chars = (inputSifra || "").toUpperCase().split("");
    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === " ") { text += " "; continue; }
        if (ch < "A" || ch > "Z") { text += ch; continue; }

        const index = ch.charCodeAt(0) - 65;
        const znakTam = rotor[index];
        const indexRef = reflektor.indexOf(znakTam);
        const znakRef = String.fromCharCode(indexRef + 65);
        const indexZpet = rotor.indexOf(znakRef);
        const znakZpet = String.fromCharCode(indexZpet + 65);
        text += znakZpet;
        rotor.push(rotor.shift());
    }
    return text;
}

// --- UI wiring and visuals ---
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const plainEl = document.getElementById('text');
const cipherEl = document.getElementById('cipher');
const cipherInEl = document.getElementById('cipherInput');
const plainOutEl = document.getElementById('plainOutput');

// visual rotor state (for the rotor window)
let visualRotor = rotor1.slice();
let visualRotor2 = rotor1.slice();
let visualRotor3 = rotor1.slice();

function updateRotorWindows() {
    const w = document.getElementById('rotorWindow');
    const w2 = document.getElementById('rotorWindow2');
    const w3 = document.getElementById('rotorWindow3');
    if (w) w.textContent = visualRotor[0] || '';
    if (w2) w2.textContent = visualRotor2[0] || '';
    if (w3) w3.textContent = visualRotor3[0] || '';
}

function rotateVisualRotor(rotorArr, times, delay, callback) {
    let t = 0;
    function step() {
        rotorArr.push(rotorArr.shift());
        updateRotorWindows();
        t++;
        if (t < times) setTimeout(step, delay);
        else if (callback) setTimeout(callback, delay);
    }
    if (times > 0) setTimeout(step, delay);
    else if (callback) callback();
}

function getLampElement(letter) {
    const lamps = document.querySelectorAll('.lamp');
    for (const l of lamps) {
        if (l.textContent.trim().toUpperCase() === letter) return l;
    }
    return null;
}

function flashLamp(letter, duration = 220) {
    const lamp = getLampElement(letter);
    if (!lamp) return;
    lamp.classList.add('on');
    setTimeout(() => lamp.classList.remove('on'), duration);
}

function sequentialFlash(text, baseDelay = 120) {
    const chars = (text || '').toUpperCase().split('');
    let d = 0;
    for (const ch of chars) {
        if (ch >= 'A' && ch <= 'Z') {
            setTimeout(() => flashLamp(ch), d);
            d += baseDelay;
        } else {
            d += baseDelay;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateRotorWindows();
    // wire up buttons
    if (encryptBtn) encryptBtn.addEventListener('click', encrypt);
    if (decryptBtn) decryptBtn.addEventListener('click', decrypt);
});

function animateAfterProcessing(count, outText) {
    // Rotate rotor windows visually (simple single-rotor mimic)
    rotateVisualRotor(visualRotor, count, 60);
    // flash lampboard according to output letters
    sequentialFlash(outText, 100);
}

function encrypt() {
    const plain = plainEl.value;
    const out = sifrovani(plain, rotor1.slice(), reflektor);
    cipherEl.value = out;
    // count processed letters (A-Z)
    const letters = (plain || '').toUpperCase().split('').filter(c => c >= 'A' && c <= 'Z').length;
    animateAfterProcessing(letters, out);
}

function decrypt() {
    const cipherIn = cipherInEl.value;
    const out = desifrovani(cipherIn, rotor1.slice(), reflektor);
    plainOutEl.value = out;
    const letters = (cipherIn || '').toUpperCase().split('').filter(c => c >= 'A' && c <= 'Z').length;
    animateAfterProcessing(letters, out);
}
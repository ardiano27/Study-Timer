const mascotImg = document.getElementById('mascot-img');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const statusText = document.getElementById('status-text');

const studyInput = document.getElementById('study-time');
const breakInput = document.getElementById('break-time');

// Variabel State
let timerInterval;
let timeLeft;
let isStudyMode = true; // True = Belajar, False = Istirahat
let isRunning = false;

const IMG_IDLE = 'assets/photo/telentang3.png';
const IMG_STUDY = 'assets/photo/st1.png';
const IMG_BREAK = 'assets/photo/restcat.png';
const IMG_WAKEUP = 'assets/photo/screcth2.png';

// Fungsi Update Gambar Kucing
function setMascot(imagePath) {
    mascotImg.style.opacity = '0'; // Efek fade out dikit
    setTimeout(() => {
        mascotImg.src = imagePath;
        mascotImg.style.opacity = '1'; // Fade in
    }, 200);
}

// Fungsi Update Display Waktu (00:00)
function updateDisplay(timeInSeconds) {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    minutesDisplay.textContent = m < 10 ? '0' + m : m;
    secondsDisplay.textContent = s < 10 ? '0' + s : s;
}

// Fungsi Timer Utama
function startTimer() {
    if (isRunning) return; // Mencegah double klik
    
    isRunning = true;
    
    // Ambil nilai dari input jika timer baru dimulai
    if (timeLeft === undefined) {
        if (isStudyMode) {
            timeLeft = studyInput.value * 60;
            setMascot(IMG_STUDY);
            statusText.textContent = "Ssstt... Semangat belajarnya! 📚";
            document.body.style.backgroundColor = "#FDF6E3"; // Warna hangat
        } else {
            timeLeft = breakInput.value * 60;
            setMascot(IMG_BREAK);
            statusText.textContent = "Zzz... Waktunya isi energi 😴";
            document.body.style.backgroundColor = "#E3F2FD"; // Warna biru sejuk
        }
    }

    btnStart.textContent = "Pause";
    btnStart.onclick = pauseTimer;

    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay(timeLeft);

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerFinished();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    btnStart.textContent = "Lanjut";
    btnStart.onclick = startTimer;
    statusText.textContent = "Timer dipause...";
}

function timerFinished() {
    isRunning = false;
    timeLeft = undefined; // Reset time tracking
    btnStart.textContent = "Mulai";
    btnStart.onclick = startTimer;

    // Logika pergantian mode
    if (isStudyMode) {
        // Selesai Belajar -> Masuk Mode Istirahat
        isStudyMode = false;
        alert("Waktu belajar habis! Saatnya istirahat sebentar.");
        // Otomatis set display ke waktu istirahat
        updateDisplay(breakInput.value * 60);
        statusText.textContent = "Hore! Waktunya istirahat.";
        // Gambar berubah jadi tidur saat user klik start nanti, 
        // tapi kita bisa kasih preview 'santai' dulu atau langsung start istirahat?
        // Sesuai request: Saat istirahat -> restcat. 
        // Kita biarkan user klik 'Mulai Istirahat' secara manual agar ada kontrol.
        setMascot(IMG_BREAK); 
        
    } else {
        // Selesai Istirahat -> Masuk Mode Bangun (Stretch)
        isStudyMode = true;
        
        // Output gambar: Kucing bangun tidur/stretch
        setMascot(IMG_WAKEUP);
        statusText.textContent = "Hoaaahmm... Sudah segar? Ayo gas belajar lagi!";
        alert("Waktu istirahat habis! Ayo bangun!");
        
        // Set display kembali ke waktu belajar
        updateDisplay(studyInput.value * 60);
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    timeLeft = undefined;
    isStudyMode = true; // Reset ke mode awal
    
    // UI Reset
    updateDisplay(studyInput.value * 60);
    btnStart.textContent = "Mulai Belajar";
    btnStart.onclick = startTimer;
    
    // Gambar & Status Reset (Idle)
    setMascot(IMG_IDLE);
    statusText.textContent = "Siap untuk produktif hari ini?";
    document.body.style.backgroundColor = "#FDF6E3";
}

// Event Listeners
btnStart.onclick = startTimer;
btnReset.onclick = resetTimer;

// Inisialisasi awal
updateDisplay(studyInput.value * 60);
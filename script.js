// --- ELEMEN DOM ---
// Views
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const focusView = document.getElementById('focus-view');
const mainModalsContainer = document.getElementById('main-modals-container');

// Dashboard Elements
const menuCards = document.querySelectorAll('.menu-card');
const reminderBtns = document.querySelectorAll('.reminder-btn');

// Focus Mode Elements
const mascotImg = document.getElementById('mascot-img');
const statusText = document.getElementById('status-text');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const btnPauseResume = document.getElementById('btn-pause-resume');
const btnResetToDashboard = document.getElementById('btn-reset-to-dashboard');
const focusMusicInfo = document.getElementById('focus-music-info');
const focusTrackTitle = document.getElementById('focus-track-title');

// Modals & Inputs
const modals = document.querySelectorAll('.glass-modal');
const closeModalBtns = document.querySelectorAll('.btn-close-modal');
const btnStartFocus = document.getElementById('btn-start-focus');
const studyInput = document.getElementById('study-time');
const breakInput = document.getElementById('break-time');
const noteInput = document.getElementById('note-input');
const btnAddNote = document.getElementById('btn-add-note');
const notesContainer = document.getElementById('notes-container');

// Reminder Modal Elements
const modalReminderPopup = document.getElementById('modal-reminder-popup');
const reminderImage = document.getElementById('reminder-image');
const reminderTitle = document.getElementById('reminder-title');
const reminderMessage = document.getElementById('reminder-message');

// Music Player Elements
const audioPlayer = document.getElementById('audio-player');
const tracklistElement = document.querySelector('.tracklist');

// --- VARIABEL GLOBAL ---
let timerInterval;
let timeLeft;
let isStudyMode = true;
let isRunning = false;
let isPaused = false;
let currentTrackIndex = -1;
let isPlaying = false;

// --- FILE PATHS (Pastikan struktur foldermu sesuai) ---
const IMAGES = {
    idle: 'assets/photo/telentang3.png',
    study: 'assets/photo/st1.png',
    break: 'assets/photo/restcat.png',
    wakeup: 'assets/photo/screcth2.png',
    pin: 'assets/photo/paw.png'
};

// Data Pengingat Baru
const REMINDERS = {
    ibadah: { img: 'assets/photo/muslim.png', title: 'Waktunya Ibadah', msg: 'Rehat sejenak, tunaikan kewajiban dulu ya! 🙏' },
    makan: { img: 'assets/photo/sushi.png', title: 'Jangan Lupa Makan', msg: 'Perut kenyang, fokus pun tenang! 🍣' },
    game: { img: 'assets/photo/gaming.png', title: 'Refreshing Dulu', msg: 'Satu match boleh lah, tapi jangan kebablasan ya! 🎮' },
    chat: { img: 'assets/photo/communication.png', title: 'Kabar Ayang?', msg: 'Sapa dulu orang tersayang biar semangat! 💬' }
};

// Data Lagu (Playlist)
const TRACKS = [
    { title: "Nature Birds Ambience", src: "assets/audio/naturebirds.mp3", cover: "assets/covers/bird.jpg" },
    { title: "Calm Rain Sounds", src: "assets/audio/rain.wav", cover: "assets/covers/rain.jpg" },
    { title: "Scott's Relaxing Piano", src: "assets/audio/piano.mp3", cover: "assets/covers/piano.jpg" },
    { title: "Cozy Evening Vibes", src: "assets/audio/Evening.mp3", cover: "assets/covers/evening.jpg" }
];


// ===========================
// --- 1. VIEW SWITCHING & CORE ---
// ===========================

function switchView(view) {
    closeAllModals();
    
    // Reset semua view ke hidden dulu
    loginView.classList.add('hidden');
    dashboardView.classList.add('hidden');
    focusView.classList.add('hidden');

    if (view === 'login') {
        loginView.classList.remove('hidden');
    } else if (view === 'focus') {
        focusView.classList.remove('hidden');
        updateFocusMusicInfo();
    } else {
        // Default ke dashboard
        dashboardView.classList.remove('hidden');
        resetTimerState();
    }
}

function setMascot(imagePath, animate = false) {
    mascotImg.style.opacity = '0';
    setTimeout(() => {
        mascotImg.src = imagePath;
        mascotImg.style.opacity = '1';
        animate ? mascotImg.classList.add('breathing-animation') : mascotImg.classList.remove('breathing-animation');
    }, 200);
}

function updateDisplay(timeInSeconds) {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    minutesDisplay.textContent = m < 10 ? '0' + m : m;
    secondsDisplay.textContent = s < 10 ? '0' + s : s;
}


// ===========================
// --- 2. TIMER LOGIC ---
// ===========================

// Fungsi ini dipanggil saat tombol "Mulai Belajar Sekarang!" di modal diklik
function startFocusSession() {
    // Ambil nilai waktu dari input
    timeLeft = studyInput.value * 60;
    isStudyMode = true;
    
    // Pindah ke tampilan fokus
    switchView('focus');

    // Setup tampilan awal mode fokus
    updateDisplay(timeLeft);
    setMascot(IMAGES.study, true);
    statusText.textContent = "Ssstt... Fokus mode on! 📚";
    document.body.style.background = "linear-gradient(135deg, #FDF6E3 0%, #FFF0F0 100%)";
    
    // Atur tombol kontrol
    isRunning = true;
    isPaused = false;
    btnPauseResume.innerHTML = '<i class="fas fa-pause"></i> Pause';
    btnPauseResume.classList.remove('primary', 'pulse-effect');
    btnPauseResume.classList.add('secondary');

    // Mulai interval
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!isPaused) {
            timeLeft--;
            updateDisplay(timeLeft);
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerFinished();
            }
        }
    }, 1000);
}

function togglePauseResume() {
    if (!isRunning) return;

    isPaused = !isPaused;
    if (isPaused) {
        btnPauseResume.innerHTML = '<i class="fas fa-play"></i> Resume';
        btnPauseResume.classList.remove('secondary');
        btnPauseResume.classList.add('primary', 'pulse-effect');
        statusText.textContent = "Timer dipause... Jangan lama-lama ya!";
        mascotImg.classList.remove('breathing-animation');
    } else {
        btnPauseResume.innerHTML = '<i class="fas fa-pause"></i> Pause';
        btnPauseResume.classList.remove('primary', 'pulse-effect');
        btnPauseResume.classList.add('secondary');
        statusText.textContent = isStudyMode ? "Ssstt... Fokus mode on! 📚" : "Zzz... Isi ulang energimu 😴";
        mascotImg.classList.add('breathing-animation');
    }
}

function timerFinished() {
    mascotImg.classList.remove('breathing-animation');
    if (isStudyMode) {
        // Selesai Belajar -> Masuk Istirahat
        isStudyMode = false;
        timeLeft = breakInput.value * 60;
        updateDisplay(timeLeft);
        statusText.textContent = "Hore! Waktunya istirahat sejenak.";
        setMascot(IMAGES.break, false);
        document.body.style.background = "linear-gradient(135deg, #E3F2FD 0%, #F0F8FF 100%)"; // Biru sejuk
        // Otomatis mulai timer istirahat (opsional, bisa dibuat manual juga)
        timerInterval = setInterval(() => {
             if (!isPaused) {
                timeLeft--;
                updateDisplay(timeLeft);
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    timerFinished(); // Panggil lagi untuk selesai istirahat
                }
            }
        }, 1000);

    } else {
        // Selesai Istirahat -> Selesai Sesi
        isRunning = false;
        setMascot(IMAGES.wakeup, false);
        statusText.textContent = "Sesi selesai! Hoaaahmm... Segar kembali!";
        btnPauseResume.innerHTML = '<i class="fas fa-check"></i> Selesai';
        btnPauseResume.disabled = true; // Nonaktifkan tombol pause
        // alert("Sesi istirahat selesai!");
    }
}

function resetTimerState() {
    clearInterval(timerInterval);
    isRunning = false;
    isPaused = false;
    timeLeft = undefined;
    isStudyMode = true;
    
    // Reset UI elements di focus view (untuk pemakaian berikutnya)
    updateDisplay(studyInput.value * 60);
    setMascot(IMAGES.idle, false);
    statusText.textContent = "Siap untuk produktif?";
    document.body.style.background = "linear-gradient(135deg, #FDF6E3 0%, #FFF0F0 100%)";
    btnPauseResume.innerHTML = '<i class="fas fa-pause"></i> Pause';
    btnPauseResume.disabled = false;
}


// ===========================
// --- 3. MODALS & NAVIGATION ---
// ===========================

function openModal(modalId) {
    mainModalsContainer.classList.remove('hidden');
    const targetModal = document.getElementById(modalId);
    modals.forEach(m => m.classList.add('hidden')); // Tutup modal lain dulu
    if (targetModal) targetModal.classList.remove('hidden');
}

function closeAllModals() {
    mainModalsContainer.classList.add('hidden');
    modals.forEach(modal => modal.classList.add('hidden'));
}

// Event Listeners untuk Menu Dashboard
menuCards.forEach(card => {
    card.addEventListener('click', () => {
        const target = card.getAttribute('data-target');
        openModal(target);
    });
});

// Event Listeners untuk Tombol Pengingat Baru
reminderBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-reminder');
        const data = REMINDERS[type];
        if (data) {
            reminderImage.src = data.img;
            reminderTitle.textContent = data.title;
            reminderMessage.textContent = data.msg;
            openModal('modal-reminder-popup');
        }
    });
});

closeModalBtns.forEach(btn => btn.addEventListener('click', closeAllModals));
mainModalsContainer.addEventListener('click', (e) => {
    if (e.target === mainModalsContainer) closeAllModals();
});

// Event Listeners Tombol Kontrol Utama
btnStartFocus.addEventListener('click', startFocusSession);
btnPauseResume.addEventListener('click', togglePauseResume);
btnResetToDashboard.addEventListener('click', () => switchView('dashboard'));


// ===========================
// --- 4. MUSIC PLAYER ---
// ===========================

function loadTracklist() {
    tracklistElement.innerHTML = '';
    TRACKS.forEach((track, index) => {
        const li = document.createElement('li');
        li.classList.add('track-item');
        li.innerHTML = `
            <img src="${track.cover}" alt="${track.title}" class="track-cover">
            <div class="track-info">
                <span class="track-title">${track.title}</span>
                <span class="track-status">Tap to play</span>
            </div>
        `;
        li.addEventListener('click', () => playTrack(index));
        tracklistElement.appendChild(li);
    });
}

function playTrack(index) {
    if (index === currentTrackIndex && isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
    } else {
        currentTrackIndex = index;
        audioPlayer.src = TRACKS[index].src;
        audioPlayer.play();
        isPlaying = true;
    }
    updatePlayerUI();
    updateFocusMusicInfo(); // Update tampilan di mode fokus juga
}

function updatePlayerUI() {
    const items = document.querySelectorAll('.track-item');
    items.forEach((item, i) => {
        const status = item.querySelector('.track-status');
        if (i === currentTrackIndex) {
            item.classList.add('active');
            status.textContent = isPlaying ? 'Playing...' : 'Paused';
            status.style.color = '#EFA69D';
        } else {
            item.classList.remove('active');
            status.textContent = 'Tap to play';
            status.style.color = '#999';
        }
    });
}

// Update tampilan mini player di mode fokus
function updateFocusMusicInfo() {
    if (currentTrackIndex !== -1 && isPlaying) {
        focusMusicInfo.classList.remove('hidden');
        focusTrackTitle.textContent = TRACKS[currentTrackIndex].title;
    } else {
        focusMusicInfo.classList.add('hidden');
    }
}

audioPlayer.addEventListener('ended', () => {
    isPlaying = false;
    updatePlayerUI();
    updateFocusMusicInfo();
});


// ===========================
// --- 5. FLOATING NOTES ---
// ===========================

function addStickyNote() {
    const text = noteInput.value.trim();
    if (text === "") return;

    const noteDiv = document.createElement('div');
    noteDiv.classList.add('sticky-note');
    const randomRotation = Math.random() * 4 - 2; // Rotasi lebih halus
    noteDiv.style.setProperty('--rotation', `${randomRotation}deg`);

    noteDiv.innerHTML = `
        <img src="${IMAGES.pin}" alt="pin" class="pin-icon">
        <button class="delete-note-btn"><i class="fas fa-trash"></i></button>
        <p>${text.replace(/\n/g, '<br>')}</p>
    `;

    noteDiv.querySelector('.delete-note-btn').addEventListener('click', () => {
        noteDiv.style.opacity = '0';
        noteDiv.style.transform = 'translateY(30px) scale(0.9)';
        setTimeout(() => noteDiv.remove(), 300);
    });

    notesContainer.prepend(noteDiv);
    noteInput.value = '';
    closeAllModals();
    // Jika catatan dibuat dari dashboard, otomatis pindah ke mode fokus untuk melihatnya (opsional)
    // if (!dashboardView.classList.contains('hidden')) { switchView('focus'); }
}

btnAddNote.addEventListener('click', addStickyNote);

function performLogin() {
    const usernameInput = document.getElementById('username');
    // (Di sini kamu bisa menambahkan validasi password sungguhan nanti)
    
    if (usernameInput.value.trim() !== "") {
        // 1. Pindah dari Login ke Dashboard
        switchView('dashboard');
        
        // 2. Tampilkan Modal Streak sebagai sambutan (beri sedikit delay agar transisi halus)
        setTimeout(() => {
            openModal('modal-streak');
             // Opsional: Ganti judul di dashboard dengan nama user
             document.querySelector('.dashboard-header h1').innerHTML = `Hai, ${usernameInput.value.trim()}! 窓`;
        }, 300);

    } else {
        alert("Isi username-mu dulu dong, biar kita kenal! 園");
    }
}

// --- INISIALISASI AWAL ---
init();
function init() {
    loadTracklist();
    audioPlayer.volume = 0.6;
    // Pastikan tampilan awal adalah dashboard
    switchView('login');
}
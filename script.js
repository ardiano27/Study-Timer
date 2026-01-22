// --- ELEMEN DOM ---
const mascotImg = document.getElementById('mascot-img');
const statusText = document.getElementById('status-text');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const studyInput = document.getElementById('study-time');
const breakInput = document.getElementById('break-time');

// Modals & Menu
const menuItems = document.querySelectorAll('.menu-item');
const modals = document.querySelectorAll('.glass-modal');
const closeModalBtns = document.querySelectorAll('.btn-close-modal');

// Music Player Elements
const audioPlayer = document.getElementById('audio-player');
const tracklistElement = document.querySelector('.tracklist');
const nowPlayingBar = document.getElementById('now-playing-bar');
const npTitle = document.getElementById('np-title');
const npCover = document.getElementById('np-cover');
const btnGlobalPause = document.getElementById('btn-global-pause');

// Notes Elements
const noteInput = document.getElementById('note-input');
const btnAddNote = document.getElementById('btn-add-note');
const notesContainer = document.getElementById('notes-container');

// --- VARIABEL GLOBAL ---
let timerInterval;
let timeLeft;
let isStudyMode = true;
let isRunning = false;
let currentTrackIndex = -1;
let isPlaying = false;

// --- FILE PATHS (Pastikan struktur foldermu sesuai) ---
const IMAGES = {
    idle: 'assets/photo/telentang3.png',
    study: 'assets/photo/st1.png',
    break: 'assets/photo/restcat.png',
    wakeup: 'assets/photo/screcth2.png',
    pin: 'assets/photo/pin.png'
};

// Data Lagu (Playlist) - Ganti path cover dengan gambarmu
const TRACKS = [
    { title: "Nature Birds Ambience", src: "assets/audio/naturebirds.mp3", cover: "assets/covers/cover-nature.jpg" },
    { title: "Calm Rain Sounds", src: "assets/audio/rain.wav", cover: "assets/covers/cover-rain.jpg" },
    { title: "Scott's Relaxing Piano", src: "assets/audio/piano.mp3", cover: "assets/covers/cover-piano.jpg" },
    { title: "Cozy Evening Vibes", src: "assets/audio/Evening.mp3", cover: "assets/covers/cover-evening.jpg" }
];
// ===========================
// --- 1. FUNGSI TIMER CORE ---
// ===========================

function setMascot(imagePath, animate = false) {
    mascotImg.style.opacity = '0';
    setTimeout(() => {
        mascotImg.src = imagePath;
        mascotImg.style.opacity = '1';
        // Tambah/hapus animasi bernapas
        if (animate) {
            mascotImg.classList.add('breathing-animation');
        } else {
            mascotImg.classList.remove('breathing-animation');
        }
    }, 200);
}

function updateDisplay(timeInSeconds) {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    minutesDisplay.textContent = m < 10 ? '0' + m : m;
    secondsDisplay.textContent = s < 10 ? '0' + s : s;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;

    // Tutup semua modal saat mulai
    closeAllModals();
    
    if (timeLeft === undefined) {
        timeLeft = (isStudyMode ? studyInput.value : breakInput.value) * 60;
    }

    if (isStudyMode) {
        setMascot(IMAGES.study, true); // Aktifkan animasi
        statusText.textContent = "Ssstt... Fokus mode on! 📚";
        document.body.style.backgroundColor = "#FDF6E3";
        btnStart.classList.remove('pulse-effect'); // Hapus efek pulse saat berjalan
    } else {
        setMascot(IMAGES.break, false);
        statusText.textContent = "Zzz... Isi ulang energimu 😴";
        document.body.style.backgroundColor = "#E3F2FD";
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
    statusText.textContent = "Timer dipause... Jangan lama-lama ya!";
    mascotImg.classList.remove('breathing-animation'); // Stop animasi saat pause
}

function timerFinished() {
    isRunning = false;
    timeLeft = undefined;
    btnStart.textContent = "Mulai";
    btnStart.onclick = startTimer;
    mascotImg.classList.remove('breathing-animation');

    if (isStudyMode) {
        isStudyMode = false;
        // alert("Waktu belajar habis! Saatnya istirahat."); // Optional: Alert browser
        updateDisplay(breakInput.value * 60);
        statusText.textContent = "Hore! Waktunya istirahat sejenak.";
        setMascot(IMAGES.break, false);
    } else {
        isStudyMode = true;
        setMascot(IMAGES.wakeup, false);
        statusText.textContent = "Hoaaahmm... Segar! Ayo gas belajar lagi!";
        // alert("Istirahat selesai! Kembali fokus yuk!"); // Optional
        updateDisplay(studyInput.value * 60);
    }
    btnStart.classList.add('pulse-effect'); // Kembalikan efek pulse
}

function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    timeLeft = undefined;
    isStudyMode = true;
    updateDisplay(studyInput.value * 60);
    btnStart.textContent = "Mulai Belajar";
    btnStart.onclick = startTimer;
    setMascot(IMAGES.idle, false);
    statusText.textContent = "Siap untuk produktif hari ini?";
    document.body.style.backgroundColor = "#FDF6E3";
    btnStart.classList.add('pulse-effect');
    closeAllModals();
}
// ===========================
// --- 2. FUNGSI SIDEBAR & MODAL ---
// ===========================

function closeAllModals() {
    modals.forEach(modal => modal.classList.add('hidden'));
}

menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
        // Hentikan event bubbling agar tidak menutup modal saat diklik
        e.stopPropagation(); 
        const targetModalId = item.getAttribute('data-target');
        const targetModal = document.getElementById(targetModalId);

        // Jika modal yang diklik sudah terbuka, tutup. Jika tidak, tutup semua lalu buka yang baru.
        if (targetModal && !targetModal.classList.contains('hidden')) {
             closeAllModals();
        } else {
             closeAllModals();
             if (targetModal) targetModal.classList.remove('hidden');
        }
    });
});

closeModalBtns.forEach(btn => {
    btn.addEventListener('click', closeAllModals);
});

// Tutup modal jika klik di luar area modal (pada central container)
document.querySelector('.central-container').addEventListener('click', (e) => {
    // Cek apakah yang diklik BUKAN bagian dari modal atau tombol menu
    if (!e.target.closest('.glass-modal') && !e.target.closest('.menu-item')) {
        closeAllModals();
    }
});


// ===========================
// --- 3. FUNGSI MUSIC PLAYER ---
// ===========================

// Generate daftar lagu di HTML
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
    // Jika lagu yang sama diklik, toggle play/pause
    if (index === currentTrackIndex) {
        togglePlayPause();
        return;
    }

    currentTrackIndex = index;
    audioPlayer.src = TRACKS[index].src;
    audioPlayer.load();
    
    // Update tampilan UI
    updatePlayerUI(index);
    
    audioPlayer.play().then(() => {
        isPlaying = true;
        updatePlayPauseIcon();
    }).catch(error => {
        console.error("Playback failed:", error);
        alert("Gagal memutar audio. Pastikan file audio ada.");
    });
}

function togglePlayPause() {
    if (currentTrackIndex === -1) return; // Belum ada lagu dipilih

    if (audioPlayer.paused) {
        audioPlayer.play();
        isPlaying = true;
    } else {
        audioPlayer.pause();
        isPlaying = false;
    }
    updatePlayPauseIcon();
}

function updatePlayerUI(index) {
    // Update list item active state
    const items = document.querySelectorAll('.track-item');
    items.forEach((item, i) => {
        item.classList.toggle('active', i === index);
        const statusText = item.querySelector('.track-status');
        statusText.textContent = (i === index) ? 'Playing...' : 'Tap to play';
    });

    // Update Mini Player Bar
    nowPlayingBar.classList.remove('hidden');
    npTitle.textContent = TRACKS[index].title;
    npCover.src = TRACKS[index].cover;
}

function updatePlayPauseIcon() {
    btnGlobalPause.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
}

// Event listener ketika lagu selesai
audioPlayer.addEventListener('ended', () => {
    isPlaying = false;
    updatePlayPauseIcon();
    // Optional: Autoplay next track
    // let nextIndex = (currentTrackIndex + 1) % TRACKS.length;
    // playTrack(nextIndex);
});

btnGlobalPause.addEventListener('click', togglePlayPause);


// ===========================
// --- 4. FUNGSI FLOATING NOTES ---
// ===========================

function addStickyNote() {
    const text = noteInput.value.trim();
    if (text === "") return;

    // Buat elemen note baru
    const noteDiv = document.createElement('div');
    noteDiv.classList.add('sticky-note');

    // Rotasi acak ringan antara -3deg sampai 3deg agar terlihat natural
    const randomRotation = Math.random() * 6 - 3;
    noteDiv.style.setProperty('--rotation', `${randomRotation}deg`);

    noteDiv.innerHTML = `
        <img src="${IMAGES.pin}" alt="pin" class="pin-icon">
        <button class="delete-note-btn"><i class="fas fa-trash"></i></button>
        <p>${text.replace(/\n/g, '<br>')}</p>
    `;

    // Fungsi hapus note
    noteDiv.querySelector('.delete-note-btn').addEventListener('click', () => {
        noteDiv.style.opacity = '0';
        noteDiv.style.transform = 'translateY(20px)';
        setTimeout(() => noteDiv.remove(), 300); // Hapus setelah animasi selesai
    });

    // Tambahkan ke container (prepend agar muncul paling atas)
    notesContainer.prepend(noteDiv);

    // Reset input dan tutup modal
    noteInput.value = '';
    closeAllModals();
}

btnAddNote.addEventListener('click', addStickyNote);


// --- INISIALISASI AWAL ---
init();

function init() {
    updateDisplay(studyInput.value * 60);
    loadTracklist();
    
    // Event listener tombol utama
    btnStart.onclick = startTimer;
    btnReset.onclick = resetTimer;

    // Pastikan audio player volume tidak terlalu keras di awal
    audioPlayer.volume = 0.5;
}
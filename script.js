// --- 1. DATA JADWAL (LocalStorage) ---
const defaultSchedule = [
    { day: 1, hour: 9, task: "Bimbingan Bab 2 & 3" },
    { day: 3, hour: 14, task: "Membuat Manual Flashcards" },
    { day: 6, hour: 20, task: "Push Rank MLBB" }
];
let mySchedule = JSON.parse(localStorage.getItem('jadwalEstetik')) || defaultSchedule;

function saveToLocalStorage() {
    localStorage.setItem('jadwalEstetik', JSON.stringify(mySchedule));
}

// --- 2. RENDER GRID (HTML DOM) ---
const gridBody = document.getElementById('scheduleGrid');
let activeEditParams = null; // Menyimpan data cell yang sedang di-klik

function renderSchedule() {
    gridBody.innerHTML = '';
    
    // Looping dari jam 06:00 sampai 23:00 untuk menghemat ruang
    for (let i = 6; i <= 23; i++) {
        const row = document.createElement('div');
        row.className = 'grid-row';
        
        const timeCell = document.createElement('div');
        timeCell.className = 'cell time-col';
        timeCell.innerText = `${i.toString().padStart(2, '0')}:00`;
        row.appendChild(timeCell);

        for (let day = 1; day <= 7; day++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            const taskIndex = mySchedule.findIndex(s => s.day === day && s.hour === i);
            
            if (taskIndex !== -1) {
                const taskEl = document.createElement('div');
                taskEl.className = 'task';
                taskEl.innerText = mySchedule[taskIndex].task;
                cell.appendChild(taskEl);
            }
            
            // Event klik cell (Buka Modal)
            cell.addEventListener('click', () => handleCellClick(day, i, taskIndex));
            row.appendChild(cell);
        }
        gridBody.appendChild(row);
    }
}

// --- 3. LOGIKA MODAL (Tambah/Hapus) ---
const editModal = document.getElementById('editModal');
const taskInput = document.getElementById('taskInput');
const modalTitle = document.getElementById('modalTitle');

function handleCellClick(day, hour, taskIndex) {
    activeEditParams = { day, hour, taskIndex };
    
    if (taskIndex !== -1) {
        // Mode Hapus
        const hapus = confirm(`Hapus kegiatan: "${mySchedule[taskIndex].task}"?`);
        if (hapus) {
            mySchedule.splice(taskIndex, 1);
            saveToLocalStorage();
            renderSchedule();
        }
    } else {
        // Mode Tambah
        modalTitle.innerText = `Kegiatan Jam ${hour.toString().padStart(2, '0')}:00`;
        taskInput.value = '';
        editModal.style.display = 'flex';
        taskInput.focus();
    }
}

function closeEditModal() {
    editModal.style.display = 'none';
}

function saveTask() {
    const val = taskInput.value.trim();
    if (val && activeEditParams) {
        mySchedule.push({ 
            day: activeEditParams.day, 
            hour: activeEditParams.hour, 
            task: val 
        });
        saveToLocalStorage();
        renderSchedule();
    }
    closeEditModal();
}

// Inisialisasi Grid
renderSchedule();


// --- 4. JAM (Analog & Digital) & TANGGAL ---
const hourHand = document.getElementById('hourHand');
const minuteHand = document.getElementById('minuteHand');
const secondHand = document.getElementById('secondHand');
const digitalClock = document.getElementById('digitalClock');
const dateDisplay = document.getElementById('dateDisplay');

const hariIndo = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function updateClock() {
    const now = new Date();
    
    // Analog
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    
    // Kalkulasi derajat rotasi (360 derajat)
    const sDeg = s * 6;
    const mDeg = (m * 6) + (s * 0.1);
    const hDeg = (h % 12 * 30) + (m * 0.5);
    
    secondHand.style.transform = `rotate(${sDeg}deg)`;
    minuteHand.style.transform = `rotate(${mDeg}deg)`;
    hourHand.style.transform = `rotate(${hDeg}deg)`;
    
    // Digital
    digitalClock.innerText = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    
    // Tanggal (H/B/Thn)
    const namaHari = hariIndo[now.getDay()];
    const tgl = now.getDate().toString().padStart(2, '0');
    const bln = (now.getMonth() + 1).toString().padStart(2, '0');
    const thn = now.getFullYear();
    dateDisplay.innerText = `${namaHari}, ${tgl}/${bln}/${thn}`;

    checkAlarm(now);
}
setInterval(updateClock, 1000);
updateClock(); // Panggil segera


// --- 5. CUACA REAL-TIME (Open-Meteo API, Tanpa Key) ---
const tempEl = document.getElementById('temp');
const weatherIcon = document.getElementById('weatherIcon');
const weatherDesc = document.getElementById('weatherDesc');

async function getWeather(lat, lon) {
    try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await res.json();
        const temp = Math.round(data.current_weather.temperature);
        const code = data.current_weather.weathercode;
        
        tempEl.innerText = temp;
        
        // Terjemahkan kode WMO sederhana
        if (code === 0) { weatherIcon.innerText = '☀️'; weatherDesc.innerText = 'Cerah'; }
        else if (code >= 1 && code <= 3) { weatherIcon.innerText = '⛅'; weatherDesc.innerText = 'Berawan'; }
        else if (code >= 51 && code <= 67) { weatherIcon.innerText = '🌧️'; weatherDesc.innerText = 'Hujan'; }
        else if (code >= 95) { weatherIcon.innerText = '⛈️'; weatherDesc.innerText = 'Badai Petir'; }
        else { weatherIcon.innerText = '☁️'; weatherDesc.innerText = 'Mendung'; }
    } catch (err) {
        weatherDesc.innerText = "Gagal mengambil cuaca";
    }
}

// Gunakan Geolocation browser untuk cuaca
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (pos) => getWeather(pos.coords.latitude, pos.coords.longitude),
        () => getWeather(-6.20, 106.81) // Fallback: Jakarta
    );
} else {
    getWeather(-6.20, 106.81);
}

// --- 6. ALARM (Sama dengan sebelumnya) ---
const alarmAudio = document.getElementById('alarmAudio');

function playAlarmSound() {
    alarmAudio.currentTime = 0; // Mulai dari detik ke-0
    alarmAudio.play().catch(err => {
        console.log("Browser memblokir pemutaran otomatis:", err);
    });
}

function stopAlarm() {
    alarmModal.style.display = 'none';
    alarmRinging = false;
    alarmAudio.pause();         // Jeda lagu
    alarmAudio.currentTime = 0; // Kembalikan lagu ke awal
}

// --- 7. LOGIKA MODE MALAM (Dark Mode) ---
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// 1. Cek apakah sebelumnya user pernah menyimpan mode malam
const currentTheme = localStorage.getItem('temaEstetik');

if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    themeToggle.innerText = '☀️ Mode Siang';
}

// 2. Event saat tombol diklik
themeToggle.addEventListener('click', () => {
    // Tambah/hapus class 'dark-mode' pada body
    body.classList.toggle('dark-mode');
    
    // Cek apakah class 'dark-mode' sedang aktif
    if (body.classList.contains('dark-mode')) {
        localStorage.setItem('temaEstetik', 'dark'); // Simpan ke LocalStorage
        themeToggle.innerText = '☀️ Mode Siang';     // Ubah teks tombol
    } else {
        localStorage.setItem('temaEstetik', 'light');
        themeToggle.innerText = '🌙 Mode Malam';
    }
});
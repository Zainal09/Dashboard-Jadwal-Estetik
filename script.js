// --- 1. DATA JADWAL (LocalStorage) ---

// Jadwal Senin - Sabtu
const dailyTasks = [
    { hour: 8, task: "Makan" },
    { hour: 9, task: "Ngoding" },
    { hour: 10, task: "Ngoding" },
    { hour: 11, task: "Tidur" },
    { hour: 12, task: "Tidur" },
    { hour: 13, task: "Free" },
    { hour: 14, task: "Free" },
    { hour: 15, task: "Free" },
    { hour: 16, task: "Mandi" },
    { hour: 19, task: "Ngoding / Push Rank" },
    { hour: 1, task: "Tidur" }
];

// Jadwal khusus Minggu
const sundayTasks = [
    { hour: 8, task: "Makan" },
    { hour: 1, task: "Tidur" }
];

let defaultSchedule = [];

// Masukkan jadwal harian ke Senin (1) sampai Sabtu (6)
for (let day = 1; day <= 6; day++) {
    dailyTasks.forEach(t => {
        defaultSchedule.push({ day: day, hour: t.hour, task: t.task });
    });
}

// Masukkan jadwal khusus ke Minggu (7)
sundayTasks.forEach(t => {
    defaultSchedule.push({ day: 7, hour: t.hour, task: t.task });
});

// Ganti nama key agar browser mereset data lama dan memakai jadwal baru ini
let mySchedule = JSON.parse(localStorage.getItem('jadwalFixV1')) || defaultSchedule;

function saveToLocalStorage() {
    localStorage.setItem('jadwalFixV1', JSON.stringify(mySchedule));
}

// --- 2. RENDER GRID (HTML DOM) ---
const gridBody = document.getElementById('scheduleGrid');
let activeEditParams = null; 

function renderSchedule() {
    gridBody.innerHTML = '';
    
    // Looping diubah mulai dari jam 01:00 sampai 23:00 agar jam 1 pagi terlihat
    for (let i = 1; i <= 23; i++) {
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
        const hapus = confirm(`Hapus kegiatan: "${mySchedule[taskIndex].task}"?`);
        if (hapus) {
            mySchedule.splice(taskIndex, 1);
            saveToLocalStorage();
            renderSchedule();
        }
    } else {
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
    
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    
    const sDeg = s * 6;
    const mDeg = (m * 6) + (s * 0.1);
    const hDeg = (h % 12 * 30) + (m * 0.5);
    
    if (secondHand) secondHand.style.transform = `rotate(${sDeg}deg)`;
    if (minuteHand) minuteHand.style.transform = `rotate(${mDeg}deg)`;
    if (hourHand) hourHand.style.transform = `rotate(${hDeg}deg)`;
    
    if (digitalClock) digitalClock.innerText = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    
    const namaHari = hariIndo[now.getDay()];
    const tgl = now.getDate().toString().padStart(2, '0');
    const bln = (now.getMonth() + 1).toString().padStart(2, '0');
    const thn = now.getFullYear();
    if (dateDisplay) dateDisplay.innerText = `${namaHari}, ${tgl}/${bln}/${thn}`;

    // Memanggil fungsi pengecekan alarm setiap detik
    checkAlarm(now); 
}
setInterval(updateClock, 1000);
updateClock(); 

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
        
        if (tempEl) tempEl.innerText = temp;
        
        if (weatherIcon && weatherDesc) {
            if (code === 0) { weatherIcon.innerText = '☀️'; weatherDesc.innerText = 'Cerah'; }
            else if (code >= 1 && code <= 3) { weatherIcon.innerText = '⛅'; weatherDesc.innerText = 'Berawan'; }
            else if (code >= 51 && code <= 67) { weatherIcon.innerText = '🌧️'; weatherDesc.innerText = 'Hujan'; }
            else if (code >= 95) { weatherIcon.innerText = '⛈️'; weatherDesc.innerText = 'Badai Petir'; }
            else { weatherIcon.innerText = '☁️'; weatherDesc.innerText = 'Mendung'; }
        }
    } catch (err) {
        if (weatherDesc) weatherDesc.innerText = "Gagal mengambil cuaca";
    }
}

if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (pos) => getWeather(pos.coords.latitude, pos.coords.longitude),
        () => getWeather(-6.20, 106.81) 
    );
} else {
    getWeather(-6.20, 106.81);
}

// --- 6. ALARM MP3 & LOGIKA NOTIFIKASI ---
const alarmAudio = document.getElementById('alarmAudio');
const alarmModal = document.getElementById('alarmModal');
const alarmTaskName = document.getElementById('alarmTaskName');
let alarmRinging = false;
let lastTriggeredHour = null;

function playAlarmSound() {
    if (alarmAudio) {
        alarmAudio.currentTime = 0; 
        alarmAudio.play().catch(err => {
            console.log("Browser memblokir pemutaran otomatis:", err);
        });
    }
}

function stopAlarm() {
    if (alarmModal) alarmModal.style.display = 'none';
    alarmRinging = false;
    if (alarmAudio) {
        alarmAudio.pause();         
        alarmAudio.currentTime = 0; 
    }
}

// Fungsi ini wajib ada agar alarm tahu kapan harus menyala
function checkAlarm(now) {
    const currentDay = now.getDay() === 0 ? 7 : now.getDay(); 
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentSecond = now.getSeconds();

    // Alarm menyala pas di menit 00 dan detik 00
    if (currentMinute === 0 && currentSecond === 0 && lastTriggeredHour !== currentHour) {
        const activeTask = mySchedule.find(s => s.day === currentDay && s.hour === currentHour);
        
        if (activeTask && !alarmRinging) {
            alarmRinging = true;
            lastTriggeredHour = currentHour;
            
            if (alarmTaskName) alarmTaskName.innerText = activeTask.task;
            if (alarmModal) alarmModal.style.display = 'flex';
            
            playAlarmSound();
        }
    }
}

// --- 7. LOGIKA MODE MALAM (Dark Mode) ---
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

const currentTheme = localStorage.getItem('temaEstetik');

if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    if (themeToggle) themeToggle.innerText = '☀️ Mode Siang';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        
        if (body.classList.contains('dark-mode')) {
            localStorage.setItem('temaEstetik', 'dark'); 
            themeToggle.innerText = '☀️ Mode Siang';     
        } else {
            localStorage.setItem('temaEstetik', 'light');
            themeToggle.innerText = '🌙 Mode Malam';
        }
    });
}

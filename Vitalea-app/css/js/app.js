// ============================================
// VITALIA SENIOR APP - LÓGICA PRINCIPAL
// ============================================

const AppState = {
    currentScreen: 'splash',
    fontSize: 100,
    animationsEnabled: true,
    darkMode: false,
    daltonismo: 'normal',
    soundEnabled: true,
    musicEnabled: true,
    sosContact: null,
    sosCountdown: null,
    audioContext: null,
    currentAudio: null,
    audioPlaying: false,
    medicines: [
        {
            name: 'Omeprazol 20mg',
            dosis: '1 cápsula antes de almuerzo',
            time: '16:47',
            days: [1, 1, 1, 1, 1, 0, 0],
            taken: [1, 1, 0, 0, 0, 0, 0]
        }
    ],
    contacts: [
        { name: 'Doctor asiste...', phone: '+56929385748', type: 'medico' },
        { name: 'Elza Pato', phone: '+56994343948', type: 'familiar' },
        { name: 'Quata Vegas', phone: '+56953282324', type: 'familiar' },
        { name: 'Keka Galindo', phone: '+56998732345', type: 'familiar' },
        { name: 'Paty Talombro', phone: '+56957005773', type: 'familiar' }
    ],
    chatHistory: [],
    weatherData: null,
    lastWeatherUpdate: null
};

const multimediaData = {
    tv: [
        { name: 'Canal 13', url: 'https://www.youtube.com/embed/Canal13CL', icon: 'fa-tv' },
        { name: 'TVN', url: 'https://www.youtube.com/embed/TVN', icon: 'fa-broadcast-tower' },
        { name: 'Mega', url: 'https://www.youtube.com/embed/MegaCL', icon: 'fa-satellite-dish' },
        { name: 'Chilevisión', url: 'https://www.youtube.com/embed/CHV', icon: 'fa-tv' }
    ],
    cultura: [
        { name: 'Museo Nacional', url: 'https://www.mnhn.cl', icon: 'fa-landmark' },
        { name: 'Biblioteca Nacional', url: 'https://www.bibliotecanacional.gob.cl', icon: 'fa-book' },
        { name: 'Teatro Municipal', url: 'https://www.teatromunicipal.cl', icon: 'fa-theater-masks' }
    ],
    naturaleza: [
        { name: 'Parques Nacionales', url: 'https://www.conaf.cl', icon: 'fa-tree' },
        { name: 'Flora Chilena', url: 'https://www.chileflora.com', icon: 'fa-leaf' },
        { name: 'Fauna Nativa', url: 'https://www.faunachilena.cl', icon: 'fa-paw' }
    ],
    musica: [
        { name: 'Tango', type: 'audio', src: 'assets/tango.mp3', color: 'sub-tango' },
        { name: 'Country', type: 'audio', src: 'assets/country.mp3', color: 'sub-country' },
        { name: 'Danza Contemporánea', type: 'audio', src: 'assets/danza.mp3', color: 'sub-danza' },
        { name: 'Flamenco', type: 'audio', src: 'assets/flamenco.mp3', color: 'sub-flamenco' },
        { name: 'Otras opciones', type: 'audio', src: 'assets/otros.mp3', color: 'sub-otros' }
    ]
};

const assistantResponses = {
    greeting: [
        "Hola mi estimado, soy su manager de asistente virtual. Sus consultas serán atendidas de forma eficaz. ¿En qué podemos atenderle?",
        "¡Buenos días! Estoy aquí para ayudarle con cualquier consulta sobre su salud, medicamentos o bienestar.",
        "Bienvenido a Vitalia. ¿En qué puedo asistirle hoy?"
    ],
    fisico: [
        "Para síntomas físicos y de movilidad, le recomiendo: mantener actividad suave, estiramientos diarios y consultar a su médico si el dolor persiste más de 3 días.",
        "Los síntomas físicos pueden mejorar con: caminatas de 15 minutos, hidratación adecuada y descanso. ¿Desea que programe un recordatorio para sus ejercicios?"
    ],
    psicologico: [
        "Para su bienestar emocional: mantenga contacto con familiares, realice actividades que disfrute y considere la meditación. La app tiene sección de sonidos relajantes.",
        "Es normal sentirse abrumado a veces. Le sugiero: respiración profunda, llamar a un ser querido, o usar nuestra función de meditación.",
        "Recuerde: su salud mental es tan importante como la física. ¿Desea que active los recordatorios de meditación?"
    ],
    cognitivo: [
        "Para mantener la agilidad mental: crucigramas, lectura diaria, juegos de memoria y socialización regular son muy beneficiosos.",
        "El ejercicio cerebral es fundamental. Le recomiendo: 30 min de lectura diaria, juegos de palabras, y aprender algo nuevo cada semana."
    ],
    medicamento: [
        "Recuerde tomar sus medicamentos a la hora indicada. ¿Necesita que programe un recordatorio adicional?",
        "Es importante no saltarse dosis. Si olvidó un medicamento, tome la dosis siguiente a la hora habitual (no duplique).",
        "¿Necesita información sobre algún medicamento específico? Puedo ayudarle a entender sus efectos secundarios o interacciones."
    ],
    default: [
        "Entiendo su consulta. Para una respuesta más precisa, ¿podría darme más detalles?",
        "Estoy aquí para ayudarle. ¿Desea que busque información específica sobre ese tema?",
        "Gracias por su consulta. Le recomiendo también consultar con su médico de cabecera para un seguimiento personalizado."
    ]
};

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadSettings();
    
    setTimeout(() => {
        navigateTo('dashboard');
        updateWeather();
        generateCalendar();
        startMedicineTimer();
    }, 2500);
});

// ============================================
// NAVEGACIÓN
// ============================================

function navigateTo(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(screenName + '-screen');
    if (targetScreen) {
        targetScreen.classList.add('active');
        
        if (AppState.animationsEnabled) {
            targetScreen.classList.add('animate-fadeIn');
            setTimeout(() => targetScreen.classList.remove('animate-fadeIn'), 400);
        }
    }
    
    updateBottomNav(screenName);
    AppState.currentScreen = screenName;
    
    if (screenName === 'sos') {
        initSOS();
    } else if (screenName === 'medicamentos') {
        updateMedicineTimer();
    } else if (screenName === 'contactos') {
        renderContacts();
    }
}

function updateBottomNav(screenName) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    if (screenName === 'dashboard') {
        document.getElementById('nav-home').classList.add('active');
    } else if (screenName === 'contactos') {
        document.getElementById('nav-contactos').classList.add('active');
    } else if (screenName === 'ajustes') {
        document.getElementById('nav-ajustes').classList.add('active');
    }
}

// ============================================
// CLIMA EN TIEMPO REAL
// ============================================

async function updateWeather() {
    try {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    await fetchWeatherData(position.coords.latitude, position.coords.longitude);
                },
                async () => {
                    await fetchWeatherData(-33.4489, -70.6693);
                }
            );
        } else {
            await fetchWeatherData(-33.4489, -70.6693);
        }
    } catch (error) {
        console.error('Error al obtener clima:', error);
        showToast('No se pudo obtener el clima', 'warning');
    }
}

async function fetchWeatherData(lat, lon) {
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`);
        const data = await response.json();
        
        if (data.current) {
            const temp = Math.round(data.current.temperature_2m);
            const code = data.current.weather_code;
            
            document.getElementById('weather-temp').textContent = temp + '°';
            document.getElementById('weather-icon').textContent = getWeatherEmoji(code);
            
            getCityName(lat, lon);
            
            AppState.weatherData = data;
            AppState.lastWeatherUpdate = new Date();
        }
    } catch (error) {
        console.error('Error fetching weather:', error);
    }
}

function getWeatherEmoji(code) {
    const weatherMap = {
        0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
        45: '🌫️', 48: '🌫️',
        51: '🌦️', 53: '🌧️', 55: '🌧️',
        61: '🌧️', 63: '🌧️', 65: '🌧️',
        71: '🌨️', 73: '🌨️', 75: '🌨️',
        80: '🌦️', 81: '🌧️', 82: '🌧️',
        95: '⛈️', 96: '⛈️', 99: '⛈️'
    };
    return weatherMap[code] || '🌤️';
}

async function getCityName(lat, lon) {
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/search?latitude=${lat}&longitude=${lon}&count=1`);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            document.getElementById('weather-city').textContent = data.results[0].name;
        } else {
            document.getElementById('weather-city').textContent = 'Chile';
        }
    } catch (error) {
        document.getElementById('weather-city').textContent = 'Chile';
    }
}

setInterval(() => {
    if (AppState.currentScreen === 'dashboard') {
        updateWeather();
    }
}, 4 * 60 * 60 * 1000);

// ============================================
// MEDICAMENTOS
// ============================================

function generateCalendar() {
    const calendar = document.getElementById('calendario-semanal');
    const days = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
    const today = new Date().getDay();
    const adjustedToday = today === 0 ? 6 : today - 1;
    
    let html = '';
    days.forEach((day, index) => {
        const date = new Date();
        date.setDate(date.getDate() - adjustedToday + index);
        const dayNum = date.getDate();
        const isToday = index === adjustedToday;
        const isTaken = AppState.medicines[0].taken[index] === 1;
        
        html += `
            <div class="dia-semana ${isToday ? 'today' : ''}" onclick="toggleMedicineDay(${index})">
                <h3>${day}</h3>
                <p>${dayNum}</p>
                <div class="dia-check ${isTaken ? 'completado' : ''}">
                    ${isTaken ? '<i class="fas fa-check"></i>' : ''}
                </div>
            </div>
        `;
    });
    
    calendar.innerHTML = html;
}

function toggleMedicineDay(dayIndex) {
    AppState.medicines[0].taken[dayIndex] = AppState.medicines[0].taken[dayIndex] === 1 ? 0 : 1;
    generateCalendar();
    
    if (AppState.medicines[0].taken[dayIndex] === 1) {
        showToast('✅ Medicamento registrado como tomado', 'success');
    }
}

function startMedicineTimer() {
    setInterval(updateMedicineTimer, 60000);
}

function updateMedicineTimer() {
    const now = new Date();
    const medTime = AppState.medicines[0].time;
    const [medHour, medMin] = medTime.split(':').map(Number);
    
    const medDate = new Date();
    medDate.setHours(medHour, medMin, 0);
    
    if (medDate < now) {
        medDate.setDate(medDate.getDate() + 1);
    }
    
    const diff = medDate - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    let timerText = '';
    if (hours > 0) {
        timerText = `${hours}h ${minutes}min`;
    } else {
        timerText = `${minutes} min`;
    }
    
    const timerEl = document.getElementById('med-timer');
    const timeEl = document.getElementById('med-time');
    
    if (timerEl) timerEl.textContent = timerText;
    if (timeEl) timeEl.textContent = medTime;
    
    if (hours === 0 && minutes === 5) {
        showNotification('Próximo medicamento en 5 minutos', 'Omeprazol 20mg');
    }
}

function showAddMedicineModal() {
    document.getElementById('add-medicine-modal').classList.remove('hidden');
}

function saveNewMedicine() {
    const name = document.getElementById('new-med-name').value;
    const dosis = document.getElementById('new-med-dosis').value;
    const time = document.getElementById('new-med-time').value;
    const freq = document.getElementById('new-med-freq').value;
    
    if (!name || !time) {
        showToast('Por favor complete nombre y hora', 'warning');
        return;
    }
    
    const newMed = {
        name: name,
        dosis: dosis || 'Según indicación médica',
        time: time,
        days: [1, 1, 1, 1, 1, 1, 1],
        taken: [0, 0, 0, 0, 0, 0, 0]
    };
    
    AppState.medicines.push(newMed);
    showToast('Medicamento agregado correctamente', 'success');
    closeModal('add-medicine-modal');
    
    document.getElementById('new-med-name').value = '';
    document.getElementById('new-med-dosis').value = '';
    document.getElementById('new-med-time').value = '';
}

// ============================================
// SOS EMERGENCIA
// ============================================

function initSOS() {
    if (!AppState.sosContact) {
        showSOSConfigModal();
    } else {
        startSOSCountdown();
    }
}

function showSOSConfigModal() {
    const modal = document.getElementById('sos-config-modal');
    const list = document.getElementById('sos-contact-list');
    
    let html = '<p style="font-size:18px;margin-bottom:10px;">Seleccione contacto de emergencia:</p>';
    AppState.contacts.forEach((contact, index) => {
        html += `
            <div style="padding:10px;border:2px solid #ddd;border-radius:10px;margin:5px 0;cursor:pointer;" 
                 onclick="selectSOSContact(${index})" id="sos-contact-${index}">
                <strong>${contact.name}</strong><br>
                <span style="color:#666;">${contact.phone}</span>
            </div>
        `;
    });
    
    list.innerHTML = html;
    modal.classList.remove('hidden');
}

function selectSOSContact(index) {
    document.querySelectorAll('[id^="sos-contact-"]').forEach(el => {
        el.style.borderColor = '#ddd';
        el.style.background = 'white';
    });
    
    const selected = document.getElementById(`sos-contact-${index}`);
    selected.style.borderColor = '#4CAF50';
    selected.style.background = '#E8F5E9';
    
    AppState.sosContact = AppState.contacts[index];
}

function acceptSOSConfig() {
    if (!AppState.sosContact) {
        showToast('Por favor seleccione un contacto', 'warning');
        return;
    }
    
    closeModal('sos-config-modal');
    startSOSCountdown();
}

function startSOSCountdown() {
    let count = 7;
    const countdownEl = document.getElementById('sos-countdown');
    const contactNameEl = document.getElementById('sos-contact-name');
    
    if (contactNameEl && AppState.sosContact) {
        contactNameEl.textContent = AppState.sosContact.name;
    }
    
    if (AppState.sosCountdown) clearInterval(AppState.sosCountdown);
    
    AppState.sosCountdown = setInterval(() => {
        count--;
        if (countdownEl) countdownEl.textContent = count;
        
        if (count <= 0) {
            clearInterval(AppState.sosCountdown);
            executeSOS();
        }
    }, 1000);
}

function cancelSOS() {
    if (AppState.sosCountdown) {
        clearInterval(AppState.sosCountdown);
        AppState.sosCountdown = null;
    }
    
    showToast('Emergencia cancelada', 'success');
    navigateTo('dashboard');
}

function executeSOS() {
    const contact = AppState.sosContact || AppState.contacts[0];
    
    showToast(`Llamando a ${contact.name}...`, 'warning');
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const msg = `EMERGENCIA VITALIA: Necesito ayuda. Mi ubicación: https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
                console.log('SMS simulado:', msg);
            },
            () => {
                console.log('No se pudo obtener ubicación para SMS');
            }
        );
    }
    
    if (document.getElementById('toggle-sos-all')?.classList.contains('active')) {
        AppState.contacts.forEach(c => {
            if (c.phone !== contact.phone) {
                console.log('Notificación enviada a:', c.name);
            }
        });
    }
    
    setTimeout(() => {
        navigateTo('dashboard');
    }, 3000);
}

// ============================================
// CONTACTOS
// ============================================

function renderContacts() {
    const list = document.getElementById('contactos-list');
    
    let html = '';
    AppState.contacts.forEach(contact => {
        html += `
            <div class="contacto-card" onclick="callContact('${contact.name}', '${contact.phone}')">
                <div class="contacto-avatar">
                    <i class="fas ${contact.type === 'medico' ? 'fa-user-md' : 'fa-user'}"></i>
                </div>
                <div class="contacto-info">
                    <h3>${contact.name}</h3>
                    <p>${contact.phone}</p>
                </div>
                <i class="fas fa-phone" style="color: #4CAF50; font-size: 24px;"></i>
            </div>
        `;
    });
    
    list.innerHTML = html;
}

function callContact(name, phone) {
    showToast(`Llamando a ${name}...`, 'success');
}

function addContact() {
    document.getElementById('add-contact-modal').classList.remove('hidden');
}

function saveNewContact() {
    const name = document.getElementById('new-contact-name').value;
    const phone = document.getElementById('new-contact-phone').value;
    
    if (!name || !phone) {
        showToast('Por favor complete todos los campos', 'warning');
        return;
    }
    
    AppState.contacts.push({
        name: name,
        phone: phone,
        type: 'familiar'
    });
    
    showToast('Contacto agregado correctamente', 'success');
    closeModal('add-contact-modal');
    renderContacts();
    
    document.getElementById('new-contact-name').value = '';
    document.getElementById('new-contact-phone').value = '';
}

// ============================================
// ASISTENTE VIRTUAL
// ============================================

function startVoiceInput() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.lang = 'es-CL';
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onstart = () => {
            showToast('Escuchando... hable ahora', 'success');
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            processAssistantQuery(transcript);
        };
        
        recognition.onerror = () => {
            showToast('No se pudo reconocer la voz. Intente de nuevo.', 'warning');
        };
        
        recognition.start();
    } else {
        showToast('Su dispositivo no soporta reconocimiento de voz', 'warning');
    }
}

function startChatInput() {
    navigateTo('chat');
}

function selectSymptomCategory(category) {
    const responses = {
        'fisico': assistantResponses.fisico,
        'psicologico': assistantResponses.psicologico,
        'cognitivo': assistantResponses.cognitivo
    };
    
    const responseList = responses[category] || assistantResponses.default;
    const randomResponse = responseList[Math.floor(Math.random() * responseList.length)];
    
    showToast(randomResponse, 'success');
    
    setTimeout(() => {
        navigateTo('chat');
        addChatMessage(randomResponse, 'bot');
    }, 1500);
}

function handleChatKeypress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    addChatMessage(message, 'user');
    input.value = '';
    
    setTimeout(() => {
        const response = generateAssistantResponse(message);
        addChatMessage(response, 'bot');
        
        if (AppState.soundEnabled) {
            speakText(response);
        }
    }, 1000);
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${sender}`;
    messageDiv.textContent = text;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

function generateAssistantResponse(query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('dolor') || lowerQuery.includes('cabeza') || lowerQuery.includes('cuerpo')) {
        return assistantResponses.fisico[Math.floor(Math.random() * assistantResponses.fisico.length)];
    } else if (lowerQuery.includes('triste') || lowerQuery.includes('ansiedad') || lowerQuery.includes('miedo') || lowerQuery.includes('solo')) {
        return assistantResponses.psicologico[Math.floor(Math.random() * assistantResponses.psicologico.length)];
    } else if (lowerQuery.includes('olvido') || lowerQuery.includes('memoria') || lowerQuery.includes('confundido')) {
        return assistantResponses.cognitivo[Math.floor(Math.random() * assistantResponses.cognitivo.length)];
    } else if (lowerQuery.includes('medicamento') || lowerQuery.includes('pastilla') || lowerQuery.includes('droga')) {
        return assistantResponses.medicamento[Math.floor(Math.random() * assistantResponses.medicamento.length)];
    } else {
        return assistantResponses.default[Math.floor(Math.random() * assistantResponses.default.length)];
    }
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-CL';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        window.speechSynthesis.speak(utterance);
    }
}

function processAssistantQuery(text) {
    showToast(`Consulta por voz: "${text}"`, 'success');
    navigateTo('chat');
    addChatMessage(text, 'user');
    
    setTimeout(() => {
        const response = generateAssistantResponse(text);
        addChatMessage(response, 'bot');
        speakText(response);
    }, 1000);
}

// ============================================
// MULTIMEDIA
// ============================================

function showMultimediaSubcategory(category) {
    const subScreen = document.getElementById('multimedia-sub-screen');
    const title = document.getElementById('subcategory-title');
    const list = document.getElementById('subcategory-list');
    
    const titles = {
        'tv': 'Programas TV',
        'cultura': 'Cultura',
        'naturaleza': 'Naturaleza',
        'musica': 'Multimedia'
    };
    
    title.textContent = titles[category] || 'Multimedia';
    
    let html = '';
    const items = multimediaData[category] || [];
    
    items.forEach(item => {
        if (category === 'musica') {
            html += `
                <div class="subcategory-item ${item.color}" onclick="playMedia('${item.name}', '${item.src}')">
                    <span>${item.name}</span>
                    <i class="fas fa-chevron-right"></i>
                </div>
            `;
        } else {
            html += `
                <div class="subcategory-item sub-otros" onclick="openExternalLink('${item.url}', '${item.name}')">
                    <span><i class="fas ${item.icon}"></i> ${item.name}</span>
                    <i class="fas fa-external-link-alt"></i>
                </div>
            `;
        }
    });
    
    list.innerHTML = html;
    
    document.getElementById('multimedia-screen').classList.remove('active');
    subScreen.classList.add('active');
    
    if (AppState.animationsEnabled) {
        subScreen.classList.add('animate-slideIn');
        setTimeout(() => subScreen.classList.remove('animate-slideIn'), 300);
    }
}

function openExternalLink(url, name) {
    showToast(`Abriendo ${name}...`, 'success');
    setTimeout(() => {
        showToast(`Contenido de ${name} se mostraría aquí`, 'success');
    }, 1000);
}

function playMedia(name, src) {
    showToast(`Reproduciendo: ${name}`, 'success');
}

// ============================================
// MEDITACIÓN
// ============================================

function playAmbiente(type) {
    stopAudio();
    
    document.querySelectorAll('.sound-indicator').forEach(el => el.classList.add('hidden'));
    
    const indicator = document.getElementById(`sound-${type}`);
    if (indicator) indicator.classList.remove('hidden');
    
    const player = document.getElementById('audio-player');
    const title = document.getElementById('audio-title');
    const playBtn = document.getElementById('btn-play-pause');
    
    const names = {
        'bosque': 'Bosque',
        'playa': 'Playa',
        'lluvia': 'Lluvia',
        'rios': 'Ríos'
    };
    
    title.textContent = names[type];
    player.classList.remove('hidden');
    
    AppState.audioPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    
    simulateAmbienteSound(type);
    
    showToast(`Reproduciendo sonido de ${names[type]}`, 'success');
}

function simulateAmbienteSound(type) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        AppState.audioContext = new AudioContext();
        
        const oscillator = AppState.audioContext.createOscillator();
        const gainNode = AppState.audioContext.createGain();
        
        const frequencies = {
            'bosque': 300,
            'playa': 200,
            'lluvia': 400,
            'rios': 250
        };
        
        oscillator.frequency.value = frequencies[type] || 300;
        oscillator.type = 'sine';
        
        gainNode.gain.value = 0.05;
        
        oscillator.connect(gainNode);
        gainNode.connect(AppState.audioContext.destination);
        
        oscillator.start();
        AppState.currentAudio = oscillator;
        
        setTimeout(() => {
            if (AppState.currentAudio) {
                AppState.currentAudio.stop();
                AppState.currentAudio = null;
            }
        }, 2000);
        
    } catch (e) {
        console.log('Web Audio API no disponible');
    }
}

function toggleAudio() {
    const playBtn = document.getElementById('btn-play-pause');
    
    if (AppState.audioPlaying) {
        AppState.audioPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        if (AppState.currentAudio) {
            AppState.currentAudio.stop();
        }
        showToast('Audio pausado', 'success');
    } else {
        AppState.audioPlaying = true;
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        showToast('Audio reanudado', 'success');
    }
}

function stopAudio() {
    AppState.audioPlaying = false;
    
    if (AppState.currentAudio) {
        try {
            AppState.currentAudio.stop();
        } catch (e) {}
        AppState.currentAudio = null;
    }
    
    if (AppState.audioContext) {
        try {
            AppState.audioContext.close();
        } catch (e) {}
        AppState.audioContext = null;
    }
    
    document.getElementById('audio-player').classList.add('hidden');
    document.querySelectorAll('.sound-indicator').forEach(el => el.classList.add('hidden'));
}

// ============================================
// MOVILIDAD
// ============================================

function playExercise(type) {
    const exercises = {
        'caminata': 'Caminata Suave: Camine a paso lento por 15-20 minutos. Mantenga la espalda recta y respire profundamente.',
        'estiramientos': 'Estiramientos: Estire brazos, piernas y cuello suavemente durante 10 minutos. No fuerce.',
        'equilibrio': 'Equilibrio: Párese en un pie (con apoyo si es necesario) por 30 segundos. Alterne piernas.',
        'respiracion': 'Respiración: Inhale por la nariz 4 segundos, mantenga 4, exhale 4. Repita 10 veces.'
    };
    
    const description = exercises[type] || 'Ejercicio recomendado para su bienestar.';
    
    showToast(description, 'success');
}

// ============================================
// AJUSTES
// ============================================

function toggleSetting(setting) {
    const toggle = document.getElementById(`toggle-${setting}`);
    toggle.classList.toggle('active');
    
    const isActive = toggle.classList.contains('active');
    
    switch(setting) {
        case 'sonido':
            AppState.soundEnabled = isActive;
            break;
        case 'musica':
            AppState.musicEnabled = isActive;
            break;
        case 'animaciones':
            AppState.animationsEnabled = isActive;
            document.body.classList.toggle('no-animations', !isActive);
            break;
        case 'dark':
            AppState.darkMode = isActive;
            document.body.classList.toggle('dark-mode', isActive);
            break;
        case 'sos-all':
            break;
    }
    
    saveSettings();
    showToast(`${setting.charAt(0).toUpperCase() + setting.slice(1)} ${isActive ? 'activado' : 'desactivado'}`, 'success');
}

function changeFontSize(value) {
    AppState.fontSize = value;
    
    if (AppState.currentScreen !== 'contactos' && AppState.currentScreen !== 'meditacion') {
        document.documentElement.style.fontSize = `${16 + (value - 25) * 0.16}px`;
    }
    
    saveSettings();
}

function changeDaltonismo(value) {
    AppState.daltonismo = value;
    
    document.body.classList.remove('daltonismo-protanopia', 'daltonismo-deuteranopia', 'daltonismo-tritanopia');
    
    if (value !== 'normal') {
        document.body.classList.add(`daltonismo-${value}`);
    }
    
    saveSettings();
    showToast(`Modo ${value} aplicado`, 'success');
}

function changeBrillo(value) {
    document.body.style.filter = `brightness(${value}%)`;
    saveSettings();
}

function saveSettings() {
    const settings = {
        fontSize: AppState.fontSize,
        animationsEnabled: AppState.animationsEnabled,
        darkMode: AppState.darkMode,
        daltonismo: AppState.daltonismo,
        soundEnabled: AppState.soundEnabled,
        musicEnabled: AppState.musicEnabled,
        sosContact: AppState.sosContact,
        medicines: AppState.medicines,
        contacts: AppState.contacts
    };
    
    localStorage.setItem('vitalia_settings', JSON.stringify(settings));
}

function loadSettings() {
    try {
        const saved = localStorage.getItem('vitalia_settings');
        if (saved) {
            const settings = JSON.parse(saved);
            
            AppState.fontSize = settings.fontSize || 100;
            AppState.animationsEnabled = settings.animationsEnabled !== false;
            AppState.darkMode = settings.darkMode || false;
            AppState.daltonismo = settings.daltonismo || 'normal';
            AppState.soundEnabled = settings.soundEnabled !== false;
            AppState.musicEnabled = settings.musicEnabled !== false;
            AppState.sosContact = settings.sosContact || null;
            
            if (settings.medicines) AppState.medicines = settings.medicines;
            if (settings.contacts) AppState.contacts = settings.contacts;
            
            if (AppState.darkMode) {
                document.body.classList.add('dark-mode');
                document.getElementById('toggle-dark')?.classList.add('active');
            }
            
            if (!AppState.animationsEnabled) {
                document.body.classList.add('no-animations');
                document.getElementById('toggle-animaciones')?.classList.remove('active');
            }
            
            if (AppState.daltonismo !== 'normal') {
                document.body.classList.add(`daltonismo-${AppState.daltonismo}`);
                const select = document.getElementById('daltonismo-select');
                if (select) select.value = AppState.daltonismo;
            }
            
            if (!AppState.soundEnabled) {
                document.getElementById('toggle-sonido')?.classList.remove('active');
            }
            if (!AppState.musicEnabled) {
                document.getElementById('toggle-musica')?.classList.remove('active');
            }
        }
    } catch (e) {
        console.error('Error cargando ajustes:', e);
    }
}

// ============================================
// UTILIDADES
// ============================================

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    
    void toast.offsetWidth;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: 'assets/icon-192.png',
            badge: 'assets/icon-72.png',
            tag: 'vitalia-medicamento',
            requireInteraction: true
        });
    } else {
        showToast(`${title}: ${body}`, 'warning');
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => {
        console.log('Service Worker no registrado:', err);
    });
}

window.AppState = AppState;
window.navigateTo = navigateTo;
window.showToast = showToast;
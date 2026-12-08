/**
 * ESTADO GLOBAL DE LA APLICACIÓN (En memoria para experiencia fluida offline)
 * Alineado estrictamente con las 6 pantallas y 3 momentos del Diseño Instruccional.
 */
const appState = {
    currentScreen: 1,
    studentName: "",
    // Pantalla 2: Exploración
    selectedTopic: "La huerta",
    exploration: {
        quien: "",
        donde: "",
        quePaso: "",
        textoInicial: "" // Diagnóstico inicial
    },
    // Pantalla 3: Aprendizaje
    sceneOrder: [
        { id: 2, label: "Desarrollo", text: "De pronto, una gallina traviesa se metió entre las matas de yuca y empezó a escarbar la tierra." },
        { id: 3, label: "Cierre", text: "Al final, mi abuelo y yo la llevamos de vuelta al corral y regamos las plantas con agua fresca." },
        { id: 1, label: "Inicio", text: "Una mañana soleada, fui con mi abuelo a revisar la huerta detrás de nuestra casa." }
    ],
    scenesSolved: false,
    punctuationFixed: false,
    // Pantalla 4 y 5: Escritura y Revisión
    storyTitle: "Una historia de mi comunidad",
    storyParts: {
        inicio: "",
        desarrollo: "",
        cierre: ""
    },
    draftSaved: null,
    finalVersion: null,
    teacherFeedback: "¡Vas muy bien! Recuerda revisar que cada oración empiece con mayúscula y termine con un punto.",
    checklist: {
        seEntiende: false,
        tieneOrden: false,
        separePalabras: false,
        mayusculasPuntos: false
    },
    // Pantalla 6: Portafolio
    reflection: "",
    // Evaluación docente
    rubric: {
        tema: "Pendiente",
        organizacion: "Pendiente",
        claridad: "Pendiente",
        convenciones: "Pendiente",
        revision: "Pendiente"
    }
};

// Temas contextuales del entorno rural (Pantalla 2)
const ruralTopics = [
    { id: "La huerta", icon: "fa-carrot", color: "bg-orange-100 text-orange-700 border-orange-300", desc: "Cultivos, yuca, maíz y plantas" },
    { id: "Los animales", icon: "fa-cow", color: "bg-amber-100 text-amber-800 border-amber-300", desc: "Gallinas, vacas, perros y pájaros" },
    { id: "Mi escuela", icon: "fa-school", color: "bg-sky-100 text-sky-700 border-sky-300", desc: "Amigos, juegos y profes en Aguaestrada" },
    { id: "El camino", icon: "fa-road", color: "bg-emerald-100 text-emerald-700 border-emerald-300", desc: "Arroyos, árboles y paseos veredales" },
    { id: "Otra experiencia", icon: "fa-sun", color: "bg-purple-100 text-purple-700 border-purple-300", desc: "Mi familia, fiestas o aventuras" }
];

// Efecto de sonido suave con Tone.js (sin archivos externos)
function playFeedbackSound(type = 'success') {
    try {
        if (typeof Tone !== 'undefined') {
            const synth = new Tone.Synth().toDestination();
            if (type === 'success') {
                synth.triggerAttackRelease("C5", "16n");
                setTimeout(() => synth.triggerAttackRelease("E5", "16n"), 90);
            } else if (type === 'click') {
                synth.triggerAttackRelease("G4", "32n");
            }
        }
    } catch (e) {
        // Silenciar si el navegador bloquea audio sin interacción previa
    }
}

// Mostrar mensaje amigable en pantalla (Reemplaza alert)
function showToast(message, iconClass = "fa-star") {
    const box = document.getElementById('toast-box');
    const msg = document.getElementById('toast-message');
    const icon = document.getElementById('toast-icon');
    msg.textContent = message;
    icon.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;
    box.classList.remove('hidden');
    setTimeout(() => {
        box.classList.add('hidden');
    }, 3500);
}

// Abrir/Cerrar modal docente
function toggleTeacherModal(show) {
    const modal = document.getElementById('teacher-modal');
    if (show) modal.classList.remove('hidden');
    else modal.classList.add('hidden');
}

function updateRubric(key, val) {
    appState.rubric[key] = val;
    showToast(`Criterio actualizado: ${val}`, "fa-check-circle");
}

// Navegación entre las 6 pantallas
function navigateTo(screenNum) {
    playFeedbackSound('click');
    appState.currentScreen = screenNum;

    // Actualizar barra inferior
    document.querySelectorAll('.nav-btn').forEach((btn, idx) => {
        if (idx + 1 === screenNum) {
            btn.classList.remove('text-slate-400');
            btn.classList.add('text-emerald-700', 'bg-emerald-50', 'font-bold');
        } else {
            btn.classList.add('text-slate-400');
            btn.classList.remove('text-emerald-700', 'bg-emerald-50', 'font-bold');
        }
    });

    // Actualizar barra de progreso didáctico
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');
    const stepLabel = document.getElementById('step-label');
    const stepSession = document.getElementById('step-session');

    if (screenNum === 1) {
        progressContainer.classList.add('hidden');
    } else {
        progressContainer.classList.remove('hidden');
        const mapInfo = {
            2: { pct: '20%', step: 'Pantalla 2 de 6', ses: 'Sesión 1: Exploro mi entorno (40 min)' },
            3: { pct: '40%', step: 'Pantalla 3 de 6', ses: 'Sesión 2: Aprendo a organizar (40 min)' },
            4: { pct: '60%', step: 'Pantalla 4 de 6', ses: 'Sesión 3: Escribo mi historia (40 min)' },
            5: { pct: '80%', step: 'Pantalla 5 de 6', ses: 'Sesión 3: Reviso y mejoro' },
            6: { pct: '100%', step: 'Pantalla 6 de 6', ses: 'Portafolio: Mis historias' }
        };
        progressBar.style.width = mapInfo[screenNum].pct;
        stepLabel.textContent = mapInfo[screenNum].step;
        stepSession.textContent = mapInfo[screenNum].ses;
    }

    renderScreen(screenNum);
    document.getElementById('screen-content').scrollTop = 0;
}

// Renderizado de cada una de las 6 pantallas del Wireframe
function renderScreen(num) {
    const container = document.getElementById('screen-content');
    
    if (num === 1) {
        // PANTALLA 1: INICIO
        container.innerHTML = `
            <div class="fade-in flex flex-col items-center text-center space-y-5 pt-2">
                <!-- Ilustración SVG Rural (Entorno Aguaestrada) -->
                <div class="w-full bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 rounded-3xl p-4 shadow-inner border border-emerald-200 relative overflow-hidden">
                    <svg viewBox="0 0 320 150" class="w-full h-36 mx-auto">
                        <!-- Sol -->
                        <circle cx="265" cy="35" r="22" fill="#FBBF24" />
                        <!-- Nubes -->
                        <path d="M40 35 Q50 20 65 30 Q80 20 90 35 Z" fill="#FFFFFF" opacity="0.9"/>
                        <!-- Montañas / Colinas -->
                        <path d="M0 110 Q80 55 170 110 Z" fill="#34D399" />
                        <path d="M120 110 Q220 45 320 110 Z" fill="#10B981" />
                        <!-- Suelo del campo -->
                        <rect x="0" y="105" width="320" height="45" fill="#65A30D" />
                        <!-- Camino -->
                        <path d="M135 150 Q155 125 145 105 L165 105 Q180 125 175 150 Z" fill="#FDE68A" />
                        <!-- Casita rural -->
                        <rect x="65" y="78" width="42" height="30" fill="#FEF3C7" rx="2"/>
                        <polygon points="60,78 86,58 112,78" fill="#DC2626"/>
                        <rect x="80" y="90" width="12" height="18" fill="#92400E"/>
                        <!-- Árbol -->
                        <rect x="225" y="82" width="8" height="26" fill="#78350F"/>
                        <circle cx="229" cy="72" r="18" fill="#15803D"/>
                    </svg>
                    <span class="inline-block bg-white/90 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                        <i class="fa-solid fa-location-dot text-amber-500 mr-1"></i> Corregimiento de Aguaestrada
                    </span>
                </div>

                <div>
                    <h2 class="text-3xl font-bold text-emerald-900 tracking-tight">Escribo mi Campo</h2>
                    <p class="text-base font-semibold text-amber-700 mt-1 italic">
                        "Tus experiencias pueden convertirse en historias"
                    </p>
                </div>

                <p class="text-sm text-slate-600 leading-relaxed bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    ¡Hola! Aquí aprenderás paso a paso a contar las aventuras de tu familia, los animales, la huerta y tu escuela en un relato claro y bonito.
                </p>

                <!-- Campo opcional para personalizar el nombre del niño -->
                <div class="w-full bg-white p-3.5 rounded-2xl border border-slate-200 text-left">
                    <label class="block text-xs font-bold text-slate-700 mb-1">¿Cómo te llamas? (Para guardar tus cuentos)</label>
                    <input type="text" id="input-student-name" value="${appState.studentName}" 
                        onchange="appState.studentName = this.value"
                        placeholder="Escribe tu nombre aquí..." 
                        class="w-full px-3 py-2 rounded-xl border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm">
                </div>

                <!-- Botones principales del Wireframe Pantalla 1 -->
                <div class="w-full space-y-3 pt-1">
                    <button onclick="navigateTo(2)" class="btn-bounce w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-3 text-base transition">
                        <i class="fa-solid fa-play text-amber-300"></i>
                        <span>Comenzar mi ruta</span>
                    </button>

                    <button onclick="navigateTo(6)" class="btn-bounce w-full bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold py-3.5 px-6 rounded-2xl shadow-md flex items-center justify-center gap-3 text-base transition">
                        <i class="fa-solid fa-folder-open"></i>
                        <span>Mis historias</span>
                    </button>
                </div>
            </div>
        `;
    } 
    else if (num === 2) {
        // PANTALLA 2: EXPLORO MI ENTORNO (Momento 1 - Sesión 1)
        const topicCards = ruralTopics.map(t => {
            const isSelected = appState.selectedTopic === t.id;
            return `
                <button onclick="selectTopic('${t.id}')" class="p-3 rounded-2xl border-2 text-left transition flex items-center gap-3 ${isSelected ? 'border-emerald-600 bg-emerald-50 shadow-sm' : 'border-slate-200 bg-white hover:border-emerald-300'}">
                    <div class="w-10 h-10 rounded-xl ${t.color} flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid ${t.icon}"></i>
                    </div>
                    <div class="min-w-0">
                        <div class="font-bold text-sm text-slate-800 truncate">${t.id}</div>
                        <div class="text-[11px] text-slate-500 truncate">${t.desc}</div>
                    </div>
                    ${isSelected ? '<i class="fa-solid fa-circle-check text-emerald-600 ml-auto text-lg"></i>' : ''}
                </button>
            `;
        }).join('');

        container.innerHTML = `
            <div class="fade-in space-y-4">
                <div class="bg-emerald-100/70 p-3.5 rounded-2xl border border-emerald-200">
                    <h2 class="text-xl font-bold text-emerald-900">¿Qué quiero contar?</h2>
                    <p class="text-xs text-emerald-800 mt-0.5">Elige una imagen o recuerda una experiencia de tu comunidad.</p>
                </div>

                <!-- Opciones ilustradas -->
                <div class="grid grid-cols-1 gap-2">
                    ${topicCards}
                </div>

                <!-- Preguntas orientadoras -->
                <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
                    <h3 class="font-bold text-sm text-amber-800 flex items-center gap-2">
                        <i class="fa-solid fa-lightbulb text-amber-500"></i> Organiza tus primeras ideas:
                    </h3>
                    
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">1. ¿Quién estaba contigo?</label>
                        <input type="text" id="exp-quien" value="${appState.exploration.quien}" placeholder="Ej: Mi abuelo, mi perro Toby y yo..." class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:outline-none">
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">2. ¿Dónde ocurrió?</label>
                        <input type="text" id="exp-donde" value="${appState.exploration.donde}" placeholder="Ej: En la huerta cerca del arroyo..." class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:outline-none">
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">3. ¿Qué pasó? (Actividad diagnóstica inicial)</label>
                        <textarea id="exp-quepaso" rows="3" placeholder="Cuenta brevemente qué sucedió ese día..." class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:outline-none">${appState.exploration.quePaso}</textarea>
                    </div>
                </div>

                <button onclick="saveExploration()" class="btn-bounce w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition">
                    <i class="fa-solid fa-floppy-disk"></i>
                    <span>Guardar mis ideas</span>
                </button>
            </div>
        `;
    }
    else if (num === 3) {
        // PANTALLA 3: APRENDO A ORGANIZAR (Momento 2 - Sesión 2)
        const scenesHtml = appState.sceneOrder.map((scene, index) => `
            <div class="bg-white p-3 rounded-2xl border-2 ${appState.scenesSolved ? 'border-emerald-500 bg-emerald-50/40' : 'border-amber-200'} flex items-center gap-2.5 shadow-xs">
                <span class="w-7 h-7 rounded-full bg-amber-400 text-emerald-950 font-bold text-xs flex items-center justify-center shrink-0">
                    ${index + 1}
                </span>
                <p class="text-xs text-slate-700 flex-1 leading-snug">${scene.text}</p>
                <div class="flex flex-col gap-1 shrink-0">
                    <button onclick="moveScene(${index}, -1)" ${index === 0 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 disabled:opacity-30 text-slate-700 flex items-center justify-center">
                        <i class="fa-solid fa-chevron-up text-xs"></i>
                    </button>
                    <button onclick="moveScene(${index}, 1)" ${index === 2 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 disabled:opacity-30 text-slate-700 flex items-center justify-center">
                        <i class="fa-solid fa-chevron-down text-xs"></i>
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="fade-in space-y-4">
                <div class="bg-amber-100/80 p-3.5 rounded-2xl border border-amber-300">
                    <h2 class="text-xl font-bold text-amber-950">Una historia tiene un orden</h2>
                    <p class="text-xs text-amber-900 mt-0.5">Toda historia bien contada tiene tres momentos importantes.</p>
                </div>

                <!-- Tarjetas de estructura narrativa -->
                <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="bg-sky-50 border border-sky-200 p-2.5 rounded-2xl">
                        <span class="text-sky-700 font-bold text-xs block mb-1">1. Inicio</span>
                        <p class="text-[11px] text-slate-600 leading-tight">¿Quién aparece y dónde está?</p>
                    </div>
                    <div class="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl">
                        <span class="text-amber-700 font-bold text-xs block mb-1">2. Desarrollo</span>
                        <p class="text-[11px] text-slate-600 leading-tight">¿Qué ocurrió después?</p>
                    </div>
                    <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-2xl">
                        <span class="text-emerald-700 font-bold text-xs block mb-1">3. Cierre</span>
                        <p class="text-[11px] text-slate-600 leading-tight">¿Cómo terminó la historia?</p>
                    </div>
                </div>

                <!-- Actividad 1: Leer un ejemplo -->
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
                    <div class="flex justify-between items-center mb-2">
                        <h3 class="font-bold text-sm text-emerald-900"><i class="fa-solid fa-book-open text-emerald-600 mr-1"></i> Actividad 1: Relato modelo</h3>
                        <button onclick="toggleExampleStory()" class="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg">Leer ejemplo</button>
                    </div>
                    <div id="example-story-box" class="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p><strong class="text-sky-700">[Inicio]</strong> El sábado temprano fui con mi mamá a recoger mangos cerca de la quebrada.</p>
                        <p><strong class="text-amber-700">[Desarrollo]</strong> De repente, vimos una iguana verde subida en una rama alta. Nos quedamos muy quietos para no asustarla.</p>
                        <p><strong class="text-emerald-700">[Cierre]</strong> Al final, llenamos la canasta de mangos dulces y regresamos felices a casa.</p>
                    </div>
                </div>

                <!-- Actividad 2: Ordenar tres escenas -->
                <div class="space-y-2">
                    <h3 class="font-bold text-sm text-emerald-900"><i class="fa-solid fa-arrow-down-1-9 text-amber-500 mr-1"></i> Actividad 2: Ordena las tres escenas</h3>
                    <p class="text-xs text-slate-600">Usa las flechas para poner primero el <strong>Inicio</strong>, luego el <strong>Desarrollo</strong> y al final el <strong>Cierre</strong>.</p>
                    <div class="space-y-2">
                        ${scenesHtml}
                    </div>
                    <button onclick="checkScenesOrder()" class="w-full bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold py-2.5 rounded-xl text-xs shadow-xs transition">
                        Comprobar el orden de las escenas
                    </button>
                </div>

                <!-- Ejercicio breve de convenciones básicas -->
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                    <h3 class="font-bold text-sm text-emerald-900"><i class="fa-solid fa-spell-check text-emerald-600 mr-1"></i> Actividad 3: Detective de palabras</h3>
                    <p class="text-xs text-slate-600">Esta oración tiene palabras pegadas y le falta mayúscula y punto. Toca el botón para arreglarla:</p>
                    <div id="punctuation-box" class="p-2.5 rounded-xl text-xs font-medium ${appState.punctuationFixed ? 'bg-emerald-50 text-emerald-900 border border-emerald-300' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
                        ${appState.punctuationFixed 
                            ? '✅ "El caballo blanco corre por el camino." (¡Mayúscula inicial, palabras separadas y punto final!)' 
                            : '❌ "el caballoblanco corre por elcamino"'}
                    </div>
                    ${!appState.punctuationFixed ? `
                        <button onclick="fixPunctuationExercise()" class="w-full bg-sky-600 text-white font-bold py-2 rounded-xl text-xs">
                            Separar palabras, poner mayúscula y punto
                        </button>
                    ` : ''}
                </div>

                <button onclick="navigateTo(4)" class="btn-bounce w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition">
                    <span>¡Listo! Ir a escribir mi historia</span>
                    <i class="fa-solid fa-arrow-right"></i>
                </button>
            </div>
        `;
    }
    else if (num === 4) {
        // PANTALLA 4: ESCRIBO MI HISTORIA (Momento 3 - Sesión 3)
        const totalSentences = countSentences();
        container.innerHTML = `
            <div class="fade-in space-y-4">
                <div class="bg-emerald-100/80 p-3.5 rounded-2xl border border-emerald-200 flex justify-between items-center">
                    <div>
                        <h2 class="text-xl font-bold text-emerald-900">Mi historia del campo</h2>
                        <p class="text-xs text-emerald-800">Meta: escribe entre <strong>6 y 8 oraciones</strong> en total.</p>
                    </div>
                    <div class="bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-center">
                        <span id="sentence-counter" class="text-base font-bold ${totalSentences >= 6 && totalSentences <= 8 ? 'text-emerald-600' : 'text-amber-600'}">${totalSentences}</span>
                        <span class="block text-[10px] text-slate-500">oraciones</span>
                    </div>
                </div>

                <!-- Recordatorio de sus ideas de la Pantalla 2 -->
                ${appState.exploration.quien || appState.exploration.donde ? `
                    <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                        <i class="fa-solid fa-note-sticky text-amber-500 mt-0.5"></i>
                        <div>
                            <strong>Tus ideas guardadas:</strong> Tema: ${appState.selectedTopic}. 
                            ${appState.exploration.quien ? `Personajes: ${appState.exploration.quien}.` : ''} 
                            ${appState.exploration.donde ? `Lugar: ${appState.exploration.donde}.` : ''}
                        </div>
                    </div>
                ` : ''}

                <!-- Título del relato -->
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Título de tu relato:</label>
                        <input type="text" id="story-title" value="${appState.storyTitle}" oninput="appState.storyTitle = this.value" class="w-full px-3 py-2 text-sm font-bold text-emerald-900 rounded-xl border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>

                    <!-- Área guiada: Al principio... -->
                    <div>
                        <label class="block text-xs font-bold text-sky-800 mb-1">1. Inicio (2 a 3 oraciones):</label>
                        <textarea id="story-inicio" rows="3" oninput="updateStoryPart('inicio', this.value)" placeholder="Al principio..." class="w-full px-3 py-2 text-sm rounded-xl border border-sky-200 bg-sky-50/30 focus:bg-white focus:border-sky-500 focus:outline-none">${appState.storyParts.inicio}</textarea>
                    </div>

                    <!-- Área guiada: Después... -->
                    <div>
                        <label class="block text-xs font-bold text-amber-800 mb-1">2. Desarrollo (2 a 3 oraciones):</label>
                        <textarea id="story-desarrollo" rows="3" oninput="updateStoryPart('desarrollo', this.value)" placeholder="Después..." class="w-full px-3 py-2 text-sm rounded-xl border border-amber-200 bg-amber-50/30 focus:bg-white focus:border-amber-500 focus:outline-none">${appState.storyParts.desarrollo}</textarea>
                    </div>

                    <!-- Área guiada: Al final... -->
                    <div>
                        <label class="block text-xs font-bold text-emerald-800 mb-1">3. Cierre (2 oraciones):</label>
                        <textarea id="story-cierre" rows="2" oninput="updateStoryPart('cierre', this.value)" placeholder="Al final..." class="w-full px-3 py-2 text-sm rounded-xl border border-emerald-200 bg-emerald-50/30 focus:bg-white focus:border-emerald-500 focus:outline-none">${appState.storyParts.cierre}</textarea>
                    </div>
                </div>

                <!-- Botones del Wireframe Pantalla 4 -->
                <div class="grid grid-cols-2 gap-3">
                    <button onclick="saveDraft()" class="btn-bounce bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold py-3.5 px-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 text-xs transition">
                        <i class="fa-solid fa-bookmark"></i>
                        <span>Guardar borrador</span>
                    </button>
                    <button onclick="goToReview()" class="btn-bounce bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md flex items-center justify-center gap-2 text-xs transition">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <span>Revisar mi texto</span>
                    </button>
                </div>
            </div>
        `;
    }
    else if (num === 5) {
        // PANTALLA 5: REVISO Y MEJORO (Autorregulación y Retroalimentación)
        const fullText = getFullStoryText();
        const autoAnalysis = analyzeStoryQuality(fullText);

        container.innerHTML = `
            <div class="fade-in space-y-4">
                <div class="bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
                    <h2 class="text-xl font-bold text-sky-950">Mi texto puede mejorar</h2>
                    <p class="text-xs text-sky-900 mt-0.5">Lee tu relato con calma y marca cada pregunta de revisión.</p>
                </div>

                <!-- Vista previa del relato escrito -->
                <div class="bg-white p-4 rounded-2xl border-2 border-emerald-200 shadow-xs space-y-2">
                    <h3 class="font-bold text-base text-emerald-900 text-center">"${appState.storyTitle || 'Una historia de mi comunidad'}"</h3>
                    <p class="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-amber-50/40 p-3 rounded-xl border border-amber-100">
                        ${fullText || 'Aún no has escrito tu historia. Vuelve al paso anterior para redactarla.'}
                    </p>
                    <!-- Retroalimentación automática formativa -->
                    <div class="bg-emerald-50 p-2.5 rounded-xl text-xs text-emerald-900 flex items-start gap-2">
                        <i class="fa-solid fa-wand-magic-sparkles text-emerald-600 mt-0.5"></i>
                        <div>${autoAnalysis}</div>
                    </div>
                </div>

                <!-- Lista de revisión del estudiante -->
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                    <h4 class="font-bold text-xs uppercase tracking-wider text-slate-500">Lista de revisión</h4>
                    
                    <label class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-slate-100">
                        <input type="checkbox" ${appState.checklist.seEntiende ? 'checked' : ''} onchange="appState.checklist.seEntiende = this.checked" class="w-5 h-5 accent-emerald-600 rounded">
                        <span class="text-xs font-medium text-slate-700">¿Se entiende lo que ocurrió?</span>
                    </label>

                    <label class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-slate-100">
                        <input type="checkbox" ${appState.checklist.tieneOrden ? 'checked' : ''} onchange="appState.checklist.tieneOrden = this.checked" class="w-5 h-5 accent-emerald-600 rounded">
                        <span class="text-xs font-medium text-slate-700">¿Tiene inicio, desarrollo y cierre?</span>
                    </label>

                    <label class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-slate-100">
                        <input type="checkbox" ${appState.checklist.separePalabras ? 'checked' : ''} onchange="appState.checklist.separePalabras = this.checked" class="w-5 h-5 accent-emerald-600 rounded">
                        <span class="text-xs font-medium text-slate-700">¿Separé bien todas las palabras?</span>
                    </label>

                    <label class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-slate-100">
                        <input type="checkbox" ${appState.checklist.mayusculasPuntos ? 'checked' : ''} onchange="appState.checklist.mayusculasPuntos = this.checked" class="w-5 h-5 accent-emerald-600 rounded">
                        <span class="text-xs font-medium text-slate-700">¿Utilicé mayúsculas al iniciar y puntos al final?</span>
                    </label>
                </div>

                <!-- Espacio para orientaciones del docente -->
                <div class="bg-amber-50 p-3.5 rounded-2xl border border-amber-300 space-y-1.5">
                    <label class="block text-xs font-bold text-amber-900">
                        <i class="fa-solid fa-chalkboard-user mr-1"></i> Orientaciones del docente o compañero:
                    </label>
                    <textarea rows="2" onchange="appState.teacherFeedback = this.value" class="w-full px-3 py-2 text-xs rounded-xl border border-amber-200 bg-white focus:outline-none">${appState.teacherFeedback}</textarea>
                </div>

                <!-- Botones del Wireframe Pantalla 5 -->
                <div class="grid grid-cols-2 gap-3">
                    <button onclick="navigateTo(4)" class="btn-bounce bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs transition">
                        <i class="fa-solid fa-rotate-left"></i>
                        <span>Volver y corregir</span>
                    </button>
                    <button onclick="saveFinalVersion()" class="btn-bounce bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-3 rounded-2xl shadow-md flex items-center justify-center gap-2 text-xs transition">
                        <i class="fa-solid fa-award"></i>
                        <span>Guardar versión final</span>
                    </button>
                </div>
            </div>
        `;
    }
    else if (num === 6) {
        // PANTALLA 6: MI PORTAFOLIO (Evidencia de aprendizaje y Metacognición)
        const currentText = getFullStoryText();
        container.innerHTML = `
            <div class="fade-in space-y-4">
                <div class="bg-amber-100/90 p-3.5 rounded-2xl border border-amber-300 flex items-center justify-between">
                    <div>
                        <h2 class="text-xl font-bold text-emerald-950">Mis historias</h2>
                        <p class="text-xs text-emerald-900">Portafolio digital de ${appState.studentName || 'Estudiante de 3.º'}</p>
                    </div>
                    <span class="w-10 h-10 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center text-lg shadow-xs">
                        <i class="fa-solid fa-trophy"></i>
                    </span>
                </div>

                <!-- Comparación Primer Borrador vs Versión Final -->
                <div class="space-y-3">
                    <div class="bg-white p-3.5 rounded-2xl border border-slate-200">
                        <span class="inline-block bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-1.5">
                            1. Primer borrador
                        </span>
                        <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                            ${appState.draftSaved || 'Aún no has guardado un primer borrador en el paso "Escribo".'}
                        </p>
                    </div>

                    <div class="bg-emerald-50/70 p-3.5 rounded-2xl border-2 border-emerald-400">
                        <div class="flex justify-between items-center mb-1.5">
                            <span class="inline-block bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                                2. Versión final mejorada
                            </span>
                            <span class="text-[11px] font-bold text-emerald-800">${appState.selectedTopic}</span>
                        </div>
                        <h4 class="font-bold text-sm text-emerald-950 mb-1">"${appState.storyTitle}"</h4>
                        <p class="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                            ${appState.finalVersion || currentText || 'Completa la revisión en el paso anterior para guardar tu versión final aquí.'}
                        </p>
                    </div>
                </div>

                <!-- Pregunta de reflexión metacognitiva -->
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                    <label class="block text-xs font-bold text-emerald-900">
                        <i class="fa-solid fa-comment-dots text-amber-500 mr-1"></i> ¿Qué mejoré en mi historia?
                    </label>
                    <textarea rows="2" onchange="appState.reflection = this.value" placeholder="Ej: Separé las palabras que estaban pegadas y puse punto al final de cada oración..." class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-emerald-500 focus:outline-none">${appState.reflection}</textarea>
                </div>

                <!-- Botón para exportar/copiar evidencia del portafolio -->
                <button onclick="copyPortfolioEvidence()" class="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition">
                    <i class="fa-solid fa-copy"></i>
                    <span>Copiar mi portafolio para compartir</span>
                </button>

                <button onclick="navigateTo(1)" class="btn-bounce w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 rounded-2xl shadow-md flex items-center justify-center gap-2 text-sm transition">
                    <i class="fa-solid fa-house"></i>
                    <span>Volver al inicio</span>
                </button>
            </div>
        `;
    }
}

// --- FUNCIONES DE INTERACCIÓN PEDAGÓGICA ---

function selectTopic(topicId) {
    playFeedbackSound('click');
    appState.selectedTopic = topicId;
    renderScreen(2);
}

function saveExploration() {
    const quien = document.getElementById('exp-quien').value.trim();
    const donde = document.getElementById('exp-donde').value.trim();
    const quePaso = document.getElementById('exp-quepaso').value.trim();

    appState.exploration.quien = quien;
    appState.exploration.donde = donde;
    appState.exploration.quePaso = quePaso;

    if (!quien && !donde && !quePaso) {
        showToast("Escribe al menos una idea antes de continuar.", "fa-circle-info");
        return;
    }

    playFeedbackSound('success');
    showToast("¡Ideas guardadas! Ahora aprendamos a ordenar la historia.", "fa-check-circle");
    setTimeout(() => navigateTo(3), 900);
}

function toggleExampleStory() {
    const box = document.getElementById('example-story-box');
    box.classList.toggle('hidden');
}

function moveScene(index, direction) {
    playFeedbackSound('click');
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= appState.sceneOrder.length) return;
    const temp = appState.sceneOrder[index];
    appState.sceneOrder[index] = appState.sceneOrder[newIndex];
    appState.sceneOrder[newIndex] = temp;
    appState.scenesSolved = false;
    renderScreen(3);
}

function checkScenesOrder() {
    const isCorrect = appState.sceneOrder[0].id === 1 && 
                      appState.sceneOrder[1].id === 2 && 
                      appState.sceneOrder[2].id === 3;
    if (isCorrect) {
        appState.scenesSolved = true;
        playFeedbackSound('success');
        showToast("¡Excelente! Ordenaste Inicio, Desarrollo y Cierre.", "fa-award");
        renderScreen(3);
    } else {
        showToast("Revisa de nuevo: ¿Qué pasó primero y cómo terminó?", "fa-lightbulb");
    }
}

function fixPunctuationExercise() {
    appState.punctuationFixed = true;
    playFeedbackSound('success');
    showToast("¡Muy bien! Así se separan las palabras y se usa el punto.", "fa-star");
    renderScreen(3);
}

function updateStoryPart(part, value) {
    appState.storyParts[part] = value;
    const counter = document.getElementById('sentence-counter');
    if (counter) {
        const count = countSentences();
        counter.textContent = count;
        counter.className = `text-base font-bold ${count >= 6 && count <= 8 ? 'text-emerald-600' : 'text-amber-600'}`;
    }
}

function getFullStoryText() {
    const parts = [
        appState.storyParts.inicio.trim(),
        appState.storyParts.desarrollo.trim(),
        appState.storyParts.cierre.trim()
    ].filter(Boolean);
    return parts.join("\n\n");
}

function countSentences() {
    const full = getFullStoryText();
    if (!full) return 0;
    const sentences = full.split(/[.!?]+|\n+/).map(s => s.trim()).filter(s => s.length > 2);
    return sentences.length;
}

function saveDraft() {
    const text = getFullStoryText();
    if (!text) {
        showToast("Escribe primero algunas oraciones para guardar tu borrador.", "fa-pen");
        return;
    }
    appState.draftSaved = text;
    playFeedbackSound('success');
    showToast("¡Primer borrador guardado en tu portafolio!", "fa-bookmark");
}

function goToReview() {
    const text = getFullStoryText();
    if (!text) {
        showToast("Escribe tu historia antes de pasar a revisarla.", "fa-pen");
        return;
    }
    if (!appState.draftSaved) {
        appState.draftSaved = text;
    }
    navigateTo(5);
}

function analyzeStoryQuality(text) {
    if (!text) return "Escribe tu relato para recibir sugerencias de mejora.";
    const count = countSentences();
    const startsWithCap = /^[A-ZÁÉÍÓÚÑ]/.test(text.trim());
    const endsWithDot = /[.!?]$/.test(text.trim());

    let tips = [];
    if (count < 6) {
        tips.push(`Tienes <strong>${count} oraciones</strong>. Intenta agregar ${6 - count} más para llegar a la meta de 6 a 8 oraciones.`);
    } else if (count > 8) {
        tips.push(`Tienes <strong>${count} oraciones</strong>. ¡Escribiste mucho! Revisa que todas sean claras.`);
    } else {
        tips.push(`¡Genial! Tu relato tiene <strong>${count} oraciones</strong>, justo entre 6 y 8.`);
    }

    if (!startsWithCap) tips.push("Recuerda empezar con <strong>letra mayúscula</strong>.");
    if (!endsWithDot) tips.push("No olvides poner un <strong>punto final</strong> al terminar.");

    return tips.join(" ");
}

function saveFinalVersion() {
    const text = getFullStoryText();
    if (!text) {
        showToast("No hay texto para guardar.", "fa-circle-exclamation");
        return;
    }
    appState.finalVersion = text;
    playFeedbackSound('success');
    showToast("¡Felicitaciones! Tu versión final está en el portafolio.", "fa-trophy");
    setTimeout(() => navigateTo(6), 900);
}

// Copia segura al portapapeles usando document.execCommand('copy')
function copyPortfolioEvidence() {
    const summary = `PORTAFOLIO DIGITAL - ESCRIBO MI CAMPO\n` +
        `Estudiante: ${appState.studentName || 'Estudiante de 3.º Primaria'}\n` +
        `Tema rural: ${appState.selectedTopic}\n` +
        `Título: ${appState.storyTitle}\n\n` +
        `--- PRIMER BORRADOR ---\n${appState.draftSaved || 'Sin borrador'}\n\n` +
        `--- VERSIÓN FINAL ---\n${appState.finalVersion || getFullStoryText()}\n\n` +
        `--- REFLEXIÓN ---\n${appState.reflection || 'Sin reflexión registrada'}`;

    const tempArea = document.createElement('textarea');
    tempArea.value = summary;
    document.body.appendChild(tempArea);
    tempArea.select();
    try {
        document.execCommand('copy');
        playFeedbackSound('success');
        showToast("¡Portafolio copiado! Ya puedes pegarlo en tu entrega.", "fa-check");
    } catch (err) {
        showToast("No se pudo copiar automáticamente.", "fa-circle-info");
    }
    document.body.removeChild(tempArea);
}

// Inicializar aplicación en la Pantalla 1 al cargar la ventana
window.onload = function () {
    navigateTo(1);
};
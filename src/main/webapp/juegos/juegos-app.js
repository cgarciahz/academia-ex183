/**
 * Motor interactivo de Aventura EX183
 * - Persiste progreso en el backend Java EE 8 (/api/study/*) cuando JBoss está activo
 * - Mantiene respaldo automático en localStorage para funcionar 100% offline/local
 */
(function () {
    "use strict";

    const STORAGE_KEY_PREFIX = "ex183_aventura_state_v2_";
    const USER_STORAGE_KEY = "ex183_active_user_v1";
    const API_BASE = "api/study";
    const DATA = window.EX183_DATA;

    let currentUser = "";
    let hasSelectedUser = false;
    let state = createDefaultState();
    let backendOnline = false;
    let soundEnabled = true;
    let audioCtx = null;

    // Estado interno de juegos
    let memoryState = { cards: [], flipped: [], matchedPairs: 0, totalPairs: 6, moves: 0, locked: false };
    let builderState = { list: [], index: 0, slots: [], checked: false };
    let quizState = { list: [], index: 0, combo: 1, answered: false };
    let examState = { questions: [], index: 0, answers: [], answered: false };
    let codeLabs = [];
    let activeCodeLab = null;
    let jmsPollTimer = null;
    let lastCapacityInfo = null;
    let existingUserKeys = new Set();

    function createDefaultState() {
        return {
            baselineScore: DATA.baselineScore,
            passingScore: DATA.passingScore,
            maxScore: DATA.maxScore,
            xp: 0,
            stars: 0,
            streak: 0,
            bestStreak: 0,
            gamesCompleted: 0,
            domains: DATA.domains.map(d => ({
                id: d.id,
                name: d.name,
                initialExamScore: d.initialExamScore,
                practiceAttempts: 0,
                practiceCorrect: 0,
                lastSimScore: d.initialExamScore,
                hasSimScore: false,
                weight: d.weight
            })),
            examHistory: []
        };
    }

    // --- Audio alegre sintetizado (Web Audio API, sin archivos externos) ---
    function playTone(type) {
        if (!soundEnabled) return;
        try {
            if (!audioCtx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                audioCtx = new Ctx();
            }
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            if (type === "ok") {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.setValueAtTime(659.25, now + 0.08);
                osc.frequency.setValueAtTime(783.99, now + 0.16);
                gain.gain.setValueAtTime(0.14, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
                osc.start(now);
                osc.stop(now + 0.35);
            } else if (type === "err") {
                osc.type = "sine";
                osc.frequency.setValueAtTime(280, now);
                osc.frequency.setValueAtTime(210, now + 0.12);
                gain.gain.setValueAtTime(0.14, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                osc.start(now);
                osc.stop(now + 0.3);
            } else if (type === "win") {
                osc.type = "triangle";
                [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                    osc.frequency.setValueAtTime(f, now + i * 0.09);
                });
                gain.gain.setValueAtTime(0.16, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
                osc.start(now);
                osc.stop(now + 0.54);
            } else {
                osc.type = "sine";
                osc.frequency.setValueAtTime(440, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.09);
            }
        } catch (e) {
            // Ignorar si el navegador bloquea audio
        }
    }

    // --- Cálculo de dominio y preparación ---
    function getDomainMastery(d) {
        if (typeof d.currentMastery === "number") {
            return d.currentMastery;
        }
        if (d.hasSimScore && d.practiceAttempts > 0) {
            const pct = Math.round((d.practiceCorrect * 100) / d.practiceAttempts);
            return Math.round(d.lastSimScore * 0.65 + pct * 0.35);
        }
        if (d.hasSimScore) return d.lastSimScore;
        if (d.practiceAttempts > 0) {
            const pct = Math.round((d.practiceCorrect * 100) / d.practiceAttempts);
            const conf = Math.min(1.0, d.practiceAttempts / 8.0);
            return Math.round(d.initialExamScore * (1 - conf) + pct * conf);
        }
        return d.initialExamScore;
    }

    function getEstimatedScore() {
        let weighted = 0;
        let totalW = 0;
        state.domains.forEach(d => {
            weighted += (getDomainMastery(d) / 100) * d.weight;
            totalW += d.weight;
        });
        return totalW ? Math.round((weighted / totalW) * DATA.maxScore) : DATA.baselineScore;
    }

    function getReadinessInfo() {
        const est = getEstimatedScore();
        const weak = state.domains.filter(d => getDomainMastery(d) < 70).map(d => d.name);
        if (est >= 225 && weak.length === 0) {
            return {
                level: "READY",
                pillText: "🟢 ¡Listo para aprobar el EX183!",
                pillClass: "pill-ready",
                message: "¡Increíble! Superas los 225/300 y dominas todas las islas. Ya puedes agendar tu examen con confianza."
            };
        }
        if (est >= DATA.passingScore) {
            return {
                level: "ALMOST_READY",
                pillText: "🟡 ¡Casi listo! Ya superas 210",
                pillClass: "pill-almost",
                message: weak.length
                    ? "Ya pasas el mínimo de 210, pero refuerza: " + weak.join(", ") + " para ir con margen seguro."
                    : "Ya pasas 210/300. Haz un simulacro más buscando 225+ para asegurar el pase."
            };
        }
        return {
            level: "NEEDS_PRACTICE",
            pillText: "🔴 Aún falta practicar",
            pillClass: "pill-critical",
            message: "Enfócate primero en tus islas rojas: " + (weak.slice(0, 4).join(", ") || "JPA Mapping, JPA Query y CDI") + "."
        };
    }

    // --- Persistencia dual por usuario: Java EE 8 API + localStorage ---
    function getUserStorageKey() {
        return STORAGE_KEY_PREFIX + currentUser.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    }

    function saveLocal() {
        try {
            localStorage.setItem(USER_STORAGE_KEY, currentUser);
            localStorage.setItem(getUserStorageKey(), JSON.stringify(state));
        } catch (e) { /* noop */ }
    }

    function loadLocal() {
        try {
            const savedUser = localStorage.getItem(USER_STORAGE_KEY);
            if (savedUser && savedUser.trim()) {
                currentUser = savedUser.trim();
                hasSelectedUser = true;
            } else {
                currentUser = "";
                hasSelectedUser = false;
                state = createDefaultState();
                return;
            }
            const raw = localStorage.getItem(getUserStorageKey());
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.domains)) {
                    state = parsed;
                    return;
                }
            }
            state = createDefaultState();
        } catch (e) {
            state = createDefaultState();
        }
    }

    async function syncFromBackend() {
        if (window.location.protocol === "file:" || !hasSelectedUser || !currentUser) {
            updateBackendBadge(false);
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/state?user=${encodeURIComponent(currentUser)}`, { headers: { Accept: "application/json" } });
            if (!res.ok) throw new Error("HTTP " + res.status);
            const serverState = await res.json();
            if (serverState && Array.isArray(serverState.domains)) {
                if (serverState.username) currentUser = serverState.username;
                applyServerSnapshot(serverState);
                backendOnline = true;
                updateBackendBadge(true);
            }
        } catch (e) {
            backendOnline = false;
            updateBackendBadge(false);
        }
    }

    function applyServerSnapshot(snap) {
        state.xp = snap.xp || 0;
        state.stars = snap.stars || 0;
        state.streak = snap.streak || 0;
        state.bestStreak = snap.bestStreak || 0;
        state.gamesCompleted = snap.gamesCompleted || 0;
        if (Array.isArray(snap.domains)) {
            state.domains = snap.domains;
        }
        if (Array.isArray(snap.examHistory)) {
            state.examHistory = snap.examHistory;
        }
        saveLocal();
        renderAll();
    }

    function updateBackendBadge(online) {
        const badge = document.getElementById("backend-badge");
        if (!badge) return;
        badge.textContent = online ? "☕ Java EE 8 Conectado" : "💾 Modo Local";
        badge.className = "sync-badge " + (online ? "sync-java" : "sync-local");
    }

    async function recordAnswer(domainId, correct, xpEarned, mistakeDetail) {
        const d = state.domains.find(x => x.id === domainId);
        if (d) {
            d.practiceAttempts = (d.practiceAttempts || 0) + 1;
            if (correct) d.practiceCorrect = (d.practiceCorrect || 0) + 1;
            delete d.currentMastery;
        }
        if (correct) {
            state.xp += xpEarned || 15;
            state.streak += 1;
            if (state.streak > state.bestStreak) state.bestStreak = state.streak;
            if (state.streak % 3 === 0) state.stars += 1;
        } else {
            state.streak = 0;
        }
        saveLocal();
        renderHud();

        if (backendOnline) {
            try {
                const res = await fetch(API_BASE + "/answer", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        user: currentUser,
                        domainId,
                        correct,
                        xp: xpEarned || 15,
                        mistakeDetail: mistakeDetail || null
                    })
                });
                if (res.ok) {
                    applyServerSnapshot(await res.json());
                }
            } catch (e) { /* mantiene estado local */ }
        }
    }

    async function recordExam(estimatedScore, totalCorrect, totalQuestions, domainScores) {
        Object.keys(domainScores).forEach(id => {
            const d = state.domains.find(x => x.id === id);
            if (d) {
                d.lastSimScore = domainScores[id];
                d.hasSimScore = true;
                delete d.currentMastery;
            }
        });
        state.gamesCompleted += 1;
        state.xp += totalCorrect * 15;
        state.stars += estimatedScore >= DATA.passingScore ? 3 : 1;

        const now = new Date();
        const pad = n => String(n).padStart(2, "0");
        const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        state.examHistory.unshift({
            date: dateStr,
            estimatedScore,
            passed: estimatedScore >= DATA.passingScore,
            totalCorrect,
            totalQuestions
        });
        if (state.examHistory.length > 10) state.examHistory.pop();
        saveLocal();
        renderAll();

        if (backendOnline) {
            try {
                const res = await fetch(API_BASE + "/exam", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ user: currentUser, estimatedScore, totalCorrect, totalQuestions, domainScores })
                });
                if (res.ok) {
                    applyServerSnapshot(await res.json());
                }
            } catch (e) { /* mantiene estado local */ }
        }
    }

    async function resetAllProgress() {
        state = createDefaultState();
        saveLocal();
        if (backendOnline) {
            try {
                const res = await fetch(`${API_BASE}/reset?user=${encodeURIComponent(currentUser)}`, { method: "POST" });
                if (res.ok) {
                    applyServerSnapshot(await res.json());
                }
            } catch (e) { /* noop */ }
        }
        renderAll();
        sayJavi(`¡Listo ${currentUser}! Empezamos desde 0/300 en las 7 islas. ¡Vamos por 210+!`);
        announce("Progreso reiniciado a cero.");
    }

    // --- Mascota y accesibilidad ---
    function sayJavi(text) {
        const msg = document.getElementById("javi-message");
        const avatar = document.getElementById("javi-avatar");
        if (msg) msg.textContent = text;
        if (avatar) {
            avatar.classList.remove("bounce");
            void avatar.offsetWidth;
            avatar.classList.add("bounce");
        }
    }

    function announce(text) {
        const el = document.getElementById("sr-announcer");
        if (el) {
            el.textContent = "";
            setTimeout(() => { el.textContent = text; }, 40);
        }
    }

    function shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function getDomainMeta(id) {
        return DATA.domains.find(d => d.id === id) || { name: id, icon: "🏝️", tip: "" };
    }

    function isRescueDomain(id) {
        return id === "jpa-mapping" || id === "jpa-query" || id === "cdi" || id === "messaging";
    }

    // --- Renderizado HUD y Mapa ---
    function renderHud() {
        const est = getEstimatedScore();
        const userEl = document.getElementById("hud-username");
        if (userEl) userEl.textContent = currentUser || "Elegir usuario";
        document.getElementById("hud-score").textContent = est;
        document.getElementById("hud-xp").textContent = state.xp;
        document.getElementById("hud-stars").textContent = state.stars;
        document.getElementById("hud-streak").textContent = state.streak;
    }

    function renderMap() {
        const est = getEstimatedScore();
        const info = getReadinessInfo();

        const pill = document.getElementById("readiness-pill");
        pill.textContent = info.pillText;
        pill.className = "readiness-pill " + info.pillClass;

        document.getElementById("readiness-desc").textContent = info.message;
        document.getElementById("map-estimated-score").textContent = est;
        const pctWidth = Math.max(4, Math.min(100, Math.round((est / DATA.maxScore) * 100)));
        document.getElementById("meter-fill").style.width = pctWidth + "%";

        const grid = document.getElementById("islands-grid");
        grid.innerHTML = "";
        state.domains.forEach(d => {
            const meta = getDomainMeta(d.id);
            const mastery = getDomainMastery(d);
            const cls = mastery >= 80 ? "ready" : (mastery >= 60 ? "almost" : "critical");

            const card = document.createElement("article");
            card.className = `island-card status-${cls}`;
            card.innerHTML = `
                <div class="island-head">
                    <h3 class="island-title"><span aria-hidden="true">${meta.icon}</span> ${escapeHtml(d.name)}</h3>
                    <span class="island-pct pct-${cls}">${mastery}%</span>
                </div>
                <div class="island-bar" role="progressbar" aria-valuenow="${mastery}" aria-valuemin="0" aria-valuemax="100" aria-label="Dominio en ${escapeHtml(d.name)}">
                    <div class="island-bar-fill fill-${cls}" style="width: ${mastery}%;"></div>
                </div>
                <p class="island-meta">Examen real: ${d.initialExamScore}% · Prácticas: ${d.practiceCorrect || 0}/${d.practiceAttempts || 0}</p>
                <div class="island-actions">
                    <button type="button" class="island-btn" data-go-game="memory" data-domain="${d.id}">🃏 Parejas</button>
                    <button type="button" class="island-btn" data-go-game="builder" data-domain="${d.id}">🧩 Código</button>
                    <button type="button" class="island-btn" data-go-game="quiz" data-domain="${d.id}">⚡ Quiz</button>
                </div>
            `;
            grid.appendChild(card);
        });

        renderHistory();
    }

    function renderHistory() {
        const container = document.getElementById("history-container");
        if (!state.examHistory || state.examHistory.length === 0) {
            container.innerHTML = `<p class="empty-msg">Todavía no has hecho un simulacro. ¡Juega un par de rondas y pon a prueba si ya estás listo!</p>`;
            return;
        }
        const rows = state.examHistory.map(h => `
            <tr>
                <td>${escapeHtml(h.date)}</td>
                <td><strong>${h.estimatedScore} / 300</strong></td>
                <td>${h.totalCorrect} / ${h.totalQuestions}</td>
                <td><span class="${h.passed ? "badge-pass" : "badge-fail"}">${h.passed ? "✅ APROBADO" : "❌ NO PASS"}</span></td>
            </tr>
        `).join("");

        container.innerHTML = `
            <table class="history-table">
                <caption class="visually-hidden">Historial de simulacros EX183 realizados</caption>
                <thead>
                    <tr>
                        <th scope="col">Fecha</th>
                        <th scope="col">Puntaje Estimado</th>
                        <th scope="col">Aciertos</th>
                        <th scope="col">Resultado</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function renderAll() {
        renderHud();
        renderMap();
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // --- Navegación entre vistas ---
    function switchView(viewName, presetDomain) {
        const views = ["map", "memory", "builder", "quiz", "codelab", "jmslab", "exam", "ranking"];
        views.forEach(v => {
            const sec = document.getElementById("view-" + v);
            if (sec) sec.hidden = (v !== viewName);
        });
        document.querySelectorAll(".nav-pill").forEach(btn => {
            const active = btn.dataset.view === viewName;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
        });

        const titles = {
            map: "Mi Mapa EX183 | Aventura EX183",
            memory: "Parejas Mágicas | Aventura EX183",
            builder: "Arma el Código | Aventura EX183",
            quiz: "Caza Trampas | Aventura EX183",
            codelab: "Taller Java en Vivo | Aventura EX183",
            jmslab: "Lab JMS Mágico | Aventura EX183",
            exam: "Simulacro EX183 | Aventura EX183",
            ranking: "Ranking y Fallos | Aventura EX183"
        };
        document.title = titles[viewName] || "Aventura EX183";

        if (viewName !== "jmslab" && jmsPollTimer) {
            clearInterval(jmsPollTimer);
            jmsPollTimer = null;
        }

        if (viewName === "map") {
            renderMap();
        } else if (viewName === "memory") {
            if (presetDomain) document.getElementById("memory-topic").value = presetDomain;
            startMemoryGame();
        } else if (viewName === "builder") {
            if (presetDomain) document.getElementById("builder-topic").value = presetDomain;
            startBuilderGame();
        } else if (viewName === "quiz") {
            if (presetDomain) document.getElementById("quiz-topic").value = presetDomain;
            startQuizGame();
        } else if (viewName === "codelab") {
            initCodeLabView();
        } else if (viewName === "jmslab") {
            initJmsLabView();
        } else if (viewName === "ranking") {
            renderRanking();
        } else if (viewName === "exam") {
            document.getElementById("exam-intro").hidden = false;
            document.getElementById("exam-active").hidden = true;
            sayJavi("¡Hora de la verdad! Responde con calma las 21 preguntas equilibradas y te diré si ya estás listo para aprobar el EX183.");
        }
    }

    // ==========================================
    // JUEGO 1: PAREJAS MÁGICAS (MEMORY MATCH)
    // ==========================================
    function startMemoryGame() {
        const topic = document.getElementById("memory-topic").value;
        let pool = DATA.memoryPairs.filter(p => topic === "all" ? true : (topic === "rescue" ? isRescueDomain(p.domain) : p.domain === topic));
        if (pool.length < 4) pool = DATA.memoryPairs.slice();
        const chosen = shuffle(pool).slice(0, Math.min(6, pool.length));

        const deck = [];
        chosen.forEach((item, idx) => {
            deck.push({ uid: idx + "-c", pairId: idx, domain: item.domain, type: "code", text: item.code, revealed: false, matched: false });
            deck.push({ uid: idx + "-m", pairId: idx, domain: item.domain, type: "meaning", text: item.meaning, revealed: false, matched: false });
        });

        memoryState = {
            cards: shuffle(deck),
            flipped: [],
            matchedPairs: 0,
            totalPairs: chosen.length,
            moves: 0,
            locked: false
        };
        renderMemoryGrid();
        sayJavi("¡Voltea las cartas azules! Une cada anotación de Java EE 8 con su superpoder para memorizarla sin esfuerzo.");
    }

    function renderMemoryGrid() {
        document.getElementById("memory-pairs").textContent = `${memoryState.matchedPairs} / ${memoryState.totalPairs}`;
        document.getElementById("memory-moves").textContent = memoryState.moves;

        const grid = document.getElementById("memory-grid");
        grid.innerHTML = "";
        memoryState.cards.forEach((card, index) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `mem-card type-${card.type}`;
            if (card.revealed) btn.classList.add("revealed");
            if (card.matched) btn.classList.add("matched");
            if (card.wrong) btn.classList.add("wrong");
            btn.disabled = card.matched;

            if (card.revealed || card.matched) {
                btn.textContent = card.text;
                btn.setAttribute("aria-label", (card.type === "code" ? "Anotación: " : "Significado: ") + card.text);
            } else {
                btn.innerHTML = `<span class="mem-card-back-icon" aria-hidden="true">⭐</span><span>Carta ${index + 1}</span>`;
                btn.setAttribute("aria-label", `Voltear carta ${index + 1}`);
            }

            btn.addEventListener("click", () => handleMemoryFlip(index));
            grid.appendChild(btn);
        });
    }

    function handleMemoryFlip(index) {
        if (memoryState.locked) return;
        const card = memoryState.cards[index];
        if (card.revealed || card.matched) return;

        playTone("click");
        card.revealed = true;
        memoryState.flipped.push(index);
        renderMemoryGrid();

        if (memoryState.flipped.length === 2) {
            memoryState.moves += 1;
            memoryState.locked = true;
            const [i1, i2] = memoryState.flipped;
            const c1 = memoryState.cards[i1];
            const c2 = memoryState.cards[i2];

            if (c1.pairId === c2.pairId) {
                c1.matched = true;
                c2.matched = true;
                memoryState.matchedPairs += 1;
                memoryState.flipped = [];
                memoryState.locked = false;
                playTone("ok");
                recordAnswer(c1.domain, true, 20);
                sayJavi(`¡Súper pareja! ${getDomainMeta(c1.domain).tip}`);
                announce("¡Pareja encontrada!");
                renderMemoryGrid();

                if (memoryState.matchedPairs === memoryState.totalPairs) {
                    playTone("win");
                    sayJavi("🎉 ¡Completaste el tablero de Parejas Mágicas! Ganaste +1 estrella extra. ¡Juega otra ronda o prueba Arma el Código!");
                    state.stars += 1;
                    saveLocal();
                    renderHud();
                }
            } else {
                c1.wrong = true;
                c2.wrong = true;
                playTone("err");
                renderMemoryGrid();
                setTimeout(() => {
                    c1.revealed = false;
                    c2.revealed = false;
                    c1.wrong = false;
                    c2.wrong = false;
                    memoryState.flipped = [];
                    memoryState.locked = false;
                    renderMemoryGrid();
                }, 900);
            }
        }
    }

    // ==========================================
    // JUEGO 2: ARMA EL CÓDIGO (FILL IN BLANKS)
    // ==========================================
    function startBuilderGame() {
        const topic = document.getElementById("builder-topic").value;
        let list = DATA.builderChallenges.filter(c => {
            if (topic === "all") return true;
            if (topic === "rescue") return isRescueDomain(c.domain);
            return c.domain === topic;
        });
        if (list.length === 0) list = DATA.builderChallenges.slice();

        builderState = { list: shuffle(list), index: 0, slots: [], checked: false };
        loadBuilderChallenge();
    }

    function loadBuilderChallenge() {
        const ch = builderState.list[builderState.index];
        builderState.slots = ch.answers.map(() => null);
        builderState.checked = false;

        const meta = getDomainMeta(ch.domain);
        document.getElementById("builder-domain-tag").textContent = `${meta.icon} ${meta.name}`;
        document.getElementById("builder-counter").textContent = `Reto ${builderState.index + 1} de ${builderState.list.length}`;
        document.getElementById("builder-prompt").textContent = ch.title;

        const fb = document.getElementById("builder-feedback");
        fb.hidden = true;
        document.getElementById("btn-builder-next").hidden = true;
        document.getElementById("btn-builder-check").hidden = false;

        renderBuilderBoard();
        renderBuilderTiles();
    }

    function renderBuilderBoard() {
        const ch = builderState.list[builderState.index];
        const codeEl = document.getElementById("builder-code");
        const parts = ch.template.split(/(\{\{\d+\}\})/g);
        codeEl.innerHTML = "";

        parts.forEach(part => {
            const match = part.match(/^\{\{(\d+)\}\}$/);
            if (match) {
                const idx = Number(match[1]);
                const val = builderState.slots[idx];
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "code-slot" + (val ? " filled" : "");
                if (builderState.checked) {
                    btn.classList.add(val === ch.answers[idx] ? "correct" : "incorrect");
                }
                btn.textContent = val || `[ Hueco ${idx + 1} ]`;
                btn.setAttribute("aria-label", val ? `Quitar ${val} del hueco ${idx + 1}` : `Hueco ${idx + 1} vacío`);
                btn.addEventListener("click", () => {
                    if (builderState.checked) return;
                    builderState.slots[idx] = null;
                    renderBuilderBoard();
                    renderBuilderTiles();
                });
                codeEl.appendChild(btn);
            } else {
                codeEl.appendChild(document.createTextNode(part));
            }
        });
    }

    function renderBuilderTiles() {
        const ch = builderState.list[builderState.index];
        if (!ch._shuffledTiles) {
            ch._shuffledTiles = shuffle(ch.answers.concat(ch.distractors));
        }
        const tilesEl = document.getElementById("builder-tiles");
        tilesEl.innerHTML = "";

        ch._shuffledTiles.forEach(tile => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tile-btn";
            btn.textContent = tile;
            btn.disabled = builderState.checked || builderState.slots.includes(tile);
            btn.addEventListener("click", () => {
                const emptyIdx = builderState.slots.indexOf(null);
                if (emptyIdx === -1) return;
                playTone("click");
                builderState.slots[emptyIdx] = tile;
                renderBuilderBoard();
                renderBuilderTiles();
            });
            tilesEl.appendChild(btn);
        });
    }

    function checkBuilderAnswer() {
        const ch = builderState.list[builderState.index];
        if (builderState.slots.includes(null)) {
            sayJavi("¡Te falta llenar algún hueco amarillo! Toca las fichas de abajo para completar todo el código.");
            return;
        }
        builderState.checked = true;
        const allCorrect = ch.answers.every((ans, i) => builderState.slots[i] === ans);
        const fb = document.getElementById("builder-feedback");
        fb.hidden = false;

        if (allCorrect) {
            playTone("ok");
            fb.className = "feedback-box ok";
            fb.textContent = "✅ ¡Código perfecto! Truco de Javi: " + ch.mnemonic;
            recordAnswer(ch.domain, true, 25);
            sayJavi("¡Bravísimo! Así es como se escribe en el examen EX183.");
            announce("Código correcto.");
        } else {
            playTone("err");
            fb.className = "feedback-box err";
            fb.textContent = "❌ Casi... La combinación correcta era: " + ch.answers.join(" → ") + ". " + ch.mnemonic;
            recordAnswer(ch.domain, false, 0, "Código: " + ch.title);
            sayJavi("¡No pasa nada! " + ch.mnemonic);
            announce("Respuesta incorrecta. Revisa la solución.");
        }

        document.getElementById("btn-builder-check").hidden = true;
        document.getElementById("btn-builder-next").hidden = false;
        renderBuilderBoard();
        renderBuilderTiles();
    }

    // ==========================================
    // JUEGO 3: CAZA TRAMPAS (SPEED QUIZ)
    // ==========================================
    function startQuizGame() {
        const topic = document.getElementById("quiz-topic").value;
        let list = DATA.quizQuestions.filter(q => {
            if (topic === "all") return true;
            if (topic === "rescue") return isRescueDomain(q.domain);
            return q.domain === topic;
        });
        if (list.length === 0) list = DATA.quizQuestions.slice();
        quizState = { list: shuffle(list), index: 0, combo: 1, answered: false };
        renderQuizQuestion();
    }

    function renderQuizQuestion() {
        const q = quizState.list[quizState.index];
        quizState.answered = false;
        const meta = getDomainMeta(q.domain);

        document.getElementById("quiz-domain-tag").textContent = `${meta.icon} ${meta.name}`;
        document.getElementById("quiz-combo").textContent = `Combo x${quizState.combo}`;
        document.getElementById("quiz-question").textContent = q.question;

        const snip = document.getElementById("quiz-snippet");
        if (q.snippet) {
            snip.textContent = q.snippet;
            snip.hidden = false;
        } else {
            snip.hidden = true;
        }

        const fb = document.getElementById("quiz-feedback");
        fb.hidden = true;
        document.getElementById("btn-quiz-next").hidden = true;

        const optionsOrder = shuffle(q.options.map((text, idx) => ({ text, isCorrect: idx === q.correct })));
        const grid = document.getElementById("quiz-options");
        grid.innerHTML = "";

        optionsOrder.forEach(opt => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "option-btn";
            btn.textContent = opt.text;
            btn.addEventListener("click", () => handleQuizAnswer(btn, opt, q, grid));
            grid.appendChild(btn);
        });
    }

    function handleQuizAnswer(clickedBtn, opt, q, grid) {
        if (quizState.answered) return;
        quizState.answered = true;

        Array.from(grid.children).forEach(b => {
            b.disabled = true;
            if (b.textContent === q.options[q.correct]) {
                b.classList.add("opt-correct");
            }
        });

        const fb = document.getElementById("quiz-feedback");
        fb.hidden = false;

        if (opt.isCorrect) {
            playTone("ok");
            const xp = 15 * quizState.combo;
            quizState.combo = Math.min(5, quizState.combo + 1);
            fb.className = "feedback-box ok";
            fb.textContent = `✅ ¡Correcto! (+${xp} XP) ${q.explanation}`;
            recordAnswer(q.domain, true, xp);
            sayJavi("¡Atrapaste la respuesta correcta! Tu memoria Java EE 8 está subiendo de nivel.");
            announce("Respuesta correcta.");
        } else {
            playTone("err");
            clickedBtn.classList.add("opt-wrong");
            quizState.combo = 1;
            fb.className = "feedback-box err";
            fb.textContent = `❌ ¡Trampa! ${q.explanation}`;
            recordAnswer(q.domain, false, 0, q.question.slice(0, 95));
            sayJavi("¡Ojo con esa trampa del EX183! Qué bueno que falló aquí y no en el examen real.");
            announce("Respuesta incorrecta.");
        }
        document.getElementById("btn-quiz-next").hidden = false;
    }

    // ==========================================
    // JUEGO 4: SIMULACRO EX183 (¿ESTOY LISTO?)
    // ==========================================
    function startExamSimulation() {
        // Selección equilibrada: 3 preguntas por cada uno de los 7 objetivos oficiales (21 total)
        const quotas = {
            "jpa-mapping": 3,
            "jpa-query": 3,
            "cdi": 3,
            "messaging": 3,
            "bean-validation": 3,
            "rest": 3,
            "security": 3
        };
        let selected = [];
        Object.keys(quotas).forEach(domainId => {
            const pool = shuffle(DATA.quizQuestions.filter(q => q.domain === domainId));
            selected = selected.concat(pool.slice(0, quotas[domainId]));
        });

        examState = {
            questions: shuffle(selected),
            index: 0,
            answers: [],
            answered: false
        };

        document.getElementById("exam-intro").hidden = true;
        document.getElementById("exam-active").hidden = false;
        renderExamQuestion();
    }

    function renderExamQuestion() {
        const q = examState.questions[examState.index];
        const total = examState.questions.length;
        examState.answered = false;

        const meta = getDomainMeta(q.domain);
        document.getElementById("exam-progress-text").textContent = `Pregunta ${examState.index + 1} de ${total}`;
        document.getElementById("exam-domain-tag").textContent = `${meta.icon} ${meta.name}`;

        const bar = document.getElementById("exam-progress-bar");
        bar.max = total;
        bar.value = examState.index + 1;

        document.getElementById("exam-question").textContent = q.question;
        const snip = document.getElementById("exam-snippet");
        if (q.snippet) {
            snip.textContent = q.snippet;
            snip.hidden = false;
        } else {
            snip.hidden = true;
        }

        document.getElementById("exam-feedback").hidden = true;
        const nextBtn = document.getElementById("btn-exam-next");
        nextBtn.hidden = true;
        nextBtn.textContent = examState.index === total - 1 ? "🏁 Ver mi Calificación EX183" : "➡️ Siguiente";

        const grid = document.getElementById("exam-options");
        grid.innerHTML = "";
        const optionsOrder = shuffle(q.options.map((text, idx) => ({ text, isCorrect: idx === q.correct })));

        optionsOrder.forEach(opt => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "option-btn";
            btn.textContent = opt.text;
            btn.addEventListener("click", () => handleExamAnswer(btn, opt, q, grid));
            grid.appendChild(btn);
        });
    }

    function handleExamAnswer(clickedBtn, opt, q, grid) {
        if (examState.answered) return;
        examState.answered = true;

        Array.from(grid.children).forEach(b => {
            b.disabled = true;
            if (b.textContent === q.options[q.correct]) {
                b.classList.add("opt-correct");
            }
        });

        const fb = document.getElementById("exam-feedback");
        fb.hidden = false;

        if (opt.isCorrect) {
            playTone("ok");
            fb.className = "feedback-box ok";
            fb.textContent = "✅ ¡Bien! " + q.explanation;
        } else {
            playTone("err");
            clickedBtn.classList.add("opt-wrong");
            fb.className = "feedback-box err";
            fb.textContent = "❌ Incorrecto. " + q.explanation;
        }

        examState.answers.push({ domain: q.domain, correct: opt.isCorrect });
        document.getElementById("btn-exam-next").hidden = false;
    }

    function finishExamSimulation() {
        const totals = {};
        const corrects = {};
        let totalCorrect = 0;

        examState.answers.forEach(a => {
            totals[a.domain] = (totals[a.domain] || 0) + 1;
            if (a.correct) {
                corrects[a.domain] = (corrects[a.domain] || 0) + 1;
                totalCorrect += 1;
            }
        });

        const domainScores = {};
        let weighted = 0;
        let totalW = 0;
        DATA.domains.forEach(d => {
            const t = totals[d.id] || 0;
            const pct = t > 0 ? Math.round(((corrects[d.id] || 0) * 100) / t) : 100;
            domainScores[d.id] = pct;
            weighted += (pct / 100) * d.weight;
            totalW += d.weight;
        });

        const estimatedScore = Math.round((weighted / totalW) * DATA.maxScore);
        const passed = estimatedScore >= DATA.passingScore;
        const safeReady = estimatedScore >= 225 && Object.values(domainScores).every(v => v >= 70);

        recordExam(estimatedScore, totalCorrect, examState.questions.length, domainScores);
        playTone(passed ? "win" : "err");

        const titleEl = document.getElementById("exam-result-title");
        titleEl.textContent = safeReady
            ? "🏆 ¡ESTÁS LISTO PARA EL EX183!"
            : (passed ? "🎉 ¡PASS! Ya superas 210/300" : "💪 Aún falta un poquito más");

        const breakdownItems = DATA.domains.map(d => {
            const pct = domainScores[d.id];
            const icon = pct >= 80 ? "🟢" : (pct >= 60 ? "🟡" : "🔴");
            return `<li><span>${icon} ${escapeHtml(d.name)}</span><strong>${pct}%</strong></li>`;
        }).join("");

        document.getElementById("exam-result-body").innerHTML = `
            <p style="font-size:1.15rem; color: var(--ink);">
                Puntaje estimado: <strong>${estimatedScore} / 300</strong> (Mínimo: 210 · Antes: 162)<br>
                Aciertos: <strong>${totalCorrect} de ${examState.questions.length}</strong>
            </p>
            <p style="margin-top:8px;">
                ${safeReady
                    ? "¡Excelente dominio en todas las islas! Ya puedes presentar el examen con gran seguridad."
                    : passed
                        ? "¡Ya apruebas! Refuerza cualquier isla amarilla/roja abajo para ir con margen de sobra."
                        : "Te faltan " + (DATA.passingScore - estimatedScore) + " puntos. Entra al Modo Rescate para subir tus islas rojas."}
            </p>
            <ul class="result-breakdown">${breakdownItems}</ul>
        `;

        const dlg = document.getElementById("exam-result-dialog");
        dlg.showModal();
    }

    // ==========================================
    // TALLER JAVA EN VIVO (COMPILACIÓN REAL JAVAC)
    // ==========================================
    async function initCodeLabView() {
        sayJavi("¡Bienvenido al Taller Java! Completa los // TODO escribiendo Java EE 8 real y compílalo en vivo en el servidor.");
        if (codeLabs.length === 0) {
            try {
                const res = await fetch("api/playground/labs", { headers: { Accept: "application/json" } });
                if (!res.ok) throw new Error("HTTP " + res.status);
                codeLabs = await res.json();
                const sel = document.getElementById("codelab-select");
                sel.innerHTML = "";
                codeLabs.forEach(lab => {
                    const opt = document.createElement("option");
                    opt.value = lab.id;
                    opt.textContent = `${lab.icon} ${lab.title}`;
                    sel.appendChild(opt);
                });
                if (codeLabs.length > 0) {
                    selectCodeLab(codeLabs[0].id);
                }
            } catch (e) {
                document.getElementById("codelab-title").textContent = "Conecta al servidor Java EE 8 (Railway/JBoss)";
                document.getElementById("codelab-desc").textContent = "El compilador javac en vivo requiere ejecutar la app en Railway o JBoss local.";
            }
        }
    }

    function highlightJavaCode(code) {
        const tokenRegex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|@[A-Za-z_][A-Za-z0-9_]*|\b(?:import|package|public|private|protected|class|interface|enum|extends|implements|return|new|if|else|for|while|try|catch|finally|throw|throws|void|int|long|boolean|double|float|static|final|this|super|null|true|false|instanceof)\b|\b[A-Z][A-Za-z0-9_]*\b|\b\d+\b)/g;
        let out = "";
        let lastIndex = 0;
        let match;
        while ((match = tokenRegex.exec(code)) !== null) {
            if (match.index > lastIndex) {
                out += escapeHtml(code.slice(lastIndex, match.index));
            }
            const tok = match[0];
            const safe = escapeHtml(tok);
            if (tok.startsWith("//") || tok.startsWith("/*")) {
                out += tok.includes("TODO")
                    ? `<span class="tok-todo">${safe}</span>`
                    : `<span class="tok-comment">${safe}</span>`;
            } else if (tok.startsWith("\"")) {
                out += `<span class="tok-str">${safe}</span>`;
            } else if (tok.startsWith("@")) {
                out += `<span class="tok-ann">${safe}</span>`;
            } else if (/^\d+$/.test(tok)) {
                out += `<span class="tok-num">${safe}</span>`;
            } else if (/^[A-Z]/.test(tok)) {
                out += `<span class="tok-type">${safe}</span>`;
            } else {
                out += `<span class="tok-kw">${safe}</span>`;
            }
            lastIndex = tokenRegex.lastIndex;
        }
        if (lastIndex < code.length) {
            out += escapeHtml(code.slice(lastIndex));
        }
        // Asegura que la última línea vacía mantenga altura igual al textarea
        return out + (code.endsWith("\n") ? " " : "");
    }

    function updateCodeLabHighlight() {
        const editor = document.getElementById("codelab-editor");
        const codeEl = document.getElementById("codelab-highlight-code");
        const gutter = document.getElementById("codelab-gutter");
        if (!editor || !codeEl || !gutter) return;

        const val = editor.value;
        codeEl.innerHTML = highlightJavaCode(val);

        const lineCount = val.split("\n").length;
        let nums = "";
        for (let i = 1; i <= lineCount; i++) {
            nums += i + (i < lineCount ? "\n" : "");
        }
        gutter.textContent = nums;
        syncCodeLabScroll();
    }

    function syncCodeLabScroll() {
        const editor = document.getElementById("codelab-editor");
        const pre = document.getElementById("codelab-highlight");
        const gutter = document.getElementById("codelab-gutter");
        if (!editor || !pre || !gutter) return;
        pre.scrollTop = editor.scrollTop;
        pre.scrollLeft = editor.scrollLeft;
        gutter.scrollTop = editor.scrollTop;
    }

    function selectCodeLab(labId) {
        activeCodeLab = codeLabs.find(l => l.id === labId) || codeLabs[0];
        if (!activeCodeLab) return;

        document.getElementById("codelab-domain-tag").textContent = `${activeCodeLab.icon} ${activeCodeLab.domainName}`;
        document.getElementById("codelab-title").textContent = activeCodeLab.title;
        document.getElementById("codelab-desc").textContent = activeCodeLab.description;
        document.getElementById("codelab-filename").textContent = `☕ ${activeCodeLab.className}.java`;
        document.getElementById("codelab-editor").value = activeCodeLab.starterCode;
        updateCodeLabHighlight();

        const todosEl = document.getElementById("codelab-todos");
        todosEl.innerHTML = "";
        (activeCodeLab.todos || []).forEach(t => {
            const li = document.createElement("li");
            li.textContent = "✏️ " + t;
            todosEl.appendChild(li);
        });

        document.getElementById("codelab-results").hidden = true;
        sayJavi("Truco de Javi: " + activeCodeLab.javiTip);
    }

    async function runCodeLab() {
        if (!activeCodeLab) return;
        const btn = document.getElementById("btn-codelab-run");
        const code = document.getElementById("codelab-editor").value;
        btn.disabled = true;
        btn.textContent = "⏳ Compilando con javac...";

        try {
            const res = await fetch("api/playground/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ labId: activeCodeLab.id, code, user: currentUser })
            });
            const data = await res.json();
            const card = document.getElementById("codelab-results");
            const heading = document.getElementById("codelab-result-heading");
            const list = document.getElementById("codelab-checks");
            card.hidden = false;
            list.innerHTML = "";

            if (!data.compiled) {
                playTone("err");
                heading.textContent = "❌ Error de compilación (javac)";
                (data.compilerErrors || ["No se pudo compilar."]).forEach(err => {
                    const li = document.createElement("li");
                    li.className = "check-err";
                    li.textContent = err;
                    list.appendChild(li);
                });
                sayJavi("¡Uy! javac encontró un error de sintaxis o importación. Revisa la línea marcada y vuelve a intentar.");
                announce("Error de compilación en javac.");
            } else {
                heading.textContent = data.passed
                    ? `🎉 ¡Todas las pruebas pasaron! (+${data.xpAwarded || 50} XP)`
                    : "⚠️ Compiló bien, pero faltan pruebas por pasar";
                (data.checks || []).forEach(c => {
                    const li = document.createElement("li");
                    li.className = c.ok ? "check-ok" : "check-err";
                    li.textContent = (c.ok ? "✅ " : "❌ ") + c.label;
                    list.appendChild(li);
                });

                if (data.passed) {
                    playTone("win");
                    sayJavi("🏆 ¡INCREÍBLE! Tu código compiló en Java EE 8 real y pasó todas las validaciones del examen EX183.");
                    announce("Todas las pruebas del laboratorio pasaron.");
                    syncFromBackend();
                } else {
                    playTone("err");
                    sayJavi("¡Ya compiló! Revisa los puntos en rojo y ajústalos. " + activeCodeLab.javiTip);
                    announce("Compiló correctamente, revisa las pruebas pendientes.");
                }
            }
        } catch (e) {
            playTone("err");
            sayJavi("No se pudo conectar con /api/playground/run. Asegúrate de abrir la app en Railway o JBoss.");
        } finally {
            btn.disabled = false;
            btn.textContent = "🔨 Compilar y Validar en Java Real";
        }
    }

    // ==========================================
    // LABORATORIO INFANTIL JMS 2.0 EN VIVO
    // ==========================================
    function initJmsLabView() {
        sayJavi("¡Envía un mensaje a la cola ActiveMQ Artemis! Verás cómo el Productor JMS entrega el mensaje y RedBot (@MessageDriven) lo procesa.");
        refreshJmsLab();
        if (!jmsPollTimer) {
            jmsPollTimer = setInterval(refreshJmsLab, 1500);
        }
    }

    async function refreshJmsLab() {
        try {
            const [mRes, lRes] = await Promise.all([
                fetch("api/chat/messages"),
                fetch("api/chat/logs")
            ]);
            if (mRes.ok) {
                const msgs = await mRes.json();
                renderJmsMessages(msgs);
            }
            if (lRes.ok) {
                const data = await lRes.json();
                renderJmsLogs(data.logs || []);
            }
        } catch (e) { /* modo local sin JBoss/Railway */ }
    }

    function renderJmsMessages(messages) {
        const list = document.getElementById("jms-chat-list");
        if (!messages || messages.length === 0) {
            list.innerHTML = `<p class="empty-msg">Envía tu primer mensaje para ver trabajar a JMS 2.0 en vivo.</p>`;
            return;
        }
        list.innerHTML = "";
        messages.forEach(m => {
            const div = document.createElement("div");
            div.className = "jms-bubble " + (m.type === "USER" ? "jms-bubble-user" : "jms-bubble-bot");
            div.innerHTML = `
                <div class="jms-bubble-meta">${escapeHtml(m.sender)} · ${escapeHtml(m.timestamp || "")}</div>
                <div>${escapeHtml(m.content)}</div>
            `;
            list.appendChild(div);
        });
        list.scrollTop = list.scrollHeight;
    }

    function renderJmsLogs(logs) {
        const list = document.getElementById("jms-log-list");
        if (!logs || logs.length === 0) {
            list.innerHTML = `<div class="log-muted">Esperando eventos de ChatCustomLogger...</div>`;
            return;
        }
        list.innerHTML = "";
        logs.forEach(line => {
            const div = document.createElement("div");
            div.className = "log-entry";
            if (line.includes("INBOUND")) div.classList.add("log-in");
            else if (line.includes("PROCESS")) div.classList.add("log-proc");
            else if (line.includes("OUTBOUND")) div.classList.add("log-out");
            else if (line.includes("ERROR")) div.classList.add("log-err");
            div.textContent = line;
            list.appendChild(div);
        });
        list.scrollTop = list.scrollHeight;
    }

    async function sendJmsLabMessage(text) {
        const clean = (text || "").trim();
        if (!clean) return;
        playTone("click");
        try {
            const res = await fetch(`api/chat/send?user=${encodeURIComponent(currentUser)}&msg=${encodeURIComponent(clean)}`, {
                method: "POST"
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
            playTone("ok");
            sayJavi("📬 ¡Mensaje enviado a ChatInboundQueue! Mira cómo el MDB lo procesa y @ChatLogger lo audita en vivo.");
            await refreshJmsLab();
            setTimeout(refreshJmsLab, 600);
        } catch (e) {
            playTone("err");
            sayJavi("No se pudo enviar a la cola JMS (" + e.message + "). Verifica que estés conectado a Railway o JBoss.");
        }
    }

    // ==========================================
    // GESTIÓN DE USUARIOS POR NOMBRE CORTO + LÍMITE 20 + RANKING
    // ==========================================
    function normalizeUserKeyClient(name) {
        return (name || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    }

    function updateCapacityWarning() {
        const warn = document.getElementById("user-capacity-warning");
        const input = document.getElementById("user-name-input");
        if (!warn || !input) return;

        if (!lastCapacityInfo || !lastCapacityInfo.isFull || !lastCapacityInfo.lowestUser) {
            warn.hidden = true;
            return;
        }
        const typedKey = normalizeUserKeyClient(input.value);
        const alreadyExists = typedKey && existingUserKeys.has(typedKey);
        if (alreadyExists) {
            warn.hidden = true;
        } else {
            const low = lastCapacityInfo.lowestUser;
            warn.hidden = false;
            warn.textContent = `⚠️ Límite alcanzado (${lastCapacityInfo.userCount}/${lastCapacityInfo.maxUsers} usuarios). Si creas un usuario nuevo, se eliminará el que menos avance tiene: ${low.username} (${low.estimatedScore}/300 · ${low.xp} XP).`;
        }
    }

    async function switchUser(rawName) {
        const clean = (rawName || "").trim().slice(0, 20);
        if (!clean) return;
        currentUser = clean;
        hasSelectedUser = true;
        saveLocal();
        loadLocal();
        renderAll();

        let evictedUser = null;
        try {
            const res = await fetch(API_BASE + "/users/select", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user: currentUser })
            });
            if (res.ok) {
                const snap = await res.json();
                if (snap.username) currentUser = snap.username;
                evictedUser = snap.evictedUser || null;
                applyServerSnapshot(snap);
                backendOnline = true;
                updateBackendBadge(true);
            }
        } catch (e) { /* modo local */ }

        const dlg = document.getElementById("user-dialog");
        if (dlg && dlg.open) dlg.close();
        playTone("ok");
        if (evictedUser) {
            sayJavi(`ℹ️ Límite de 20 usuarios alcanzado: se eliminó a ${evictedUser} (menor avance) para crear tu sesión "${currentUser}". ¡A jugar!`);
        } else {
            sayJavi(`¡Hola ${currentUser}! Tu sesión ya está activa (${getEstimatedScore()}/300 · ${state.xp} XP). ¡Todo se guarda automáticamente bajo tu nombre!`);
        }
        announce(`Sesión activa del usuario ${currentUser}.`);
    }

    async function openUserDialog(isFirstVisit) {
        const dlg = document.getElementById("user-dialog");
        const titleEl = document.getElementById("user-dialog-title");
        const closeRow = document.getElementById("user-dialog-close-row");
        const badgeEl = document.getElementById("user-capacity-badge");
        const input = document.getElementById("user-name-input");
        const chipsBox = document.getElementById("existing-users-list");
        if (titleEl) {
            titleEl.textContent = isFirstVisit
                ? "👋 ¡Bienvenido! Ingresa tu nombre o elige tu sesión"
                : "👤 Cambiar o Crear Usuario";
        }
        if (closeRow) closeRow.hidden = Boolean(isFirstVisit);
        input.value = isFirstVisit ? "" : currentUser;
        chipsBox.innerHTML = `<span class="empty-msg">Buscando usuarios en el servidor...</span>`;
        if (!dlg.open) dlg.showModal();

        try {
            const [lbRes, capRes] = await Promise.all([
                fetch(API_BASE + "/leaderboard"),
                fetch(API_BASE + "/users/capacity")
            ]);
            if (capRes.ok) {
                lastCapacityInfo = await capRes.json();
                if (badgeEl) {
                    badgeEl.textContent = `${lastCapacityInfo.userCount} / ${lastCapacityInfo.maxUsers} usuarios`;
                }
            }
            if (!lbRes.ok) throw new Error("HTTP " + lbRes.status);
            const users = await lbRes.json();
            existingUserKeys = new Set();
            chipsBox.innerHTML = "";
            if (!users || users.length === 0) {
                chipsBox.innerHTML = `<span class="empty-msg">Sé el primero: escribe tu nombre corto arriba.</span>`;
            } else {
                users.forEach(u => {
                    existingUserKeys.add(normalizeUserKeyClient(u.username));
                    const btn = document.createElement("button");
                    btn.type = "button";
                    const isMe = currentUser && u.username.toLowerCase() === currentUser.toLowerCase();
                    btn.className = "user-chip" + (isMe ? " is-current" : "");
                    btn.textContent = `👤 ${u.username} (${u.estimatedScore}/300 · ${u.xp} XP)`;
                    btn.addEventListener("click", () => switchUser(u.username));
                    chipsBox.appendChild(btn);
                });
            }
            updateCapacityWarning();
        } catch (e) {
            chipsBox.innerHTML = `<span class="empty-msg">Modo local: escribe tu nombre corto arriba para comenzar.</span>`;
        }
    }

    async function renderRanking() {
        const box = document.getElementById("ranking-container");
        box.innerHTML = `<p class="empty-msg">⏳ Cargando tabla de posiciones...</p>`;
        sayJavi("Aquí puedes ver el avance de todos los jugadores, sus estrellas y exactamente en qué temas han fallado.");

        try {
            const res = await fetch(API_BASE + "/leaderboard");
            if (!res.ok) throw new Error("HTTP " + res.status);
            const rows = await res.json();
            if (!rows || rows.length === 0) {
                box.innerHTML = `<p class="empty-msg">Todavía no hay jugadores registrados.</p>`;
                return;
            }

            box.innerHTML = "";
            rows.forEach(u => {
                const medal = u.rank === 1 ? "🥇" : (u.rank === 2 ? "🥈" : (u.rank === 3 ? "🥉" : `#${u.rank}`));
                const isMe = u.username.toLowerCase() === currentUser.toLowerCase();
                const statusIcon = u.readinessLevel === "READY" ? "🟢 Listo"
                        : (u.readinessLevel === "ALMOST_READY" ? "🟡 Casi listo" : "🔴 En práctica");

                const weakHtml = (u.weakDomains && u.weakDomains.length > 0)
                    ? u.weakDomains.map(w => `<span class="mistake-chip mistake-bad">❌ ${escapeHtml(w.name)}: ${w.wrong} fallos (${w.mastery}%)</span>`).join("")
                    : `<span class="mistake-chip mistake-good">✨ Sin fallos registrados aún</span>`;

                const allDomainsHtml = (u.domains || []).map(d => {
                    const cls = d.mastery >= 80 ? "mistake-good" : (d.mastery >= 60 ? "mistake-warn" : "mistake-bad");
                    return `<span class="mistake-chip ${cls}">${escapeHtml(d.name)}: ${d.mastery}%</span>`;
                }).join("");

                const mistakesHtml = (u.recentMistakes && u.recentMistakes.length > 0)
                    ? `<ul class="recent-mistakes-list">` + u.recentMistakes.slice(0, 4).map(m =>
                        `<li>• <strong>${escapeHtml(m.domainName)}:</strong> ${escapeHtml(m.detail)}</li>`
                    ).join("") + `</ul>`
                    : "";

                const card = document.createElement("article");
                card.className = "rank-card" + (isMe ? " is-me" : "");
                card.innerHTML = `
                    <div class="rank-top">
                        <div class="rank-identity">
                            <div class="rank-medal" aria-hidden="true">${medal}</div>
                            <div>
                                <div class="rank-name">${escapeHtml(u.username)} ${isMe ? "(Tú)" : ""}</div>
                                <div class="rank-sub">${statusIcon} · Aciertos: ${u.totalCorrect} · Fallos: ${u.totalWrong} · Última actividad: ${escapeHtml(u.lastActive || "-")}</div>
                            </div>
                        </div>
                        <div class="rank-metrics">
                            <span class="stat-pill stat-score">🎯 <strong>${u.estimatedScore}</strong>/300</span>
                            <span class="stat-pill stat-xp">⚡ <strong>${u.xp}</strong> XP</span>
                            <span class="stat-pill stat-stars">⭐ <strong>${u.stars}</strong></span>
                            ${!isMe ? `<button type="button" class="btn-chunky btn-purple btn-sm" data-use-user="${escapeHtml(u.username)}">🎮 Usar usuario</button>` : ""}
                        </div>
                    </div>
                    <div class="rank-weak-box">
                        <div class="rank-weak-title">⚠️ Dónde ha fallado:</div>
                        <div class="mistake-chips">${weakHtml}</div>
                        ${mistakesHtml}
                    </div>
                    <div class="rank-weak-box">
                        <div class="rank-weak-title">🏝️ Progreso en las 7 islas:</div>
                        <div class="mistake-chips">${allDomainsHtml}</div>
                    </div>
                `;
                box.appendChild(card);
            });
        } catch (e) {
            box.innerHTML = `<p class="empty-msg">La tabla de posiciones requiere conexión al servidor Java EE 8 (Railway o JBoss).</p>`;
        }
    }

    function checkUrlForUserParam() {
        try {
            const params = new URLSearchParams(window.location.search);
            const urlUser = params.get("user");
            if (urlUser && urlUser.trim()) {
                currentUser = urlUser.trim().slice(0, 20);
                hasSelectedUser = true;
                saveLocal();
            }
        } catch (e) { /* noop */ }
    }

    // --- Fallback light-dismiss para navegadores sin <dialog closedby="any"> ---
    function initDialogLightDismissFallback() {
        if (!("closedBy" in HTMLDialogElement.prototype)) {
            const outside = (e, dialog) => {
                const r = dialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
                let pressedOutside = false;
                dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e, dialog); });
                dialog.addEventListener("pointerup", e => {
                    if (pressedOutside && outside(e, dialog)) dialog.close();
                });
            }
        }
    }

    // --- Eventos iniciales ---
    function bindEvents() {
        document.querySelectorAll(".nav-pill").forEach(btn => {
            btn.addEventListener("click", () => switchView(btn.dataset.view));
        });

        document.getElementById("btn-rescue-mode").addEventListener("click", () => switchView("quiz", "all"));
        document.getElementById("btn-go-exam").addEventListener("click", () => switchView("exam"));

        document.getElementById("islands-grid").addEventListener("click", e => {
            const btn = e.target.closest("button[data-go-game]");
            if (!btn) return;
            switchView(btn.dataset.goGame, btn.dataset.domain);
        });

        // Controles Parejas
        document.getElementById("memory-topic").addEventListener("change", startMemoryGame);
        document.getElementById("btn-memory-restart").addEventListener("click", startMemoryGame);

        // Controles Arma el Código
        document.getElementById("builder-topic").addEventListener("change", startBuilderGame);
        document.getElementById("btn-builder-clear").addEventListener("click", () => {
            if (builderState.checked) return;
            builderState.slots = builderState.slots.map(() => null);
            renderBuilderBoard();
            renderBuilderTiles();
        });
        document.getElementById("btn-builder-check").addEventListener("click", checkBuilderAnswer);
        document.getElementById("btn-builder-next").addEventListener("click", () => {
            builderState.index = (builderState.index + 1) % builderState.list.length;
            loadBuilderChallenge();
        });

        // Controles Quiz
        document.getElementById("quiz-topic").addEventListener("change", startQuizGame);
        document.getElementById("btn-quiz-next").addEventListener("click", () => {
            quizState.index = (quizState.index + 1) % quizState.list.length;
            renderQuizQuestion();
        });

        // Controles Simulacro
        document.getElementById("btn-start-exam").addEventListener("click", startExamSimulation);
        document.getElementById("btn-exam-next").addEventListener("click", () => {
            if (examState.index < examState.questions.length - 1) {
                examState.index += 1;
                renderExamQuestion();
            } else {
                finishExamSimulation();
            }
        });

        // Controles Taller Java en Vivo
        document.getElementById("codelab-select").addEventListener("change", e => selectCodeLab(e.target.value));
        const codeEditorEl = document.getElementById("codelab-editor");
        codeEditorEl.addEventListener("input", updateCodeLabHighlight);
        codeEditorEl.addEventListener("scroll", syncCodeLabScroll);
        document.getElementById("btn-codelab-reset").addEventListener("click", () => {
            if (activeCodeLab) {
                document.getElementById("codelab-editor").value = activeCodeLab.starterCode;
                updateCodeLabHighlight();
                document.getElementById("codelab-results").hidden = true;
            }
        });
        document.getElementById("btn-codelab-solution").addEventListener("click", () => {
            if (activeCodeLab) {
                document.getElementById("codelab-editor").value = activeCodeLab.solutionCode;
                updateCodeLabHighlight();
                sayJavi("👀 Aquí tienes la solución modelo del examen. ¡Ahora presiona Compilar y Validar para verla pasar en vivo!");
            }
        });
        document.getElementById("btn-codelab-run").addEventListener("click", runCodeLab);

        // Controles Lab JMS Mágico
        document.getElementById("jms-form").addEventListener("submit", e => {
            e.preventDefault();
            const input = document.getElementById("jms-input");
            const val = input.value;
            input.value = "";
            sendJmsLabMessage(val);
        });
        document.querySelectorAll(".jms-quick").forEach(btn => {
            btn.addEventListener("click", () => sendJmsLabMessage(btn.dataset.msg));
        });
        document.getElementById("btn-jms-clear").addEventListener("click", async () => {
            try {
                await fetch("api/chat/clear", { method: "POST" });
                refreshJmsLab();
                sayJavi("🧹 ¡Cola y auditoría limpias! Envía otro mensaje cuando quieras.");
            } catch (e) { /* noop */ }
        });

        // Sonido
        const soundBtn = document.getElementById("btn-sound");
        soundBtn.addEventListener("click", () => {
            soundEnabled = !soundEnabled;
            soundBtn.setAttribute("aria-pressed", String(soundEnabled));
            document.getElementById("sound-icon").textContent = soundEnabled ? "🔊" : "🔇";
            if (soundEnabled) playTone("click");
        });

        // Diálogo resultado simulacro
        const examDialog = document.getElementById("exam-result-dialog");
        examDialog.addEventListener("close", () => {
            const val = examDialog.returnValue;
            examDialog.returnValue = "";
            if (val === "retry") {
                startExamSimulation();
            } else {
                switchView("map");
            }
        });

        // Controles de Usuario por nombre corto y Ranking
        const userDialog = document.getElementById("user-dialog");
        document.getElementById("btn-open-user").addEventListener("click", () => openUserDialog(false));
        document.getElementById("btn-ranking-switch").addEventListener("click", () => openUserDialog(false));
        document.getElementById("btn-ranking-refresh").addEventListener("click", renderRanking);
        document.getElementById("user-name-input").addEventListener("input", updateCapacityWarning);
        userDialog.addEventListener("close", () => {
            userDialog.returnValue = "";
            if (!hasSelectedUser) {
                setTimeout(() => openUserDialog(true), 60);
            }
        });
        document.getElementById("user-select-form").addEventListener("submit", e => {
            e.preventDefault();
            switchUser(document.getElementById("user-name-input").value);
        });
        document.getElementById("ranking-container").addEventListener("click", e => {
            const btn = e.target.closest("button[data-use-user]");
            if (!btn) return;
            switchUser(btn.dataset.useUser).then(() => switchView("map"));
        });

        // Diálogo reinicio
        const resetDialog = document.getElementById("reset-dialog");
        document.getElementById("btn-open-reset").addEventListener("click", () => resetDialog.showModal());
        resetDialog.addEventListener("close", () => {
            const val = resetDialog.returnValue;
            resetDialog.returnValue = "";
            if (val === "confirm") {
                resetAllProgress();
            }
        });

        initDialogLightDismissFallback();
    }

    // Inicio
    loadLocal();
    checkUrlForUserParam();
    bindEvents();
    renderAll();
    if (hasSelectedUser) {
        syncFromBackend();
    } else {
        openUserDialog(true);
    }
})();

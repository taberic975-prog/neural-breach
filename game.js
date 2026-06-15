// ==========================================
// AUDIO ENGINE (Web Audio API Synthesizer)
// ==========================================
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = false;
        this.ambientHum = null;
        this.humGain = null;
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.enabled = true;
            this.startAmbientHum();
        } catch (e) {
            console.warn("Web Audio API not supported in this browser.", e);
        }
    }

    toggle() {
        if (!this.ctx) {
            this.init();
            return this.enabled;
        }

        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
            this.enabled = true;
            if (this.humGain) this.humGain.gain.setTargetAtTime(0.04, this.ctx.currentTime, 0.1);
        } else if (this.ctx.state === 'running') {
            this.ctx.suspend();
            this.enabled = false;
        }
        return this.enabled;
    }

    playTick() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.04);

        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    playInputTick() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);

        gain.gain.setValueAtTime(0.015, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
    }

    playError() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(150, now);
        gain1.gain.setValueAtTime(0.05, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.16);

        setTimeout(() => {
            if (!this.enabled || !this.ctx) return;
            const now2 = this.ctx.currentTime;
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(110, now2);
            gain2.gain.setValueAtTime(0.05, now2);
            gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.2);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start(now2);
            osc2.stop(now2 + 0.21);
        }, 120);
    }

    playSuccess() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.50];
        
        freqs.forEach((freq, index) => {
            const time = now + index * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time);
            gain.gain.setValueAtTime(0.03, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(time);
            osc.stop(time + 0.26);
        });
    }

    playAccessGranted() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [600, 800, 1000];
        
        notes.forEach((f, i) => {
            const t = now + i * 0.1;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.04, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.22);
        });
    }

    startAmbientHum() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        
        this.ambientHum = this.ctx.createOscillator();
        this.humGain = this.ctx.createGain();
        
        this.ambientHum.type = 'sine';
        this.ambientHum.frequency.setValueAtTime(55, now);
        this.humGain.gain.setValueAtTime(0.04, now);
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(100, now);
        
        this.ambientHum.connect(filter);
        filter.connect(this.humGain);
        this.humGain.connect(this.ctx.destination);
        
        this.ambientHum.start(now);
    }
}

const audio = new AudioEngine();

// ==========================================
// GAME STATE CONFIGURATION
// ==========================================
const gameState = {
    health: 100,
    xp: 0,
    objective: "INITIALIZE TERMINAL LINK",
    inventory: [],
    currentRoom: "Security Office",
    isTerminalTyping: false,
    puzzles: {
        keycardAcquired: false,
        laserDisabled: false,
        labDoorUnlocked: false,
        powerRestored: false,
        escaped: false
    },
    powerSwitches: [], // Track order of switch flips (e.g. beta, alpha, gamma)
    scannedRooms: {}
};

// Rooms configuration
const rooms = {
    "Security Office": {
        displayName: "SECURITY OFFICE [Sector A]",
        color: "#00f0ff",
        description: "A small monitoring room lined with static screens. A heavy metal desk sits in the corner. An electronic doorway leads east to the Server Room.",
        adjacent: { "east": "Server Room" },
        objects: {
            "desk": {
                name: "Security Desk",
                x: 120, y: 260, w: 80, h: 50,
                color: "var(--neon-blue)",
                description: "A metal desk with security control notes. A drawer appears slightly open."
            },
            "screens": {
                name: "Monitor Cluster",
                x: 300, y: 150, w: 120, h: 60,
                color: "var(--neon-purple)",
                description: "CCTV feeds showing flickering hallways and static."
            },
            "east_door": {
                name: "Server Room Access Door",
                x: 560, y: 220, w: 30, h: 100,
                color: "var(--neon-blue)",
                description: "The motorized door leading into the Server Room. It is unlocked."
            }
        }
    },
    "Server Room": {
        displayName: "SERVER ROOM [Sector B]",
        color: "#bd00ff",
        description: "Towers of neon server clusters hum loudly. A crackling red security laser grid blocks the eastern exit to the Research Lab. A terminal console blinks nearby.",
        adjacent: { "west": "Security Office", "east": "Research Lab" },
        objects: {
            "server_terminal": {
                name: "Server Console",
                x: 180, y: 270, w: 50, h: 60,
                color: "var(--neon-purple)",
                description: "The primary laser grid terminal. Standard security prompt is active. Type 'hack terminal' to bypass."
            },
            "security_laser": {
                name: "Security Laser Grid",
                x: 530, y: 190, w: 20, h: 130,
                color: "var(--neon-pink)",
                description: "A high-intensity red thermal laser fence. Trying to pass it is fatal."
            }
        }
    },
    "Research Lab": {
        displayName: "BIOGENESIS RESEARCH LABORATORY",
        color: "#ff0055",
        description: "A high-tech lab filled with broken glass and cybernetic testing pods. A digital keypad locks the eastern exit leading to the Power Room. Scrap notes are scattered on the floor.",
        adjacent: { "west": "Server Room", "east": "Power Room" },
        objects: {
            "lab_notes": {
                name: "Scattered Notes",
                x: 150, y: 310, w: 40, h: 20,
                color: "var(--neon-blue)",
                description: "Scribbled log notes: 'LAUNCH LOG - Project Neural Breach initialized. Access door backup code set to the launch year: 2099'."
            },
            "testing_pod": {
                name: "Cybernetic Testing Pod",
                x: 320, y: 180, w: 60, h: 110,
                color: "var(--neon-purple)",
                description: "An experimental pod containing biological chassis. Glowing liquid drains slowly."
            },
            "keypad_door": {
                name: "Power Room Vault Gate",
                x: 560, y: 220, w: 30, h: 100,
                color: "var(--neon-pink)",
                description: "A reinforced vault gate locked with an electronic passcode. Type 'decrypt [4-digit-code]' to unlock."
            }
        }
    },
    "Power Room": {
        displayName: "SUBSTATION POWER CORE",
        color: "#00ff66",
        description: "High-voltage capacitors charge the air. Three major switches—Alpha, Beta, and Gamma—must be engaged to boot the main gate's power line to the east.",
        adjacent: { "west": "Research Lab", "east": "Exit Gate" },
        objects: {
            "switch_alpha": {
                name: "Switch Alpha",
                x: 120, y: 260, w: 40, h: 50,
                color: "var(--neon-blue)",
                active: false,
                description: "Primary capacitor switch Alpha. Status panel reads: 'Requires active grounding loop from Beta'."
            },
            "switch_beta": {
                name: "Switch Beta",
                x: 280, y: 260, w: 40, h: 50,
                color: "var(--neon-blue)",
                active: false,
                description: "Primary capacitor switch Beta. Status panel reads: 'Grounding active. Ready for boot sequence'."
            },
            "switch_gamma": {
                name: "Switch Gamma",
                x: 440, y: 260, w: 40, h: 50,
                color: "var(--neon-blue)",
                active: false,
                description: "Primary capacitor switch Gamma. Status panel reads: 'Requires active voltage from Alpha'."
            }
        }
    },
    "Exit Gate": {
        displayName: "FACILITY DECK EXIT HANGAR",
        color: "#00f0ff",
        description: "The hangar hosting the escape capsule. A central terminal overrides the blast shield. Mainframe auth keycard slot and a keypad verification are both required.",
        adjacent: { "west": "Power Room" },
        objects: {
            "gate_panel": {
                name: "Main Exit Console",
                x: 300, y: 260, w: 60, h: 70,
                color: "var(--neon-pink)",
                description: "The primary flight gate override. A terminal reads: 'Security Keycard Required. Code verification required: Enter code 8842.'"
            },
            "escape_capsule": {
                name: "Escape Capsule Hangar",
                x: 480, y: 180, w: 100, h: 120,
                color: "var(--neon-green)",
                description: "The escape shuttle. The blast shields are closed."
            }
        }
    }
};

// ==========================================
// CHARACTER VISUAL ENGINE (Canvas Renderer)
// ==========================================
const canvas = document.getElementById("room-canvas");
const ctx = canvas.getContext("2d");

const player = {
    x: 100,
    y: 280,
    targetX: 100,
    targetY: 280,
    speed: 5,
    direction: "right",
    state: "idle",
    animFrame: 0,
    animTick: 0,
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.direction === "left") {
            ctx.scale(-1, 1);
        }

        const pulse = Math.sin(Date.now() / 200) * 2;
        const bob = this.state === "walking" ? Math.abs(Math.sin(this.animFrame * 0.4)) * 4 : 0;
        const height = 40;

        // Shadow glow
        const gradient = ctx.createRadialGradient(0, height, 2, 0, height, 12);
        gradient.addColorStop(0, "rgba(0, 240, 255, 0.4)");
        gradient.addColorStop(1, "rgba(0, 240, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(-12, height - 3, 24, 6);

        // Cyber outline
        ctx.strokeStyle = "var(--neon-blue)";
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "var(--neon-blue)";
        ctx.fillStyle = "rgba(10, 10, 30, 0.95)";

        // Draw avatar path
        ctx.beginPath();
        ctx.arc(0, -bob, 7, 0, Math.PI * 2);
        ctx.moveTo(0, 7 - bob);
        ctx.lineTo(0, 22 - bob);
        
        if (this.state === "interacting") {
            ctx.moveTo(0, 10 - bob);
            ctx.lineTo(12, 12 - pulse);
            ctx.moveTo(0, 10 - bob);
            ctx.lineTo(10, 16 - pulse);
        } else {
            ctx.moveTo(0, 10 - bob);
            ctx.lineTo(-6, 20 - bob);
            ctx.moveTo(0, 10 - bob);
            ctx.lineTo(6, 20 - bob);
        }

        ctx.rect(-6, 7 - bob, 12, 18);

        if (this.state === "walking") {
            const step = Math.sin(this.animFrame * 0.4) * 8;
            ctx.moveTo(-3, 25 - bob);
            ctx.lineTo(-3 + step, 40);
            ctx.moveTo(3, 25 - bob);
            ctx.lineTo(3 - step, 40);
        } else {
            ctx.moveTo(-3, 25);
            ctx.lineTo(-3, 40);
            ctx.moveTo(3, 25);
            ctx.lineTo(3, 40);
        }

        ctx.fill();
        ctx.stroke();

        // Glowing visor
        ctx.fillStyle = "var(--neon-pink)";
        ctx.shadowColor = "var(--neon-pink)";
        ctx.fillRect(2, 2 - bob, 5, 2);

        ctx.restore();
    },
    update() {
        if (this.x !== this.targetX || this.y !== this.targetY) {
            this.state = "walking";
            this.animTick++;
            if (this.animTick % 3 === 0) {
                this.animFrame++;
            }

            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.speed) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.state = "idle";
            } else {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
                this.direction = dx > 0 ? "right" : "left";
            }
        } else if (this.state === "walking") {
            this.state = "idle";
        }
    },
    walkTo(tx, ty, callback) {
        this.targetX = tx;
        this.targetY = ty;
        this.onArrive = callback;
    }
};

// Render Loop
function render() {
    ctx.fillStyle = "#020208";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid Floor
    ctx.strokeStyle = "rgba(189, 0, 255, 0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 150);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let j = 150; j < canvas.height; j += 25) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
    }

    ctx.strokeStyle = "rgba(0, 240, 255, 0.08)";
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(canvas.width, 150);
    ctx.stroke();

    const currentRoom = rooms[gameState.currentRoom];
    if (currentRoom) {
        // Draw Room Objects
        for (const [key, obj] of Object.entries(currentRoom.objects)) {
            ctx.save();
            ctx.shadowBlur = 8;
            ctx.shadowColor = obj.color || "var(--neon-blue)";
            ctx.strokeStyle = obj.color || "var(--neon-blue)";
            ctx.lineWidth = 2;
            ctx.fillStyle = "rgba(15, 15, 45, 0.6)";

            if (key.includes("door") || key.includes("gate") || key === "escape_capsule") {
                const isOpen = (gameState.currentRoom === "Security Office" && key === "east_door") ||
                               (gameState.currentRoom === "Server Room" && key === "east_door" && gameState.puzzles.laserDisabled) ||
                               (gameState.currentRoom === "Research Lab" && key === "keypad_door" && gameState.puzzles.labDoorUnlocked) ||
                               (gameState.currentRoom === "Power Room" && key === "east_door" && gameState.puzzles.powerRestored) ||
                               (gameState.currentRoom === "Exit Gate" && key === "escape_capsule" && gameState.puzzles.escaped);

                if (isOpen) {
                    ctx.strokeStyle = "var(--neon-green)";
                    ctx.shadowColor = "var(--neon-green)";
                    ctx.strokeRect(obj.x + obj.w / 4, obj.y, obj.w / 2, obj.h);
                    ctx.fillStyle = "rgba(0, 255, 102, 0.1)";
                    ctx.fillRect(obj.x + obj.w / 4, obj.y, obj.w / 2, obj.h);
                } else {
                    ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
                    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
                    ctx.strokeStyle = "rgba(255, 0, 85, 0.4)";
                    ctx.lineWidth = 1.5;
                    for (let step = 0; step < obj.h; step += 15) {
                        ctx.beginPath();
                        ctx.moveTo(obj.x, obj.y + step);
                        ctx.lineTo(obj.x + obj.w, obj.y + step + 5);
                        ctx.stroke();
                    }
                }
            } else if (key.includes("terminal") || key === "gate_panel") {
                ctx.beginPath();
                ctx.moveTo(obj.x, obj.y + obj.h);
                ctx.lineTo(obj.x + obj.w * 0.2, obj.y + obj.h * 0.4);
                ctx.lineTo(obj.x + obj.w * 0.8, obj.y + obj.h * 0.4);
                ctx.lineTo(obj.x + obj.w, obj.y + obj.h);
                ctx.closePath();
                ctx.stroke();
                ctx.fill();

                ctx.fillStyle = "rgba(3, 3, 15, 0.9)";
                ctx.fillRect(obj.x + obj.w * 0.15, obj.y, obj.w * 0.7, obj.h * 0.5);
                ctx.strokeRect(obj.x + obj.w * 0.15, obj.y, obj.w * 0.7, obj.h * 0.5);

                const pulse = Math.sin(Date.now() / 150) > 0;
                ctx.fillStyle = pulse ? obj.color : "rgba(0,0,0,0)";
                ctx.fillRect(obj.x + obj.w * 0.35, obj.y + obj.h * 0.15, obj.w * 0.3, 4);
            } else if (key.includes("switch")) {
                ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
                ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
                // Draw lever switch
                ctx.strokeStyle = obj.active ? "var(--neon-green)" : "var(--neon-pink)";
                ctx.lineWidth = 3;
                ctx.beginPath();
                if (obj.active) {
                    ctx.moveTo(obj.x + obj.w / 2, obj.y + obj.h / 2);
                    ctx.lineTo(obj.x + obj.w / 2 + 10, obj.y + 10);
                } else {
                    ctx.moveTo(obj.x + obj.w / 2, obj.y + obj.h / 2);
                    ctx.lineTo(obj.x + obj.w / 2 - 10, obj.y + obj.h - 10);
                }
                ctx.stroke();
            } else if (key === "security_laser" && !gameState.puzzles.laserDisabled) {
                // Drawing pulsating security lasers
                const count = 6;
                ctx.strokeStyle = "var(--neon-pink)";
                ctx.lineWidth = 2;
                ctx.shadowColor = "var(--neon-pink)";
                for (let k = 0; k < count; k++) {
                    const py = obj.y + (obj.h / count) * k + (Math.sin(Date.now() / 100 + k) * 4);
                    ctx.beginPath();
                    ctx.moveTo(obj.x, py);
                    ctx.lineTo(obj.x + obj.w, py);
                    ctx.stroke();
                }
            } else if (key === "security_laser" && gameState.puzzles.laserDisabled) {
                // Draw deactivated generator line outline
                ctx.strokeStyle = "var(--neon-green)";
                ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
            } else {
                ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
                ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
            }

            // Object text tag
            ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            ctx.font = "9px 'Share Tech Mono'";
            const textWidth = ctx.measureText(obj.name).width;
            ctx.fillRect(obj.x + obj.w / 2 - textWidth / 2 - 4, obj.y - 14, textWidth + 8, 12);
            ctx.strokeStyle = "rgba(189, 0, 255, 0.2)";
            ctx.lineWidth = 0.5;
            ctx.strokeRect(obj.x + obj.w / 2 - textWidth / 2 - 4, obj.y - 14, textWidth + 8, 12);
            ctx.fillStyle = "var(--text-primary)";
            ctx.fillText(obj.name, obj.x + obj.w / 2 - textWidth / 2, obj.y - 5);

            ctx.restore();
        }

        // Draw Room HUD
        ctx.fillStyle = currentRoom.color;
        ctx.font = "14px 'Orbitron'";
        ctx.shadowBlur = 4;
        ctx.shadowColor = currentRoom.color;
        ctx.fillText(currentRoom.displayName, 20, 30);
        ctx.shadowBlur = 0;
    }

    player.update();
    player.draw(ctx);

    if (player.x === player.targetX && player.y === player.targetY && player.onArrive) {
        const cb = player.onArrive;
        player.onArrive = null;
        cb();
    }

    requestAnimationFrame(render);
}

// ==========================================
// CINEMATIC INTRO SCENE WRAPPER
// ==========================================
const introScreen = document.getElementById("intro-screen");
const introLog = document.getElementById("intro-text-log");
const introProgressContainer = document.getElementById("intro-progress-container");
const progressFill = document.getElementById("progress-fill");
const progressVal = document.getElementById("progress-val");
const introTitleContainer = document.getElementById("intro-title-container");
const startBtn = document.getElementById("start-btn");

const introSequence = [
    { text: "Initializing Neural Interface...", delay: 600, type: "system" },
    { text: "Connecting to Facility Network...", delay: 800, type: "system" },
    { text: "Security Breach Detected.", delay: 1000, type: "alert" },
    { text: "Access Granted.", delay: 800, type: "success" }
];

let introStep = 0;

function runIntro() {
    document.addEventListener("click", initAudioOnFirstTouch, { once: true });
    document.addEventListener("keydown", initAudioOnFirstTouch, { once: true });

    setTimeout(() => {
        document.querySelector(".ai-logo-container").classList.add("fade-in");
        playIntroText();
    }, 1000);
}

function initAudioOnFirstTouch() {
    audio.init();
}

function playIntroText() {
    if (introStep < introSequence.length) {
        const step = introSequence[introStep];
        const line = document.createElement("div");
        line.className = `intro-line ${step.type}`;
        introLog.appendChild(line);

        typeWriterEffect(line, step.text, 0, () => {
            introStep++;
            setTimeout(playIntroText, step.delay);
        });
    } else {
        introProgressContainer.classList.remove("hidden");
        fillProgressBar(0);
    }
}

function typeWriterEffect(element, text, index, callback) {
    if (index < text.length) {
        element.innerHTML += text.charAt(index);
        audio.playTick();
        setTimeout(() => typeWriterEffect(element, text, index + 1, callback), 40);
    } else {
        callback();
    }
}

function fillProgressBar(val) {
    if (val <= 100) {
        progressFill.style.width = `${val}%`;
        progressVal.innerText = `${val}%`;
        if (val % 8 === 0) {
            audio.playTick();
        }
        setTimeout(() => fillProgressBar(val + 2), 30);
    } else {
        setTimeout(() => {
            introProgressContainer.classList.add("hidden");
            introTitleContainer.classList.remove("hidden");
            audio.playSuccess();
        }, 500);
    }
}

startBtn.addEventListener("click", startGame);
window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && introScreen.classList.contains("intro-active")) {
        startGame();
    }
});

function startGame() {
    audio.init();
    introScreen.classList.remove("intro-active");
    introScreen.classList.add("intro-fade-out");
    setTimeout(() => {
        introScreen.style.display = "none";
        document.getElementById("game-container").classList.remove("hidden");
        updateHUD();
        transitionToRoom("Security Office");
        
        // Output startup log and focus input
        typeStoryText("SYSTEM LOG: NEURAL INTERFACE ONLINE.\n\nYou have bypassed the perimeter network. Security system is on high alert. You are inside the Security Office.\nYour goal: Breach the exit gate and escape.\n\nType 'help' to view system command structures.", () => {
            terminalInput.focus();
        });
        terminalInput.focus();
    }, 1000);
}

// ==========================================
// TERMINAL SYSTEM & INPUT HANDLER
// ==========================================
const terminalOutput = document.getElementById("terminal-output");
const terminalInput = document.getElementById("terminal-input");
const terminalForm = document.getElementById("terminal-form");

terminalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cmd = terminalInput.value.trim();
    terminalInput.value = "";
    if (cmd) {
        executeCommand(cmd);
    }
    terminalInput.focus();
});

terminalInput.addEventListener("input", () => {
    audio.playInputTick();
});

document.body.addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON" && !e.target.classList.contains("cmd-tag") && !introScreen.classList.contains("intro-active")) {
        terminalInput.focus();
    }
});

function printLine(text, type = "story") {
    const line = document.createElement("div");
    line.className = `terminal-line ${type}`;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    return line;
}

function typeStoryText(text, callback = null) {
    gameState.isTerminalTyping = true;
    const line = printLine("", "story");
    let i = 0;
    
    function typeChar() {
        if (i < text.length) {
            const char = text.charAt(i);
            if (char === "\n") {
                line.innerHTML += "<br>";
            } else {
                line.innerHTML += char;
            }
            if (i % 2 === 0) {
                audio.playTick();
            }
            i++;
            setTimeout(typeChar, 10);
        } else {
            gameState.isTerminalTyping = false;
            if (callback) callback();
            terminalInput.focus();
        }
    }
    typeChar();
}

function executeCommand(rawCommand) {
    // We do NOT block commands while terminal is typing to allow immediate action.
    printLine(`guest@neural_breach:~$ ${rawCommand}`, "command");
    audio.playInputTick();

    const parts = rawCommand.toLowerCase().split(" ");
    const cmd = parts[0];
    const target = parts.slice(1).join("_");

    switch (cmd) {
        case "help":
            showHelp();
            break;
        case "scan":
            handleScan();
            break;
        case "inspect":
            handleInspect(target);
            break;
        case "open":
            handleOpen(target);
            break;
        case "use":
            handleUse(parts);
            break;
        case "inventory":
            handleInventory();
            break;
        case "go":
            handleGo(parts[1]);
            break;
        case "hack":
            handleHack(target);
            break;
        case "decrypt":
            handleDecrypt(parts[1]);
            break;
        default:
            audio.playError();
            printLine("Unknown command. Type 'help' to see available commands.", "error-msg");
            break;
    }
    
    // Always return focus to input
    setTimeout(() => {
        terminalInput.focus();
    }, 20);
}

window.fillCommand = function(text) {
    terminalInput.value = text;
    terminalInput.focus();
};

// ==========================================
// COMMAND IMPLEMENTATIONS & GAME PROGRESSION
// ==========================================
function showHelp() {
    printLine("NEURAL BREACH COMMAND SETS:", "system");
    printLine("  scan                    - Survey current room for systems and doors.");
    printLine("  inspect [target]        - Inspect a room object (e.g. inspect desk).");
    printLine("  open [target]           - Try opening a door or container.");
    printLine("  use [item] on [target]  - Apply inventory item on target.");
    printLine("  hack [target]           - Hack server systems (e.g. hack terminal).");
    printLine("  decrypt [code]          - Enter numeric codes for security keypads.");
    printLine("  inventory               - Check your carried item deck.");
    printLine("  go [direction]          - Walk to adjacent rooms. (east / west)");
    printLine("  help                    - Repeat this operational guide.");
}

function handleScan() {
    const room = rooms[gameState.currentRoom];
    printLine(`Scanning room environment: ${gameState.currentRoom}...`, "system");
    
    setTimeout(() => {
        let detected = [];
        for (const [key, obj] of Object.entries(room.objects)) {
            detected.push(key.toUpperCase());
        }
        
        const resultText = `SCAN RESULTS:\n- Detected components: ${detected.join(", ")}\n- Accessible routes: ${Object.keys(room.adjacent).map(d => d.toUpperCase()).join(", ")}`;
        typeStoryText(resultText);
        
        if (!gameState.scannedRooms[gameState.currentRoom]) {
            gameState.scannedRooms[gameState.currentRoom] = true;
            awardXP(10);
        }
    }, 400);
}

function handleInspect(target) {
    if (!target) {
        printLine("Specify a target component to inspect. (e.g., inspect desk)", "error-msg");
        return;
    }

    const room = rooms[gameState.currentRoom];
    const obj = room.objects[target];

    if (!obj) {
        printLine(`Object '${target}' not found.`, "error-msg");
        return;
    }

    player.state = "interacting";
    const walkX = obj.x + obj.w / 2;
    const walkY = Math.min(Math.max(obj.y + obj.h + 10, 200), 380);

    player.walkTo(walkX, walkY, () => {
        player.state = "interacting";
        audio.playTick();
        
        setTimeout(() => {
            player.state = "idle";
            
            // Puzzle logic check: Inspecting desk in Security Office
            if (gameState.currentRoom === "Security Office" && target === "desk") {
                if (!gameState.puzzles.keycardAcquired) {
                    gameState.puzzles.keycardAcquired = true;
                    addToInventory("Security Keycard", "🟢");
                    obj.description = "The desk drawers are fully searched and empty.";
                    audio.playSuccess();
                    typeStoryText("You search the desk drawers. Hidden inside, you find the Level 4 Security Keycard! Grabbed keycard.", () => {
                        awardXP(30);
                        gameState.objective = "MOVE EAST TO THE SERVER ROOM";
                        updateHUD();
                    });
                } else {
                    typeStoryText(obj.description);
                }
            } else {
                typeStoryText(obj.description);
            }
        }, 300);
    });
}

function handleHack(target) {
    if (gameState.currentRoom !== "Server Room" || (target !== "terminal" && target !== "server_terminal")) {
        printLine("No active systems to hack here.", "error-msg");
        audio.playError();
        return;
    }

    if (gameState.puzzles.laserDisabled) {
        printLine("The laser console is already bypassed.", "system");
        return;
    }

    const obj = rooms["Server Room"].objects["server_terminal"];
    const walkX = obj.x + obj.w / 2;
    const walkY = obj.y + obj.h + 15;

    player.walkTo(walkX, walkY, () => {
        player.state = "interacting";
        typeStoryText("SYSTEM LOG: LAUNCHING BYPASS SHELL.\nCRITICAL CODE RAMP DETECTED:\n  4096 -> 2048 -> 1024 -> [?]\nEnter decrypted value with: 'decrypt [code]'");
    });
}

function handleDecrypt(code) {
    if (!code) {
        printLine("Usage: decrypt [code] (e.g. decrypt 512)", "error-msg");
        return;
    }

    player.state = "interacting";
    
    setTimeout(() => {
        player.state = "idle";
        
        // 1. Server Room laser puzzle
        if (gameState.currentRoom === "Server Room") {
            if (gameState.puzzles.laserDisabled) {
                printLine("Mainframe systems are already active.", "system");
                return;
            }
            if (code === "512") {
                gameState.puzzles.laserDisabled = true;
                rooms["Server Room"].objects["server_terminal"].description = "Terminal: Laser grid system offline.";
                audio.playSuccess();
                typeStoryText("DECRYPTION SUCCESSFUL. Laser control array disengaged! The route east is clear.", () => {
                    awardXP(30);
                    gameState.objective = "PROCEED EAST TO THE RESEARCH LAB";
                    updateHUD();
                });
            } else {
                audio.playError();
                printLine("DECRYPTION FAILED: INCORRECT KEY CODE.", "error-msg");
                damagePlayer(15);
            }
        }
        
        // 2. Research Lab Door keypad puzzle
        else if (gameState.currentRoom === "Research Lab") {
            if (gameState.puzzles.labDoorUnlocked) {
                printLine("The security door is already unlocked.", "system");
                return;
            }
            if (code === "2099") {
                gameState.puzzles.labDoorUnlocked = true;
                rooms["Research Lab"].objects["keypad_door"].description = "Vault gate. Access status: Open.";
                audio.playSuccess();
                typeStoryText("ACCESS GRANTED. The locking clamps slide back. The path to the Power Room has unlocked!", () => {
                    awardXP(30);
                    gameState.objective = "PROCEED EAST TO THE POWER ROOM";
                    updateHUD();
                });
            } else {
                audio.playError();
                printLine("ACCESS DENIED: INCORRECT ACCESS CODE.", "error-msg");
                damagePlayer(15);
            }
        }
        
        // 3. Exit Gate panel
        else if (gameState.currentRoom === "Exit Gate") {
            if (gameState.puzzles.escaped) return;
            
            const hasKeycard = gameState.inventory.some(i => i.name === "Security Keycard");
            if (!hasKeycard) {
                printLine("ACCESS ERROR: Level 4 Security Keycard not inserted in card slot.", "error-msg");
                audio.playError();
                return;
            }
            
            if (code === "8842") {
                gameState.puzzles.escaped = true;
                rooms["Exit Gate"].objects["escape_capsule"].description = "Escape capsule blast doors open.";
                audio.playAccessGranted();
                typeStoryText("SYSTEM CLEAR. Escape shuttle ready. Entering launching sequence! ESCAPE CONFIRMED.", () => {
                    awardXP(50);
                    triggerEnding();
                });
            } else {
                audio.playError();
                printLine("ACCESS ERROR: INCORRECT ENCRYPTION VERIFICATION CODE.", "error-msg");
                damagePlayer(15);
            }
        }
        
        else {
            printLine("No active decryption pad found here.", "error-msg");
            audio.playError();
        }
    }, 400);
}

function handleOpen(target) {
    if (!target) {
        printLine("Specify a door or container to open. (e.g. open east_door)", "error-msg");
        return;
    }

    const room = rooms[gameState.currentRoom];
    const obj = room.objects[target];

    if (!obj) {
        printLine(`Object '${target}' not found.`, "error-msg");
        return;
    }

    const walkX = obj.x + obj.w / 2;
    const walkY = Math.min(Math.max(obj.y + obj.h + 10, 200), 380);

    player.walkTo(walkX, walkY, () => {
        player.state = "interacting";
        
        if (target === "keypad_door") {
            if (gameState.puzzles.labDoorUnlocked) {
                printLine("The door is already unlocked and open.", "system");
            } else {
                printLine("Keypad code is required to open this vault gate. Use 'decrypt [code]'.", "error-msg");
                audio.playError();
            }
            player.state = "idle";
        } 
        else if (target === "escape_capsule") {
            if (gameState.puzzles.escaped) {
                triggerEnding();
            } else {
                printLine("The capsule bay is sealed. Enter credentials in the Main Exit Console.", "error-msg");
                audio.playError();
            }
            player.state = "idle";
        }
        else {
            printLine(`Cannot open '${obj.name}' directly.`, "error-msg");
            audio.playError();
            player.state = "idle";
        }
    });
}

function handleUse(parts) {
    const onKeywordIndex = parts.indexOf("on");

    if (onKeywordIndex === -1 || parts.length < 4) {
        printLine("Invalid syntax. Use: use [item] on [target] (e.g. use keycard on gate_panel)", "error-msg");
        return;
    }

    const itemQuery = parts.slice(1, onKeywordIndex).join(" ");
    const targetQuery = parts.slice(onKeywordIndex + 1).join("_");

    const itemIndex = gameState.inventory.findIndex(i => i.name.toLowerCase().includes(itemQuery) || i.name.toLowerCase() === itemQuery);
    if (itemIndex === -1) {
        printLine(`You do not have '${itemQuery}' in your inventory.`, "error-msg");
        return;
    }

    const room = rooms[gameState.currentRoom];
    const obj = room.objects[targetQuery];

    if (!obj) {
        printLine(`Object '${targetQuery}' not found here.`, "error-msg");
        return;
    }

    const actualItem = gameState.inventory[itemIndex];
    const walkX = obj.x + obj.w / 2;
    const walkY = Math.min(Math.max(obj.y + obj.h + 10, 200), 380);

    player.walkTo(walkX, walkY, () => {
        player.state = "interacting";

        // Logic check: Toggle switches in Power Room
        if (gameState.currentRoom === "Power Room" && targetQuery.includes("switch")) {
            // Note: Switches don't require item usage strictly, but we can support use or direct interaction.
            // Let's make it direct, but if they try to "use keycard on switch" it fails.
            printLine(`Using '${actualItem.name}' on switch has no effect. Inspect or just type 'use [switch_name]'.`, "error-msg");
            audio.playError();
            player.state = "idle";
        } 
        else if (actualItem.name === "Security Keycard" && targetQuery === "gate_panel") {
            audio.playSuccess();
            typeStoryText("Keycard inserted successfully. Status updated: CARD AUTHENTICATED.\nPlease enter the verification code to open the blast hangar: 'decrypt [code]'");
            player.state = "idle";
        }
        else {
            printLine(`Using '${actualItem.name}' on '${obj.name}' does nothing.`, "error-msg");
            audio.playError();
            player.state = "idle";
        }
    });
}

function handleInventory() {
    if (gameState.inventory.length === 0) {
        printLine("No active digital assets found in local inventory storage.", "system");
    } else {
        printLine("LOCAL INVENTORY ASSETS:", "system");
        gameState.inventory.forEach(item => {
            printLine(`  ${item.icon}  ${item.name}`, "story");
        });
    }
}

function handleGo(dir) {
    if (!dir) {
        printLine("Specify a direction or route (east, west).", "error-msg");
        return;
    }

    const room = rooms[gameState.currentRoom];
    const destination = room.adjacent[dir];

    if (!destination) {
        printLine(`Cannot move '${dir}'. No path detected.`, "error-msg");
        audio.playError();
        return;
    }

    // Lock gate checks
    if (gameState.currentRoom === "Server Room" && dir === "east" && !gameState.puzzles.laserDisabled) {
        printLine("The high-intensity security lasers block the way. Disable them first.", "error-msg");
        audio.playError();
        return;
    }

    if (gameState.currentRoom === "Research Lab" && dir === "east" && !gameState.puzzles.labDoorUnlocked) {
        printLine("The Vault Gate is sealed shut. Decrypt the door using the keypad passcode.", "error-msg");
        audio.playError();
        return;
    }

    if (gameState.currentRoom === "Power Room" && dir === "east" && !gameState.puzzles.powerRestored) {
        printLine("The eastern exit door is locked. Restore power to the deck by engaging the three core switches.", "error-msg");
        audio.playError();
        return;
    }

    let targetX = player.x;
    let targetY = player.y;

    if (dir === "east") { targetX = canvas.width - 20; }
    else if (dir === "west") { targetX = 20; }

    printLine(`Moving to ${destination.toUpperCase()}...`, "system");

    player.walkTo(targetX, targetY, () => {
        canvas.style.opacity = 0;
        setTimeout(() => {
            transitionToRoom(destination, dir);
            canvas.style.opacity = 1;
        }, 300);
    });
}

// Support direct custom command interaction for switches in Power Room
function togglePowerSwitch(switchKey) {
    const obj = rooms["Power Room"].objects[switchKey];
    if (obj.active) {
        printLine(`${obj.name} is already activated.`, "system");
        return;
    }

    const walkX = obj.x + obj.w / 2;
    const walkY = obj.y + obj.h + 15;

    player.walkTo(walkX, walkY, () => {
        player.state = "interacting";
        obj.active = true;
        gameState.powerSwitches.push(switchKey);
        audio.playSuccess();
        printLine(`${obj.name} flipped to ACTIVE.`, "success-msg");

        // Verify sequence
        const expected = ["switch_beta", "switch_alpha", "switch_gamma"];
        const currentLength = gameState.powerSwitches.length;
        
        let correct = true;
        for (let idx = 0; idx < currentLength; idx++) {
            if (gameState.powerSwitches[idx] !== expected[idx]) {
                correct = false;
                break;
            }
        }

        if (!correct) {
            // Failure: Reset and damage
            audio.playError();
            typeStoryText("SYSTEM ERROR: ELECTRICAL CHARGE SHORT-CIRCUIT. Switches reset.", () => {
                damagePlayer(15);
                resetPowerSwitches();
            });
        } else if (currentLength === 3) {
            // Correct sequence completed!
            gameState.puzzles.powerRestored = true;
            rooms["Power Room"].objects["east_door"] = {
                name: "Hangar Corridor Door",
                x: 560, y: 220, w: 30, h: 100,
                color: "var(--neon-green)"
            };
            audio.playAccessGranted();
            typeStoryText("POWER CORE ONLINE. Energy surges through exit gate conduits. Exit hangar corridor has unlocked!", () => {
                awardXP(40);
                gameState.objective = "PROCEED TO THE EXIT GATE AND ESCAPE";
                updateHUD();
            });
        }
        player.state = "idle";
    });
}

function resetPowerSwitches() {
    gameState.powerSwitches = [];
    rooms["Power Room"].objects["switch_alpha"].active = false;
    rooms["Power Room"].objects["switch_beta"].active = false;
    rooms["Power Room"].objects["switch_gamma"].active = false;
}

// Override inspect/open for direct usage command triggers on switches
const originalExecuteCommand = executeCommand;
executeCommand = function(rawCommand) {
    const parts = rawCommand.toLowerCase().trim().split(" ");
    const cmd = parts[0];
    const target = parts.slice(1).join("_");

    if (gameState.currentRoom === "Power Room" && (cmd === "use" || cmd === "open" || cmd === "activate") && target.includes("switch")) {
        printLine(`guest@neural_breach:~$ ${rawCommand}`, "command");
        togglePowerSwitch(target);
    } else {
        originalExecuteCommand(rawCommand);
    }
};

function transitionToRoom(roomName, fromDir = "west") {
    gameState.currentRoom = roomName;
    const room = rooms[roomName];

    if (fromDir === "east") {
        player.x = 40;
        player.y = 280;
    } else if (fromDir === "west") {
        player.x = canvas.width - 50;
        player.y = 280;
    }

    player.targetX = player.x;
    player.targetY = player.y;

    document.getElementById("room-name-display").innerText = room.displayName;
    document.getElementById("room-name-display").style.color = room.color;

    typeStoryText(room.description);

    // Update objectives
    if (roomName === "Security Office" && !gameState.puzzles.keycardAcquired) {
        gameState.objective = "INSPECT DESK TO ACQUIRE SECURITY KEYCARD";
    } else if (roomName === "Server Room" && !gameState.puzzles.laserDisabled) {
        gameState.objective = "HACK SERVER TERMINAL TO DISABLE LASER GRID";
    } else if (roomName === "Research Lab" && !gameState.puzzles.labDoorUnlocked) {
        gameState.objective = "DECRYPT DOOR VIA LAB CODE HINTS";
    } else if (roomName === "Power Room" && !gameState.puzzles.powerRestored) {
        gameState.objective = "ACTIVATE SWITCHES IN CORRECT ORDER (BETA->ALPHA->GAMMA)";
    }

    updateHUD();
}

// ==========================================
// CORE HELPERS (Inventory, XP, HUD, Ending)
// ==========================================
function addToInventory(name, icon) {
    gameState.inventory.push({ name, icon });
    updateInventoryUI();
}

function updateInventoryUI() {
    const list = document.getElementById("inventory-list");
    list.innerHTML = "";
    if (gameState.inventory.length === 0) {
        list.innerHTML = '<div class="inventory-empty">No items detected in local storage.</div>';
    } else {
        gameState.inventory.forEach(item => {
            const div = document.createElement("div");
            div.className = "inventory-item";
            div.innerHTML = `<span class="item-icon">${item.icon}</span> ${item.name}`;
            list.appendChild(div);
        });
    }
}

function awardXP(amount) {
    gameState.xp += amount;
    updateHUD();
    printLine(`>> DATA COGNITION XP GAINED: +${amount} XP`, "success-msg");
    audio.playSuccess();
}

function damagePlayer(amount) {
    gameState.health = Math.max(0, gameState.health - amount);
    updateHUD();
    printLine(`>> WARNING: DIRECT NERVE SHOCK. DAMAGE TAKEN: -${amount} HP`, "error-msg");
    
    if (gameState.health <= 0) {
        audio.playError();
        typeStoryText("CRITICAL INTERRUPT. Your cognitive systems have flatlined. Game Over.\n\nType 'reboot' or refresh the page to retry.");
        gameState.objective = "TERMINAL FAILURE: YOU DIED";
        updateHUD();
    }
}

function updateHUD() {
    document.getElementById("health-bar-fill").style.width = `${gameState.health}%`;
    document.getElementById("health-val").innerText = `${gameState.health}/100`;
    document.getElementById("xp-val").innerText = `${gameState.xp} XP`;
    document.getElementById("objective-val").innerText = gameState.objective.toUpperCase();

    const bar = document.getElementById("health-bar-fill");
    if (gameState.health > 50) {
        bar.style.background = "linear-gradient(90deg, var(--neon-blue), #00ff66)";
    } else if (gameState.health > 20) {
        bar.style.background = "linear-gradient(90deg, #ff9900, #ff5e00)";
    } else {
        bar.style.background = "linear-gradient(90deg, var(--neon-pink), #ff0000)";
    }
}

function triggerEnding() {
    gameState.isTerminalTyping = true;
    canvas.style.opacity = 0;
    
    audio.playSuccess();
    
    setTimeout(() => {
        document.getElementById("game-container").innerHTML = `
            <div class="intro-container" style="margin-top: 15vh; animation: slide-in 1.5s ease-out;">
                <h1 class="glitch-title" data-text="MISSION SUCCESSFUL" style="font-size: 3rem; text-shadow: 0 0 15px var(--neon-green); color: var(--neon-green);">MISSION SUCCESSFUL</h1>
                <p class="subtitle" style="color: var(--neon-blue); text-shadow: var(--glow-blue);">Escape Pod Launched</p>
                <div class="intro-terminal" style="min-height: 200px; border-color: var(--neon-green); box-shadow: inset 0 0 20px rgba(0, 255, 102, 0.15);">
                    <div class="intro-line success">>> Escape capsule engines burning fuel...</div>
                    <div class="intro-line success">>> All security nodes bypassed.</div>
                    <div class="intro-line success">>> Facility database breached and downloaded.</div>
                    <div class="intro-line highlight" style="color: #fff; margin-top: 15px;">Final Score: ${gameState.xp} Cognition XP</div>
                    <div class="intro-line highlight" style="color: #fff;">System Integrity: ${gameState.health}% Health</div>
                </div>
                <button onclick="location.reload()" class="neon-btn" style="border-color: var(--neon-green); color: var(--neon-green); box-shadow: 0 0 10px rgba(0, 255, 102, 0.4);">RUN REBOOT PROTOCOL</button>
            </div>
        `;
    }, 1000);
}

// Audio Toggle Button
const audioToggle = document.getElementById("audio-toggle");
const audioIcon = document.getElementById("audio-icon");

audioToggle.addEventListener("click", () => {
    const isEnabled = audio.toggle();
    audioIcon.innerText = isEnabled ? "🔊" : "🔇";
});

// Run Cinematic Intro on page load
runIntro();

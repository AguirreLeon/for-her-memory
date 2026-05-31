const screen1 = document.getElementById('screen1');
const screen2 = document.getElementById('screen2');
const screen3 = document.getElementById('screen3');

const cineSeq = document.getElementById('cinematic-seq');
const cineText = document.getElementById('cine-text');

const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnLoop = document.getElementById('btn-loop');
const finalCardElement = document.getElementById('final-card-element');
const btnUltimoMensaje = document.getElementById('btn-ultimo-mensaje');

const audioIntro = document.getElementById('audio-intro');
const audioBody = document.getElementById('audio-body');
const audioFinal = document.getElementById('audio-final');
const audioMusic4 = document.getElementById('audio-music4');

const neonScene = document.getElementById('neon-scene');
const mensajeXimena = document.getElementById('mensaje-ximena');

const canvasFuegos = document.getElementById('lienzoFuegos');
const ctxFuegos = canvasFuegos.getContext('2d', { willReadFrequently: true });

let particulas = [];
let particulasTexto = [];
let cohete = { x: 0, y: 0, objetivoY: 0, velocidad: 3, explotado: false };
let animandoFuegos = false;
let animandoTexto = false;
let multiplicadorVelocidad = 1;

const frasesTexto = [
    ["Te agradezco por haberme brindado", "una amistad tan duradera,"],
    ["por cada momento, cada conversación", "y cada recuerdo que se quedó presente en mi"],
    ["No sabes lo mucho que significas para mi,", "y quizás más de lo que imaginas."],
    ["<33"]
];

function redimensionarCanvas() {
    canvasFuegos.width = window.innerWidth;
    canvasFuegos.height = window.innerHeight;
}
window.addEventListener('resize', redimensionarCanvas);
redimensionarCanvas();

class ParticulaFuego {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.color = color;
        const angulo = Math.random() * Math.PI * 2;
        
        const vel = Math.random() * 35 + 10;
        this.vx = Math.cos(angulo) * vel;
        this.vy = Math.sin(angulo) * vel;
        this.friccion = 0.985;
        this.gravedad = Math.random() * 0.07 + 0.015; 
        
        this.radioBase = Math.random() * 2.5 + 0.5;
    }
    actualizar() {
        this.vx *= this.friccion; 
        this.vy *= this.friccion;
        this.vy += this.gravedad;
        
        this.x += this.vx * multiplicadorVelocidad; 
        this.y += this.vy * multiplicadorVelocidad;
    }
    dibujar() {
        ctxFuegos.save(); 
        ctxFuegos.beginPath();
        ctxFuegos.arc(this.x, this.y, this.radioBase, 0, Math.PI * 2);
        ctxFuegos.fillStyle = this.color;
        ctxFuegos.fill(); 
        ctxFuegos.restore();
    }
}

class ParticulaTexto {
    constructor(tx, ty) {
        this.x = canvasFuegos.width / 2 + (Math.random() - 0.6) * 500;
        this.y = canvasFuegos.height / 2 + (Math.random() - 0.6) * 500;
        this.targetX = tx;
        this.targetY = ty;
        
        this.size = Math.random() * 1.0 + 0.7;
        
        this.color = `rgba(255, 245, 230, ${Math.random() * 0.4 + 0.6})`; 
        this.ease = Math.random() * 0.04 + 0.02; 
        
        this.alpha = 1;
        this.desaparecer = false; 
    }
    actualizar() {
        this.x += (this.targetX - this.x) * this.ease;
        this.y += (this.targetY - this.y) * this.ease;
        
        if (this.desaparecer) {
            this.alpha -= 0.015; 
        }
    }
    dibujar() {
        if (this.alpha <= 0) return;
        ctxFuegos.save();
        ctxFuegos.globalAlpha = this.alpha;
        ctxFuegos.fillStyle = this.color;
        ctxFuegos.fillRect(this.x, this.y, this.size, this.size);
        ctxFuegos.restore();
    }
}

function explotar() {
    const colores = ['#ffffff', '#ffe082', '#ffab91', '#81d4fa', '#a5d6a7', '#fff59d', '#e1bee7'];
    const cantidad = 4000;
    for (let i = 0; i < cantidad; i++) {
        particulas.push(new ParticulaFuego(cohete.x, cohete.y, colores[Math.floor(Math.random() * colores.length)]));
    }
}

function animarFuegos() {
    if (!animandoFuegos) return;

    ctxFuegos.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctxFuegos.fillRect(0, 0, canvasFuegos.width, canvasFuegos.height);

    if (!cohete.explotado) {
        ctxFuegos.beginPath(); 
        ctxFuegos.arc(cohete.x, cohete.y, 4, 0, Math.PI * 2);
        ctxFuegos.fillStyle = '#fff'; 
        ctxFuegos.fill();
        cohete.y -= cohete.velocidad;

        if (cohete.y <= cohete.objetivoY) {
            cohete.explotado = true;
            explotar();

            multiplicadorVelocidad = 0.2; 
            let slowMoInterval = setInterval(() => {
                multiplicadorVelocidad += 0.03; 
                if (multiplicadorVelocidad >= 1) {
                    multiplicadorVelocidad = 1;
                    clearInterval(slowMoInterval);
                }
            }, 60);

            setTimeout(() => {
                neonScene.classList.add('active');
                iniciarLucesBlancas();
            }, 1000);

            setTimeout(() => {
                mensajeXimena.style.display = 'block';
                mensajeXimena.classList.add('visible');
            }, 4000); 

            setTimeout(() => {
                mensajeXimena.classList.add('fade-out');
                setTimeout(() => {
                    btnUltimoMensaje.classList.remove('hidden');
                    btnUltimoMensaje.classList.add('visible');
                }, 2000); 
            }, 11000); 
        }
    } else {
        for (let i = particulas.length - 1; i >= 0; i--) {
            particulas[i].actualizar();
            particulas[i].dibujar();
            if (particulas[i].y > canvasFuegos.height + 50) particulas.splice(i, 1);
        }
    }
    requestAnimationFrame(animarFuegos);
}

function obtenerCoordenadasTexto(lineas) {
    const tCanvas = document.createElement('canvas');
    const tCtx = tCanvas.getContext('2d', { willReadFrequently: true });
    tCanvas.width = canvasFuegos.width; 
    tCanvas.height = canvasFuegos.height;
    
    const fontSize = Math.min(canvasFuegos.width / 22, 45);
    tCtx.font = `600 ${fontSize}px 'Outfit', sans-serif`;
    tCtx.fillStyle = 'white'; 
    tCtx.textAlign = 'center'; 
    tCtx.textBaseline = 'middle';

    const lineHeight = fontSize * 1.4;
    const startY = tCanvas.height / 2 - ((lineas.length - 1) * lineHeight) / 2;
    lineas.forEach((linea, index) => tCtx.fillText(linea, tCanvas.width / 2, startY + index * lineHeight));

    const imgData = tCtx.getImageData(0, 0, tCanvas.width, tCanvas.height).data;
    const coordenadas = [];
    const gap = 2; 

    for (let y = 0; y < tCanvas.height; y += gap) {
        for (let x = 0; x < tCanvas.width; x += gap) {
            if (imgData[(y * tCanvas.width + x) * 4 + 3] > 128) {
                coordenadas.push({ x, y });
            }
        }
    }
    return coordenadas;
}

function cambiarFaseTexto(faseIndex) {
    if (faseIndex >= frasesTexto.length) {
        for (let i = 0; i < particulasTexto.length; i++) {
            particulasTexto[i].targetX = particulasTexto[i].x + (Math.random() - 0.5) * 400;
            particulasTexto[i].targetY = particulasTexto[i].y + (Math.random() - 0.5) * 400;
            particulasTexto[i].desaparecer = true; 
        }

        canvasFuegos.style.transition = "opacity 2.5s ease-in-out";
        canvasFuegos.style.opacity = "0";
        
        setTimeout(() => {
            animandoTexto = false;
            ctxFuegos.clearRect(0, 0, canvasFuegos.width, canvasFuegos.height);
        }, 3000);
        return;
    }

    const nuevasCoordenadas = obtenerCoordenadasTexto(frasesTexto[faseIndex]);
    nuevasCoordenadas.sort(() => Math.random() - 0.5);

    if (particulasTexto.length < nuevasCoordenadas.length) {
        const diff = nuevasCoordenadas.length - particulasTexto.length;
        for (let i = 0; i < diff; i++) particulasTexto.push(new ParticulaTexto(canvasFuegos.width/2, canvasFuegos.height/2));
    } else if (particulasTexto.length > nuevasCoordenadas.length) {
        particulasTexto.splice(nuevasCoordenadas.length); 
    }

    for (let i = 0; i < particulasTexto.length; i++) {
        particulasTexto[i].targetX = nuevasCoordenadas[i].x;
        particulasTexto[i].targetY = nuevasCoordenadas[i].y;
        particulasTexto[i].x += (Math.random() - 0.5) * 300; 
        particulasTexto[i].y += (Math.random() - 0.5) * 300;
    }

    let tiempoLectura = 6500; 
    if (faseIndex === 0) {
        tiempoLectura = 9000; 
    } else if (faseIndex === 1 || faseIndex === 2) {
        tiempoLectura = 8500; 
    } else if (faseIndex === 3) {
        tiempoLectura = 5500; 
    }
    
    setTimeout(() => { cambiarFaseTexto(faseIndex + 1); }, tiempoLectura);
}

function animarTextos() {
    if (!animandoTexto) return;
    ctxFuegos.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctxFuegos.fillRect(0, 0, canvasFuegos.width, canvasFuegos.height);
    for (let i = 0; i < particulasTexto.length; i++) {
        particulasTexto[i].actualizar();
        particulasTexto[i].dibujar();
    }
    requestAnimationFrame(animarTextos);
}

function iniciarLucesBlancas() {
    neonScene.innerHTML = '';
    const cantidad = window.innerWidth < 768 ? 40 : 80;
    for(let i = 0; i < cantidad; i++) {
        const p = document.createElement('div');
        p.className = 'neon-mote';
        p.style.width = p.style.height = `${Math.random() * 6 + 2}px`;
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${110 + Math.random() * 20}%`;
        p.style.animationDuration = `${15 + Math.random() * 15}s`;
        p.style.animationDelay = `${Math.random() * 5}s`;
        if (i % 3 === 0) p.style.filter = 'blur(2px)';
        neonScene.appendChild(p);
    }
}

const sequenceMessages = [
  "no sabía muy bien cómo empezar...",
  "de modo que escribirte algo por chat se sentía muy simple",
  "así que me puse a crear...",
  "quería brindarte algo diferente",
  "algo que se acoplará a ti",
  "y notes lo mucho que te apreciaba",
  "porque sinceramente, me he acostumbrado demasiado a ti",
  "a pesar de los conflictos que sucedieron...",
  "nunca perdí la esperanza de volver a encontrarte",
  "tienes una vibra muy agradable, ¿sabes?",
  "haces que todo se siénta más ligero sin siquiera intentarlo",
  "y sé que a veces las cosas se ponen difíciles",
  "aunque no pude haberlo solucionado en su debido tiempo...",
  "podría al menos demostrarlo en el momento",
  "para que sepas que nunca estuviste sola",
  "así que...",
  "espero sea de tu agrado."
];

function showScreen(target) {
  [screen1, screen2, screen3].forEach(s => {
    s.classList.remove('active');
    setTimeout(() => {
      s.style.display = s.classList.contains('active') ? 'flex' : 'none';
    }, 1500);
  });
  
  target.style.display = 'flex';
  setTimeout(() => target.classList.add('active'), 80);
}

async function playCinematicSequence() {
  cineSeq.style.pointerEvents = 'auto';
  
  for (let i = 0; i < sequenceMessages.length; i++) {
    cineText.textContent = sequenceMessages[i];
    cineText.classList.remove('out');
    cineText.classList.add('visible');
   
    let tiempoSecuencia = (i === 0) ? 4500 : 2900;
    await new Promise(r => setTimeout(r, tiempoSecuencia));
    
    cineText.classList.remove('visible');
    cineText.classList.add('out');
    
    if (i === sequenceMessages.length - 1) {
      fadeAudioOut(audioIntro, () => {});
    }
    
    await new Promise(r => setTimeout(r, 1400));
  }
  
  cineSeq.style.pointerEvents = 'none';
  showScreen(screen2);
  fadeAudioIn(audioBody);
}

function fadeAudioOut(audioElement, callback) {
  let vol = audioElement.volume;
  const fadeInterval = setInterval(() => {
    vol -= 0.02;
    if (vol <= 0) {
      audioElement.pause();
      audioElement.volume = 1;
      clearInterval(fadeInterval);
      if (callback) callback();
    } else {
      audioElement.volume = vol;
    }
  }, 60);
}

function fadeAudioIn(audioElement) {
  audioElement.volume = 0;
  audioElement.play().catch(() => {});
  let vol = 0;
  const fadeInterval = setInterval(() => {
    vol += 0.02;
    if (vol >= 1) {
      audioElement.volume = 1;
      clearInterval(fadeInterval);
    } else {
      audioElement.volume = vol;
    }
  }, 60);
}

btnStart.addEventListener('click', () => {
  audioIntro.volume = 0;
  fadeAudioIn(audioIntro);
  
  screen1.classList.remove('active');
  setTimeout(() => screen1.style.display = 'none', 1500);
  
  setTimeout(() => {
    playCinematicSequence();
  }, 1000);
});

btnNext.addEventListener('click', () => {
  screen2.classList.remove('active');
  setTimeout(() => screen2.style.display = 'none', 1500);
  
  document.body.classList.add('dark-mode');
  
  setTimeout(() => {
    showScreen(screen3);
  }, 2200);
});

btnLoop.addEventListener('click', () => {
  btnLoop.classList.add('ripple-effect');
  
  fadeAudioOut(audioBody, () => {
    fadeAudioIn(audioFinal);
  });
  
  setTimeout(() => {
    finalCardElement.classList.add('fade-out');
    document.body.classList.remove('dark-mode');
    document.body.classList.add('deep-dark-mode');
    
    canvasFuegos.style.display = 'block';
    canvasFuegos.style.transition = 'none';
    canvasFuegos.style.opacity = '1';
    
    cohete.explotado = false;
    particulas = [];
    multiplicadorVelocidad = 1;
    
    animandoFuegos = true;
    cohete.x = canvasFuegos.width / 2;
    cohete.y = canvasFuegos.height;
    cohete.objetivoY = canvasFuegos.height / 2;
    animarFuegos();
  }, 1000);
});

btnUltimoMensaje.addEventListener('click', () => {
    btnUltimoMensaje.style.display = 'none'; 

    audioFinal.pause();
    audioFinal.currentTime = 0;
    
    audioMusic4.volume = 1;
    audioMusic4.play().catch(()=>console.log("Audio desactivado"));

    animandoFuegos = false; 
    
    canvasFuegos.style.transition = 'none';
    canvasFuegos.style.opacity = '1';
    ctxFuegos.clearRect(0, 0, canvasFuegos.width, canvasFuegos.height);
    
    animandoTexto = true;
    animarTextos();
    cambiarFaseTexto(0);
});

document.querySelectorAll('.screen').forEach(s => {
  if (!s.classList.contains('active')) s.style.display = 'none';
});
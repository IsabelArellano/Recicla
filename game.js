// elementos del DOM
const waste = document.getElementById("waste");
const bins = document.querySelectorAll(".bin");

const pointsText = document.getElementById("points");
const errorsText = document.getElementById("errors");
const levelText = document.getElementById("level");
const levelMessage = document.getElementById("levelMessage");
const timerText = document.getElementById("timer");

const playButton = document.getElementById("playButton");
const gameArea = document.getElementById("gameArea");
const score = document.getElementById("score");
const gameDescription = document.getElementById("gameDescription");

const codeScreen = document.getElementById("codeScreen");
const codeInput = document.getElementById("codeInput");
const codeButton = document.getElementById("codeButton");
const codeMessage = document.getElementById("codeMessage");

// puntuación y nivel
let points = 0;
let errors = 0;
let level = 0;
const maxLevel = 5;
const baseSpeed = 1.5;

// posición y velocidad
let positionY = 0;
let positionX = 320;
let speed = baseSpeed;

// cronómetro
let startTime, timerInterval;

// residuos
const residuos = [
    {img:"imagenes_residuos/jeringa.png", tipo:"tipo2"},
    {img:"imagenes_residuos/guantes.png", tipo:"tipo2"},
    {img:"imagenes_residuos/citoestatico.png", tipo:"tipo4"},
    {img:"imagenes_residuos/bisturi.png", tipo:"tipo3"},
    {img:"imagenes_residuos/radiografia.png", tipo:"tipo4"},
];

let residuoActual;
let fallInterval;

// códigos permitidos
const codes = ["5-8-2-6","2-3-7-4","7-1-4-3","4-6-9-1"];

// verificar código
codeButton.addEventListener("click", () => {
    if(codes.includes(codeInput.value.trim())){
        codeScreen.style.display = "none";
        gameDescription.style.display = "flex";
        codeMessage.textContent = "";
    } else {
        codeMessage.textContent = "❌ Código incorrecto";
    }
});

// iniciar juego
playButton.addEventListener("click", () => {
    gameDescription.style.display = "none";
    gameArea.style.display = "block";
    score.style.display = "block";
    timerText.style.display = "block";

    points = 0; errors = 0; level = 0; speed = baseSpeed;
    pointsText.textContent = points;
    errorsText.textContent = errors;
    levelText.textContent = level;
    levelMessage.style.display = "none";

    // iniciar cronómetro
    startTime = new Date();
    timerText.textContent = "00:00";
    if(timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);

    nuevoResiduo();
    if(fallInterval) clearInterval(fallInterval);
    fallInterval = setInterval(fall, 20);
});

// actualizar cronómetro
function updateTimer(){
    const now = new Date();
    const elapsed = Math.floor((now - startTime)/1000);
    const mins = String(Math.floor(elapsed/60)).padStart(2,'0');
    const secs = String(elapsed%60).padStart(2,'0');
    timerText.textContent = `${mins}:${secs}`;
}

// generar nuevo residuo
function nuevoResiduo(){
    const random = Math.floor(Math.random() * residuos.length);
    residuoActual = residuos[random];
    waste.src = residuoActual.img;
    waste.dataset.type = residuoActual.tipo;
    positionY = 0;
    positionX = Math.random() * 600;
    waste.style.top = positionY + "px";
    waste.style.left = positionX + "px";
}

// caída
function fall(){
    positionY += speed;
    waste.style.top = positionY + "px";
    if(positionY > 420){
        checkCollision();
        nuevoResiduo();
    }
}

// detectar colisión
function checkCollision(){
    let wasteRect = waste.getBoundingClientRect();
    let acertado = false;
    bins.forEach(bin => {
        let binRect = bin.getBoundingClientRect();
        if(wasteRect.left < binRect.right && wasteRect.right > binRect.left && wasteRect.bottom > binRect.top){
            if(bin.dataset.type === residuoActual.tipo){
                points++;
                pointsText.textContent = points;
                acertado = true;

                const newLevel = Math.min(Math.floor(points/3), maxLevel);
                if(newLevel !== level){
                    level = newLevel;
                    speed = baseSpeed + level*1;
                    levelText.textContent = level;
                    mostrarNivel(level);
                }
            } else {
                errors++;
                errorsText.textContent = errors;
                if(points>0){points--; pointsText.textContent=points;}
            }
        }
    });
    if(!acertado){
        errors++;
        errorsText.textContent = errors;
        if(points>0){points--; pointsText.textContent=points;}
    }

    // superar juego (nivel 3)
    if(level >=3){
        levelMessage.textContent = `🎉 ¡Juego superado en ${timerText.textContent}! 🎉`;
        levelMessage.style.display = "block";
        clearInterval(fallInterval);
        clearInterval(timerInterval);
    }
}

// mostrar mensaje de nivel
function mostrarNivel(n){
    levelMessage.textContent = "🎉 ¡Nivel " + n + " alcanzado! 🎉";
    levelMessage.style.display = "block";
    setTimeout(()=>{levelMessage.style.display="none";},2000);
}

// movimiento con teclado
document.addEventListener("keydown",(e)=>{
    if(e.key==="ArrowLeft") positionX-=30;
    if(e.key==="ArrowRight") positionX+=30;
    if(positionX<0) positionX=0;
    if(positionX>640) positionX=640;
    waste.style.left = positionX+"px";
});
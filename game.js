// elementos del DOM
const waste = document.getElementById("waste");
const bins = document.querySelectorAll(".bin");

const pointsText = document.getElementById("points");
const errorsText = document.getElementById("errors");
const levelText = document.getElementById("level");
const levelMessage = document.getElementById("levelMessage");

const playButton = document.getElementById("playButton");
const gameArea = document.getElementById("gameArea");
const score = document.getElementById("score");
const gameDescription = document.getElementById("gameDescription");

// puntuación
let points = 0;
let errors = 0;

// niveles
let level = 0;
const maxLevel = 5;
const baseSpeed = 1.5;

// posición
let positionY = 0;
let positionX = 320;

// velocidad
let speed = baseSpeed;

// residuos
const residuos = [
    {img:"imagenes_residuos/jeringa.png", tipo:"tipo2"},
    {img:"imagenes_residuos/guantes.png", tipo:"tipo2"},
    {img:"imagenes_residuos/citoestatico.png", tipo:"tipo4"},
    {img:"imagenes_residuos/bisturi.png", tipo:"tipo3"},
    {img:"imagenes_residuos/radiografia.png", tipo:"tipo4"},
];

// residuo actual
let residuoActual;

// intervalo caída
let fallInterval;

// iniciar juego al pulsar play
playButton.addEventListener("click", () => {
    gameDescription.style.display = "none";
    gameArea.style.display = "block";
    score.style.display = "block";

    points = 0;
    errors = 0;
    level = 0;
    speed = baseSpeed;
    pointsText.textContent = points;
    errorsText.textContent = errors;
    levelText.textContent = level;

    levelMessage.style.display = "none";

    nuevoResiduo();
    fallInterval = setInterval(fall, 20);
});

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

        if(wasteRect.left < binRect.right &&
           wasteRect.right > binRect.left &&
           wasteRect.bottom > binRect.top){

            if(bin.dataset.type === residuoActual.tipo){
                points++;
                pointsText.textContent = points;
                acertado = true;

                // subir nivel cada 3 aciertos (nivel 0 inicial)
                const newLevel = Math.min(Math.floor(points / 3), maxLevel);
                if(newLevel !== level){
                    level = newLevel;
                    speed = baseSpeed + level * 1;
                    levelText.textContent = level;
                    mostrarNivel(level);
                }

            } else {
                errors++;
                errorsText.textContent = errors;

                // restar un acierto si hay error
                if(points > 0){
                    points--;
                    pointsText.textContent = points;
                }
            }
        }
    });

    // si no toca ningún contenedor correcto
    if(!acertado){
        errors++;
        errorsText.textContent = errors;

        if(points > 0){
            points--;
            pointsText.textContent = points;
        }
    }

    // comprobar si se supera el juego (nivel 3)
    if(level >= 3){
        levelMessage.textContent = "🎉 ¡Juego superado! 🎉";
        levelMessage.style.display = "block";
        // detener el juego
        clearInterval(fallInterval);
    }
}

// mostrar mensaje de nivel
function mostrarNivel(n){
    levelMessage.textContent = "🎉 ¡Nivel " + n + " alcanzado! 🎉";
    levelMessage.style.display = "block";
    setTimeout(() => {
        levelMessage.style.display = "none";
    }, 2000);
}

// movimiento con teclado
document.addEventListener("keydown", (e)=>{
    if(e.key === "ArrowLeft") positionX -= 30;
    if(e.key === "ArrowRight") positionX += 30;

    // límites
    if(positionX < 0) positionX = 0;
    if(positionX > 640) positionX = 640;

    waste.style.left = positionX + "px";
});
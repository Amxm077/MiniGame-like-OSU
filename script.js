/* Pfxtv 'nj hfcibahjdsdfnm ))) */

const form = document.querySelector(".form");
const input = document.querySelector(".time-input");
const gameArea = document.querySelector(".game-area");
const timerEl = document.querySelector(".timer");
const scoreEl = document.querySelector(".score");
const recordEl = document.querySelector(".record");

let game = {
    time: 0,
    score: 0,
    isPlaying: false,
    difficulty: "easy"
};

let record = localStorage.getItem("record") || 0;
recordEl.textContent = record;

const settings = {
    easy: { spawn: 750, size: [50, 80], life: 1200 },
    medium: { spawn: 500, size: [30, 60], life: 1000 },
    hard: { spawn: 350, size: [22, 40], life: 900 }
};

let timerInterval = null;
let spawnInterval = null;

const difficultyButtons = document.querySelectorAll(".difficulty button");

difficultyButtons.forEach(btn => {
    btn.onclick = () => {

        difficultyButtons.forEach(b => b.classList.remove("active"));

        btn.classList.add("active");

        game.difficulty = btn.dataset.level;
    };
});


form.addEventListener("submit", e => {
    e.preventDefault();

    let time = Number(input.value);

    if (time > 0) {
        startGame(time);
    }
});

function startGame(seconds) {
    resetGame();

    let countdown = 3;

    let cd = setInterval(() => {
        timerEl.textContent = "Старт через: " + countdown;
        countdown--;

        if (countdown < 0) {
            clearInterval(cd);
            game.isPlaying = true;
            startTimer(seconds);
            startSpawn();
        }
    }, 1000);
}

function startTimer(seconds) {
    game.time = seconds;

    timerInterval = setInterval(() => {
        timerEl.textContent = game.time;
        game.time--;

        if (game.time < 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

function startSpawn() {
    let s = settings[game.difficulty];

    spawnInterval = setInterval(() => {
        if (!game.isPlaying) {
            clearInterval(spawnInterval);
            return;
        }

        createShape();
    }, s.spawn);
}


function createHitEffect(x, y, size, color) {
    let effect = document.createElement("div");
    effect.classList.add("hit-effect");

    effect.style.width = size + "px";
    effect.style.height = size + "px";
    effect.style.left = x + "px";
    effect.style.top = y + "px";
    effect.style.border = "3px solid " + color;

    gameArea.appendChild(effect);

    setTimeout(() => {
        effect.remove();
    }, 400);
}

function createShape() {
    let s = settings[game.difficulty];

    let shape = document.createElement("div");
    shape.classList.add("shape");

    let size = rand(s.size[0], s.size[1]);

    shape.style.width = size + "px";
    shape.style.height = size + "px";

    shape.style.left = rand(0, 500 - size) + "px";
    shape.style.top = rand(0, 500 - size) + "px";

    shape.style.backgroundColor = randColor();
    shape.style.clipPath = randShape();

    shape.onclick = () => {
        if (!game.isPlaying) return;

        game.score++;
        scoreEl.textContent = game.score;


        createHitEffect(
            shape.offsetLeft,
            shape.offsetTop,
            shape.offsetWidth,
            shape.style.backgroundColor
        );

        shape.remove();
    };

    gameArea.appendChild(shape);

    setTimeout(() => {
        shape.remove();
    }, s.life);
}

function endGame() {
    game.isPlaying = false;

    clearInterval(spawnInterval);

    gameArea.innerHTML = "";

    let end = document.createElement("div");
    end.classList.add("end-screen");

    let text = document.createElement("div");
    text.textContent = "Ваш счет: " + game.score;

    let restartBtn = document.createElement("button");
    restartBtn.textContent = "Играть снова";
    restartBtn.classList.add("restart-btn");

    restartBtn.onclick = resetGame;

    end.appendChild(text);
    end.appendChild(restartBtn);

    gameArea.appendChild(end);


    if (game.score > record) {
        record = game.score;
        localStorage.setItem("record", record);
        recordEl.textContent = record;
    }
}

function resetGame() {
    game.isPlaying = false;
    game.score = 0;
    game.time = 0;

    clearInterval(timerInterval);
    clearInterval(spawnInterval);

    timerEl.textContent = 0;
    scoreEl.textContent = 0;

    gameArea.innerHTML = "";
}

function rand(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
}

function randColor() {
    return `rgb(${rand(0, 255)},${rand(0, 255)},${rand(0, 255)})`;
}

function randShape() {
    const shapes = [
        "circle(50%)",
        "polygon(50% 0%, 0% 100%, 100% 100%)",
        "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
        "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"
    ];
    return shapes[rand(0, shapes.length)];
}


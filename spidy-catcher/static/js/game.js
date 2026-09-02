const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const bgImg = document.getElementById('bg-img');
const spiderImg = document.getElementById('spider-img');
const nestImg = document.getElementById('nest-img');

// UI Elements
const currentScoreEl = document.getElementById('current-score');
const highScoreEl = document.getElementById('high-score');
const livesDisplay = document.getElementById('lives-display');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const leaderboardList = document.getElementById('leaderboard-list');

// Audio
let ytPlayer;
let isMuted = false;
const muteBtn = document.getElementById('mute-btn');

function onYouTubeIframeAPIReady() {
    ytPlayer = new YT.Player('youtube-player', {
        height: '0',
        width: '0',
        videoId: 'wpKtmcmZExE', // The provided BGM video ID
        playerVars: {
            'autoplay': 1,
            'controls': 0,
            'showinfo': 0,
            'autohide': 1,
            'loop': 1,
            'playlist': 'wpKtmcmZExE' // Required for loop
        },
        events: {
            'onReady': onPlayerReady
        }
    });
}

function onPlayerReady(event) {
    // Autoplay will trigger here, but some browsers block without interaction
    event.target.setVolume(50);
}


// Game State
let isPlaying = true;
let score = 0;
let lives = 3;
let frames = 0;
let difficultyMultiplier = 1;

// Resize Canvas
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Objects
const nest = {
    x: canvas.width / 2 - 50,
    y: canvas.height - 100,
    w: 100,
    h: 40,
    color: '#8B4513',
    speed: 7,
    dx: 0
};

const spiders = [];

// Controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') nest.dx = -nest.speed;
    else if (e.key === 'ArrowRight') nest.dx = nest.speed;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') nest.dx = 0;
});

// Touch / Mouse Support
canvas.addEventListener('mousemove', (e) => {
    nest.x = e.clientX - nest.w / 2;
});

canvas.addEventListener('touchmove', (e) => {
    nest.x = e.touches[0].clientX - nest.w / 2;
});

muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    if (ytPlayer && ytPlayer.isMuted) {
        if (isMuted) ytPlayer.mute();
        else ytPlayer.unMute();
    }
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
});

// Try to play music on first interaction
document.body.addEventListener('click', () => {
    if (ytPlayer && ytPlayer.playVideo) {
        ytPlayer.playVideo();
    }
}, {once:true});


// Functions
function drawNest() {
    if (nestImg && nestImg.complete && nestImg.naturalWidth !== 0) {
        ctx.drawImage(nestImg, nest.x, nest.y, nest.w, nest.h);
    } else {
        // Basic drawing, can be replaced by an image
        ctx.fillStyle = nest.color;
        // Draw a web/nest shape
        ctx.beginPath();
        ctx.arc(nest.x + nest.w / 2, nest.y + nest.h / 2, nest.w / 2, 0, Math.PI);
        ctx.fill();
        ctx.closePath();
        
        // Web lines
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(nest.x, nest.y + nest.h/2);
        ctx.lineTo(nest.x + nest.w, nest.y + nest.h/2);
        ctx.stroke();
    }
}

function updateNest() {
    nest.x += nest.dx;
    if (nest.x < 0) nest.x = 0;
    if (nest.x + nest.w > canvas.width) nest.x = canvas.width - nest.w;
}

class Spider {
    constructor() {
        this.r = Math.random() * 15 + 20; // Larger spiders: 20 to 35 radius (40-70px width)
        this.x = Math.random() * (canvas.width - this.r * 2) + this.r;
        this.y = -this.r;
        this.speed = (Math.random() * 2 + 2) * difficultyMultiplier;
    }
    
    draw() {
        if (spiderImg && spiderImg.complete && spiderImg.naturalWidth !== 0) {
            // Draw the spider image
            ctx.drawImage(spiderImg, this.x - this.r, this.y - this.r, this.r * 2, this.r * 2);
        } else {
            // Fallback red circle
            ctx.fillStyle = '#e50914';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    update() {
        this.y += this.speed;
    }
}

function handleSpiders() {
    let spawnRate = Math.max(20, 60 - score); // Gets faster
    if (frames % spawnRate === 0) {
        spiders.push(new Spider());
    }
    
    for (let i = 0; i < spiders.length; i++) {
        let s = spiders[i];
        s.update();
        s.draw();
        
        // Collision with nest (Circle to Rectangle)
        let testX = s.x;
        let testY = s.y;
        
        if (s.x < nest.x) testX = nest.x;
        else if (s.x > nest.x + nest.w) testX = nest.x + nest.w;
        if (s.y < nest.y) testY = nest.y;
        else if (s.y > nest.y + nest.h) testY = nest.y + nest.h;
        
        let distX = s.x - testX;
        let distY = s.y - testY;
        let distance = Math.sqrt((distX*distX) + (distY*distY));
        
        if (distance <= s.r) {
            // Caught!
            score++;
            currentScoreEl.innerText = score;
            spiders.splice(i, 1);
            i--;
            
            // Difficulty scaling
            if(score % 10 === 0) difficultyMultiplier += 0.2;
            continue;
        }
        
        // Missed
        if (s.y - s.r > canvas.height) {
            spiders.splice(i, 1);
            i--;
            lives--;
            updateLivesDisplay();
            
            if (lives <= 0) {
                endGame();
            }
        }
    }
}

function updateLivesDisplay() {
    let hearts = '';
    for(let i=0; i<lives; i++) hearts += '❤️';
    for(let i=lives; i<3; i++) hearts += '🖤';
    livesDisplay.innerText = hearts;
}

function drawBackground() {
    if (bgImg.src && bgImg.complete) {
        // Draw image cover style
        const imgRatio = bgImg.width / bgImg.height;
        const canvasRatio = canvas.width / canvas.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasRatio > imgRatio) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgRatio;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgRatio;
            drawHeight = canvas.height;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }
        ctx.drawImage(bgImg, offsetX, offsetY, drawWidth, drawHeight);
        
        // Dark overlay for playability
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(0,0,canvas.width, canvas.height);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

async function endGame() {
    isPlaying = false;
    finalScoreEl.innerText = score;
    gameOverScreen.classList.remove('hidden');
    
    // Save Score to Backend
    try {
        const res = await fetch('/api/score', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({score: score})
        });
        const data = await res.json();
        if(data.success) {
            highScoreEl.innerText = data.best_score;
        }
    } catch(e) {
        console.error("Failed to save score");
    }
}

function gameLoop() {
    if (!isPlaying) return;
    
    drawBackground();
    updateNest();
    drawNest();
    handleSpiders();
    
    frames++;
    requestAnimationFrame(gameLoop);
}

// Buttons Event Listeners
document.getElementById('restart-btn').addEventListener('click', () => {
    score = 0;
    lives = 3;
    frames = 0;
    difficultyMultiplier = 1;
    spiders.length = 0;
    currentScoreEl.innerText = score;
    updateLivesDisplay();
    gameOverScreen.classList.add('hidden');
    isPlaying = true;
    gameLoop();
});

document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch('/logout', {method: 'POST'});
    window.location.href = '/';
});

document.getElementById('leaderboard-btn').addEventListener('click', async () => {
    try {
        const res = await fetch('/api/leaderboard');
        const data = await res.json();
        leaderboardList.innerHTML = '';
        data.forEach(item => {
            const li = document.createElement('li');
            if(item.is_current_user) li.classList.add('current-user');
            li.innerHTML = `<span>#${item.rank} ${item.username}</span> <span>${item.highest_score}</span>`;
            leaderboardList.appendChild(li);
        });
        leaderboardScreen.classList.remove('hidden');
    } catch(e) {
        console.error("Failed to fetch leaderboard");
    }
});

document.getElementById('close-leaderboard-btn').addEventListener('click', () => {
    leaderboardScreen.classList.add('hidden');
});

// Start Game
bgImg.onload = () => {
    // Only start game if image loads or just start immediately 
    if(isPlaying && frames === 0) gameLoop();
};
// Fallback if image already loaded or failed
setTimeout(() => {
    if(isPlaying && frames === 0) gameLoop();
}, 500);


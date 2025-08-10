const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let game = {
    cow: {
        x: canvas.width / 2,
        y: canvas.height - 100,
        width: 50,
        height: 50,
        velocityX: 0,
        velocityY: 0,
        onGround: false
    },
    camera: {
        y: 0
    },
    platforms: [],
    score: 0,
    highScore: localStorage.getItem('mooJumpHighScore') || 0,
    gameRunning: true,
    gravity: 0.5,
    jumpPower: -15,
    moonReached: false,
    lastPlatformY: 0
};

// Key controls
const keys = {
    left: false,
    right: false
};

document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
});

// Platform creation
function createPlatform(x, y, type = 'cloud') {
    return {
        x: x,
        y: y,
        width: type === 'moon' ? 60 : 80,
        height: type === 'moon' ? 60 : 20,
        type: type,
        used: false
    };
}

// Generate more platforms as needed
function generatePlatforms() {
    const minY = game.lastPlatformY - 5000; // Generate platforms 5000 pixels above the last one
    
    while (game.lastPlatformY > minY) {
        const x = Math.random() * (canvas.width - 80);
        const y = game.lastPlatformY - 120;
        game.platforms.push(createPlatform(x, y));
        game.lastPlatformY = y;
    }
}

// Initialize platforms
function initializePlatforms() {
    game.platforms = [];
    game.lastPlatformY = canvas.height - 50;
    
    // Starting platform
    game.platforms.push(createPlatform(canvas.width / 2 - 40, canvas.height - 50));
    
    // Generate initial platforms
    for (let i = 1; i < 100; i++) {
        const x = Math.random() * (canvas.width - 80);
        const y = canvas.height - 50 - (i * 120);
        game.platforms.push(createPlatform(x, y));
        game.lastPlatformY = y;
    }
    
    // Moon platform (very high up)
    game.platforms.push(createPlatform(canvas.width / 2 - 30, -8000, 'moon'));
}

// Draw cow head character
function drawCow() {
    const cow = game.cow;
    const screenY = cow.y - game.camera.y;
    
    ctx.save();
    ctx.translate(cow.x + cow.width / 2, screenY + cow.height / 2);
    
    // Head shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(2, 2, cow.width / 2, cow.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Main head shape with gradient
    const headGradient = ctx.createRadialGradient(-5, -5, 0, 0, 0, cow.width / 2);
    headGradient.addColorStop(0, '#FFFFFF');
    headGradient.addColorStop(1, '#F0F0F0');
    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, cow.width / 2 - 2, cow.height / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head outline
    ctx.strokeStyle = '#DDD';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Cow spots (more organic shapes)
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    // Spot 1 - top left
    ctx.ellipse(-15, -10, 8, 6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(-10, -15, 5, 4, 0.2, 0, Math.PI * 2);
    // Spot 2 - top right  
    ctx.ellipse(12, -8, 6, 5, 0.4, 0, Math.PI * 2);
    // Spot 3 - bottom left
    ctx.ellipse(-12, 8, 7, 5, -0.1, 0, Math.PI * 2);
    // Spot 4 - bottom right
    ctx.ellipse(10, 12, 5, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // Ears with better shape
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(-20, -15, 10, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(20, -15, 10, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear shadows
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(-22, -12, 8, 10, -0.4, 0, Math.PI * 2);
    ctx.ellipse(22, -12, 8, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner ears
    ctx.fillStyle = '#FF69B4';
    ctx.beginPath();
    ctx.ellipse(-20, -15, 6, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(20, -15, 6, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Eyes with better design
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-10, -10, 8, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -10, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye outlines
    ctx.strokeStyle = '#CCC';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Eye pupils
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(-10, -10, 4, 0, Math.PI * 2);
    ctx.arc(10, -10, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye shine - bigger and better positioned
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-12, -12, 2, 0, Math.PI * 2);
    ctx.arc(8, -12, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Smaller shine dots
    ctx.beginPath();
    ctx.arc(-8, -8, 1, 0, Math.PI * 2);
    ctx.arc(12, -8, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Snout with gradient
    const snoutGradient = ctx.createLinearGradient(0, 0, 0, 15);
    snoutGradient.addColorStop(0, '#FFB6C1');
    snoutGradient.addColorStop(1, '#FF91A4');
    ctx.fillStyle = snoutGradient;
    ctx.beginPath();
    ctx.ellipse(0, 8, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Snout outline
    ctx.strokeStyle = '#FF91A4';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Nostrils with better shape
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.ellipse(-5, 8, 2, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 8, 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Mouth - cute smile
    ctx.strokeStyle = '#2C3E50';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 16, 10, 0.1, Math.PI - 0.1);
    ctx.stroke();
    
    // Horns with better design and gradient
    const hornGradient = ctx.createLinearGradient(0, -25, 0, -35);
    hornGradient.addColorStop(0, '#D2691E');
    hornGradient.addColorStop(1, '#8B4513');
    ctx.fillStyle = hornGradient;
    
    // Left horn
    ctx.beginPath();
    ctx.moveTo(-10, -22);
    ctx.lineTo(-15, -32);
    ctx.lineTo(-8, -35);
    ctx.lineTo(-5, -25);
    ctx.closePath();
    ctx.fill();
    
    // Right horn
    ctx.beginPath();
    ctx.moveTo(10, -22);
    ctx.lineTo(15, -32);
    ctx.lineTo(8, -35);
    ctx.lineTo(5, -25);
    ctx.closePath();
    ctx.fill();
    
    // Horn highlights
    ctx.fillStyle = '#F4A460';
    ctx.beginPath();
    ctx.moveTo(-9, -23);
    ctx.lineTo(-12, -30);
    ctx.lineTo(-10, -31);
    ctx.lineTo(-7, -24);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(9, -23);
    ctx.lineTo(12, -30);
    ctx.lineTo(10, -31);
    ctx.lineTo(7, -24);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// Draw platforms
function drawPlatforms() {
    game.platforms.forEach(platform => {
        const screenY = platform.y - game.camera.y;
        
        if (screenY > -100 && screenY < canvas.height + 100) {
            if (platform.type === 'moon') {
                // Draw moon
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(platform.x + platform.width / 2, screenY + platform.height / 2, platform.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // Moon face
                ctx.fillStyle = '#FFA500';
                ctx.beginPath();
                ctx.arc(platform.x + 20, screenY + 20, 3, 0, Math.PI * 2);
                ctx.arc(platform.x + 40, screenY + 20, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = '#FFA500';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(platform.x + 30, screenY + 35, 8, 0, Math.PI);
                ctx.stroke();
            } else {
                // Draw cloud
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(platform.x + 15, screenY + 10, 15, 0, Math.PI * 2);
                ctx.arc(platform.x + 35, screenY + 10, 18, 0, Math.PI * 2);
                ctx.arc(platform.x + 55, screenY + 10, 15, 0, Math.PI * 2);
                ctx.arc(platform.x + 25, screenY, 12, 0, Math.PI * 2);
                ctx.arc(platform.x + 45, screenY, 12, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    });
}

// Collision detection
function checkCollisions() {
    const cow = game.cow;
    
    game.platforms.forEach(platform => {
        if (!platform.used && cow.velocityY > 0 &&
            cow.x < platform.x + platform.width &&
            cow.x + cow.width > platform.x &&
            cow.y + cow.height > platform.y &&
            cow.y + cow.height < platform.y + platform.height + 10) {
            
            cow.velocityY = game.jumpPower;
            platform.used = true;
            
            if (platform.type === 'moon' && !game.moonReached) {
                game.moonReached = true;
                game.score += 1000;
            }
        }
    });
}

// Game update
function update() {
    if (!game.gameRunning) return;
    
    const cow = game.cow;
    
    // Movement controls
    if (keys.left) {
        cow.velocityX = -5;
    } else if (keys.right) {
        cow.velocityX = 5;
    } else {
        cow.velocityX *= 0.8; // Friction
    }
    
    // Physics
    cow.x += cow.velocityX;
    cow.y += cow.velocityY;
    cow.velocityY += game.gravity;
    
    // Edge wrapping
    if (cow.x < -cow.width) cow.x = canvas.width;
    if (cow.x > canvas.width) cow.x = -cow.width;
    
    // Camera follow
    if (cow.y < game.camera.y + 200) {
        game.camera.y = cow.y - 200;
    }
    
    // Generate more platforms if needed
    if (cow.y < game.lastPlatformY + 2000) {
        generatePlatforms();
    }
    
    // Score update
    const newScore = Math.max(0, Math.floor((canvas.height - cow.y - game.camera.y) / 10));
    if (newScore > game.score && !game.moonReached) {
        game.score = newScore;
    }
    
    // Platform collision
    checkCollisions();
    
    // Game over check
    if (cow.y > game.camera.y + canvas.height) {
        endGame();
    }
    
    // Reset platform usage
    game.platforms.forEach(platform => {
        if (platform.y > cow.y + 50) {
            platform.used = false;
        }
    });
}

// Draw function
function draw() {
    // Clear background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e3c72');
    gradient.addColorStop(0.5, '#2a5298');
    gradient.addColorStop(1, '#87CEEB');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Stars
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 50; i++) {
        const x = (i * 73) % canvas.width;
        const y = ((i * 37) % canvas.height + game.camera.y * 0.1) % canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawPlatforms();
    drawCow();
    
    // Update UI
    document.getElementById('score').textContent = game.score;
    document.getElementById('highScore').textContent = game.highScore;
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// End game
function endGame() {
    game.gameRunning = false;
    
    if (game.score > game.highScore) {
        game.highScore = game.score;
        localStorage.setItem('mooJumpHighScore', game.highScore);
    }
    
    document.getElementById('finalScore').textContent = game.score;
    if (game.moonReached) {
        document.getElementById('moonBonus').style.display = 'block';
    }
    document.getElementById('gameOver').style.display = 'block';
}

// Restart game
function restartGame() {
    game.cow.x = canvas.width / 2;
    game.cow.y = canvas.height - 100;
    game.cow.velocityX = 0;
    game.cow.velocityY = 0;
    game.camera.y = 0;
    game.score = 0;
    game.gameRunning = true;
    game.moonReached = false;
    
    initializePlatforms();
    document.getElementById('gameOver').style.display = 'none';
    document.getElementById('moonBonus').style.display = 'none';
}

// Event listeners
document.getElementById('restartBtn').addEventListener('click', restartGame);

// Start game
initializePlatforms();
document.getElementById('highScore').textContent = game.highScore;
gameLoop();
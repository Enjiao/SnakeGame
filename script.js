// 获取游戏元素
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('start-btn');
const pauseButton = document.getElementById('pause-btn');
const restartButton = document.getElementById('restart-btn');

// 游戏配置
const gridSize = 20; // 网格大小
const tileCount = canvas.width / gridSize; // 网格数量

// 游戏状态
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let score = 0;
let speed = 7; // 初始速度

// 蛇的初始位置和速度
let snake = [
    { x: 5, y: 5 } // 蛇头位置
];
let velocityX = 0;
let velocityY = 0;
let lastVelocityX = 0;
let lastVelocityY = 0;

// 食物位置
let food = {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount)
};

// 游戏循环
let gameLoopTimeout; // 添加一个变量来跟踪setTimeout

function gameLoop() {
    if (gameOver) {
        drawGameOver();
        return;
    }
    
    if (gameRunning && !gamePaused) {
        // 清除之前的计时器，防止多个计时器同时运行
        if (gameLoopTimeout) {
            clearTimeout(gameLoopTimeout);
        }
        
        gameLoopTimeout = setTimeout(function() {
            clearCanvas();
            moveSnake();
            checkCollision();
            if (gameOver) {
                drawGameOver();
                return;
            }
            drawFood();
            drawSnake();
            drawScore();
            
            requestAnimationFrame(gameLoop);
        }, 1000 / speed);
    } else if (gamePaused) {
        // 在暂停状态下，保持绘制暂停画面
        clearCanvas();
        drawSnake();
        drawFood();
        drawScore();
        drawPaused();
        requestAnimationFrame(gameLoop);
    }
}

// 清空画布
function clearCanvas() {
    ctx.fillStyle = '#e8f5e9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = '#c8e6c9';
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= tileCount; i++) {
        // 垂直线
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        // 水平线
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
}

// 移动蛇
function moveSnake() {
    // 保存上一次的速度
    lastVelocityX = velocityX;
    lastVelocityY = velocityY;
    
    // 移动蛇身体
    for (let i = snake.length - 1; i > 0; i--) {
        snake[i] = { ...snake[i-1] };
    }
    
    // 移动蛇头
    snake[0].x += velocityX;
    snake[0].y += velocityY;
}

// 分数动画效果数组
let scoreAnimations = [];

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 创建分数增加动画
        scoreAnimations.push({
            x: head.x * gridSize,
            y: head.y * gridSize,
            value: '+10',
            opacity: 1.0,
            life: 30 // 动画持续帧数
        });
        
        // 增加蛇的长度
        snake.push({});
        
        // 每100分增加速度并显示里程碑提示
        if (score % 100 === 0) {
            speed += 1;
            
            // 创建里程碑分数动画
            scoreAnimations.push({
                x: canvas.width / 2,
                y: canvas.height / 2,
                value: `达到 ${score} 分！速度提升！`,
                opacity: 1.0,
                life: 60, // 里程碑动画持续更长时间
                isMilestone: true // 标记为里程碑动画
            });
        }
        
        // 生成新的食物
        generateFood();
    }
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver = true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            break;
        }
    }
}

// 生成食物
function generateFood() {
    let newFood;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // 确保食物不会生成在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (newFood.x === snake[i].x && newFood.y === snake[i].y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food = newFood;
}

// 绘制蛇
function drawSnake() {
    snake.forEach((segment, index) => {
        // 蛇头为深绿色，蛇身为浅绿色
        if (index === 0) {
            ctx.fillStyle = '#388e3c';
        } else {
            ctx.fillStyle = '#4caf50';
        }
        
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        
        // 绘制边框
        ctx.strokeStyle = '#2e7d32';
        ctx.lineWidth = 1;
        ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        
        // 为蛇头绘制眼睛
        if (index === 0) {
            ctx.fillStyle = 'white';
            
            // 根据移动方向确定眼睛位置
            let eyeX1, eyeY1, eyeX2, eyeY2;
            const eyeSize = gridSize / 5;
            const eyeOffset = gridSize / 3;
            
            if (velocityX === 1) { // 向右
                eyeX1 = eyeX2 = segment.x * gridSize + gridSize - eyeSize - 2;
                eyeY1 = segment.y * gridSize + eyeOffset - eyeSize;
                eyeY2 = segment.y * gridSize + gridSize - eyeOffset - eyeSize;
            } else if (velocityX === -1) { // 向左
                eyeX1 = eyeX2 = segment.x * gridSize + 2;
                eyeY1 = segment.y * gridSize + eyeOffset - eyeSize;
                eyeY2 = segment.y * gridSize + gridSize - eyeOffset - eyeSize;
            } else if (velocityY === 1) { // 向下
                eyeY1 = eyeY2 = segment.y * gridSize + gridSize - eyeSize - 2;
                eyeX1 = segment.x * gridSize + eyeOffset - eyeSize;
                eyeX2 = segment.x * gridSize + gridSize - eyeOffset - eyeSize;
            } else { // 向上或静止
                eyeY1 = eyeY2 = segment.y * gridSize + 2;
                eyeX1 = segment.x * gridSize + eyeOffset - eyeSize;
                eyeX2 = segment.x * gridSize + gridSize - eyeOffset - eyeSize;
            }
            
            ctx.fillRect(eyeX1, eyeY1, eyeSize, eyeSize);
            ctx.fillRect(eyeX2, eyeY2, eyeSize, eyeSize);
            
            // 绘制黑色瞳孔
            ctx.fillStyle = 'black';
            ctx.fillRect(eyeX1, eyeY1, eyeSize / 2, eyeSize / 2);
            ctx.fillRect(eyeX2, eyeY2, eyeSize / 2, eyeSize / 2);
        }
    });
}

// 绘制食物
function drawFood() {
    // 绘制红色苹果
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    const radius = gridSize / 2 - 2;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制苹果柄
    ctx.fillStyle = '#795548';
    ctx.fillRect(centerX - 1, food.y * gridSize + 2, 2, 4);
    
    // 绘制叶子
    ctx.fillStyle = '#4caf50';
    ctx.beginPath();
    ctx.ellipse(centerX + 3, food.y * gridSize + 4, 3, 2, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制分数
function drawScore() {
    // 更新HTML中的分数显示
    scoreElement.textContent = score;
    
    // 在画布上也显示分数
    ctx.fillStyle = '#388e3c';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`分数: ${score}`, 10, 30);
    
    // 绘制分数动画
    drawScoreAnimations();
}

// 绘制分数动画效果
function drawScoreAnimations() {
    // 遍历所有活跃的分数动画
    for (let i = 0; i < scoreAnimations.length; i++) {
        const anim = scoreAnimations[i];
        
        if (anim.isMilestone) {
            // 里程碑动画特殊效果
            ctx.fillStyle = `rgba(255, 140, 0, ${anim.opacity})`; // 橙色
            ctx.font = 'bold 28px Arial';
            ctx.textAlign = 'center';
            
            // 为里程碑添加背景
            const textWidth = ctx.measureText(anim.value).width;
            ctx.fillStyle = `rgba(0, 0, 0, ${anim.opacity * 0.7})`;
            ctx.fillRect(anim.x - textWidth/2 - 10, anim.y - 25, textWidth + 20, 40);
            
            // 绘制文本
            ctx.fillStyle = `rgba(255, 215, 0, ${anim.opacity})`; // 金色
            ctx.fillText(anim.value, anim.x, anim.y);
            
            // 里程碑动画更新
            anim.opacity -= 0.015; // 更慢的淡出
        } else {
            // 普通分数动画
            ctx.fillStyle = `rgba(255, 215, 0, ${anim.opacity})`; // 金色，带透明度
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            
            // 绘制文本
            ctx.fillText(anim.value, anim.x, anim.y);
            
            // 普通动画更新
            anim.y -= 1; // 向上移动
            anim.opacity -= 0.03; // 逐渐变透明
        }
        
        // 所有动画的生命周期更新
        anim.life--;
        
        // 移除已完成的动画
        if (anim.life <= 0 || anim.opacity <= 0) {
            scoreAnimations.splice(i, 1);
            i--;
        }
    }
}

// 绘制游戏暂停状态
function drawPaused() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
    
    // 在暂停状态下显示当前分数
    ctx.font = '20px Arial';
    ctx.fillText(`当前分数: ${score}`, canvas.width / 2, canvas.height / 2 + 40);
}

// 绘制游戏结束状态
function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText('点击"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 50);
}

// 重置游戏
function resetGame() {
    // 清除之前的游戏循环计时器
    if (gameLoopTimeout) {
        clearTimeout(gameLoopTimeout);
        gameLoopTimeout = null;
    }
    
    // 清空分数动画数组
    scoreAnimations = [];
    
    snake = [{ x: 5, y: 5 }];
    velocityX = 0;
    velocityY = 0;
    lastVelocityX = 0;
    lastVelocityY = 0;
    score = 0;
    speed = 7;
    gameOver = false;
    gameRunning = false;
    gamePaused = false;
    // 重置暂停按钮文本
    pauseButton.textContent = '暂停';
    generateFood();
    drawScore();
    clearCanvas();
    drawSnake();
    drawFood();
}

// 开始游戏
function startGame() {
    if (gameOver) {
        // 如果游戏已结束，重置游戏状态
        resetGame();
    }
    
    // 清除之前可能存在的计时器
    if (gameLoopTimeout) {
        clearTimeout(gameLoopTimeout);
        gameLoopTimeout = null;
    }
    
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        gameOver = false;
        // 如果蛇还没有移动方向，默认向右移动
        if (velocityX === 0 && velocityY === 0) {
            velocityX = 1;
            velocityY = 0;
        }
        // 重置暂停按钮文本
        pauseButton.textContent = '暂停';
        gameLoop();
    } else if (gamePaused) {
        gamePaused = false;
        // 重置暂停按钮文本
        pauseButton.textContent = '暂停';
        gameLoop();
    }
}

// 暂停游戏
function pauseGame() {
    if (gameRunning && !gameOver) {
        if (gamePaused) {
            // 如果已经暂停，则继续游戏
            gamePaused = false;
            // 清除之前可能存在的计时器
            if (gameLoopTimeout) {
                clearTimeout(gameLoopTimeout);
                gameLoopTimeout = null;
            }
            gameLoop();
        } else {
            // 如果正在运行，则暂停游戏
            gamePaused = true;
            // 清除当前的计时器
            if (gameLoopTimeout) {
                clearTimeout(gameLoopTimeout);
                gameLoopTimeout = null;
            }
        }
    }
}

// 键盘控制
document.addEventListener('keydown', function(event) {
    // 如果游戏结束，不响应键盘
    if (gameOver) return;
    
    // 方向键控制
    switch(event.key) {
        case 'ArrowUp':
            // 防止直接反向移动
            if (lastVelocityY !== 1) {
                velocityX = 0;
                velocityY = -1;
            }
            break;
        case 'ArrowDown':
            if (lastVelocityY !== -1) {
                velocityX = 0;
                velocityY = 1;
            }
            break;
        case 'ArrowLeft':
            if (lastVelocityX !== 1) {
                velocityX = -1;
                velocityY = 0;
            }
            break;
        case 'ArrowRight':
            if (lastVelocityX !== -1) {
                velocityX = 1;
                velocityY = 0;
            }
            break;
        case ' ': // 空格键暂停/继续
            if (gameRunning && !gameOver) {
                pauseGame(); // 使用pauseGame函数处理暂停/继续逻辑
            }
            break;
    }
    
    // 如果游戏尚未开始但按了方向键，自动开始游戏
    if (!gameRunning && (event.key === 'ArrowUp' || event.key === 'ArrowDown' || 
                         event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        startGame();
    }
});

// 按钮事件监听
startButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', function() {
    // 只有在游戏运行时才能暂停/继续
    if (gameRunning && !gameOver) {
        pauseGame();
        // 更新按钮文本
        if (gamePaused) {
            pauseButton.textContent = '继续';
        } else {
            pauseButton.textContent = '暂停';
        }
    }
});
restartButton.addEventListener('click', function() {
    // 清除之前可能存在的计时器
    if (gameLoopTimeout) {
        clearTimeout(gameLoopTimeout);
        gameLoopTimeout = null;
    }
    
    resetGame();
    gameRunning = false; // 确保游戏状态被重置
    gameOver = false; // 确保游戏结束状态被重置
    gamePaused = false; // 确保暂停状态被重置
    clearCanvas(); // 清空画布
    drawSnake(); // 重新绘制蛇
    drawFood(); // 重新绘制食物
    startGame(); // 开始新游戏
});

// 初始化游戏
function initGame() {
    clearCanvas();
    drawSnake();
    drawFood();
    drawScore();
}

// 页面加载完成后初始化游戏
window.onload = function() {
    initGame();
};
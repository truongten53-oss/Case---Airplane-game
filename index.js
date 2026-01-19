// ===== CANVAS =====
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let gameOver = false;

// ===== LOAD IMAGES =====
const playerImg = new Image();
playerImg.src = "./plane.png";

const enemyImg = new Image();
enemyImg.src = "./diabay.png";

const bulletImg = new Image();
bulletImg.src = "./dan.png";

// ===== BORDER - Vẽ viền Map =====
function drawBorder() {
    ctx.strokeStyle = "green";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
}

// ===== HUD - Số đạn hiện có  =====
function drawHUD() {
    ctx.fillStyle = "black";
    ctx.font = "18px Arial";
    ctx.fillText("Ammo: " + ammo, 30, canvas.height - 30);
}

// ===== PLAYER - Người chơi =====
class Player {
    constructor() {
        this.width = 40;
        this.height = 40;
        this.x = canvas.width / 2 - this.width / 2;// Căn giữa máy bay theo chiều ngang
        this.y = canvas.height - this.height - 30;// Đặt máy bay ở gần đáy màn hình
        this.speed = 12;//Tốc độ cứ mỗi lần bấm là nhày đi 12 pixel
    }
    // Vẽ Máy Bay
    draw() {
        ctx.drawImage(playerImg, this.x, this.y, this.width, this.height);
    }
    //Phương thức di chuyển
    move(dir) {
        this.x += dir * this.speed;
        if (this.x < 20) this.x = 20;
        if (this.x + this.width > canvas.width - 20)
            this.x = canvas.width - 20 - this.width;
    }
}

// ===== PLAYER BULLET (ẢNH) - Đạn người chơi =====
class Bullet {
    constructor(x, y) {
        this.size = 20; // kích thước ảnh đạn
        this.x = x;
        this.y = y;
        this.speed = 2;
    }

    update() {
        this.y -= this.speed;
    }

    draw() {
        ctx.drawImage(
            bulletImg,
            this.x,
            this.y,
            this.size,
            this.size
        );
    }
}

// ===== ENEMY BULLET - Đạn địch =====
class EnemyBullet {
    constructor(x, y) {
        this.size = 6;
        this.x = x;
        this.y = y;
        this.speed = 1;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.fillStyle = "black";
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

// ===== ENEMY - Địch =====
class Enemy {
    constructor(x, y) {
        this.size = 40;
        this.x = x;
        this.y = y;
        this.alive = true; // Nếu = fale thì biến mất
        this.speed = 0.6;
        this.direction = 1; // Biến hướng 1 là phải , -1 là trái
    }
    // Di chuyển
    update() {
        this.x += this.speed * this.direction;
        if (this.x <= 20 || this.x + this.size >= canvas.width - 20) {
            this.direction *= -1; // nghĩa là nếu là 1 * -1 sẽ là -1 chạy qua bên trái nếu là -1 * -1 sẽ 1 chạy qua phải
        }
    }

    shoot() {
        enemyBullets.push(
            new EnemyBullet(
                this.x + this.size / 2 - 3,
                this.y + this.size
            )
        );
    }

    draw() {
        if (!this.alive) return;
        ctx.drawImage(enemyImg, this.x, this.y, this.size, this.size);
    }
}

// ===== CREATE ENEMIES - Vòng lặp lồng xếp địch=====
const enemies = [];
const rows = 4; // Hàng
const cols = 8; // Cột

for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        enemies.push(new Enemy(60 + c * 80, 60 + r * 60));
    }
}

// ===== AMMO - Đạn =====
let ammo = rows * cols * 2;// Công thức tính đạn tương đương lượng địch nhân 2

// ===== OBJECTS =====
const player = new Player();//Khởi tạo người chơi
const bullets = [];
const enemyBullets = [];

// ===== COLLISION - Sử lí va trạm =====
//Đạn chúng địch
function isCollide(a, b) {
    return (
        a.x < b.x + b.size &&
        a.x + a.size > b.x &&
        a.y < b.y + b.size &&
        a.y + a.size > b.y
    );
}

function hitPlayer(b, p) {
    return (
        b.x < p.x + p.width &&
        b.x + b.size > p.x &&
        b.y < p.y + p.height &&
        b.y + b.size > p.y
    );
}

// ===== GAME LOOP =====
function gameLoop() {
    if (gameOver) {
        ctx.fillStyle = "red";
        ctx.font = "40px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2 - 130, canvas.height / 2);
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBorder();
    drawHUD();

    player.draw();

    bullets.forEach((b, bi) => {
        b.update();//Cập nhật vị trí mới
        b.draw();//Vẽ ở vị trí mới đó

        if (b.y < 0) bullets.splice(bi, 1);

        enemies.forEach(e => {
            if (e.alive && isCollide(b, e)) { // Nếu địch ống v bị trạm
                e.alive = false;//Địch chết
                bullets.splice(bi, 1);//Đạn nổ địch và đnạ biến mất
            }
        });
    });

    enemies.forEach(e => {
        if (!e.alive) return;//Chết rồi thì ko làm gì cả
        e.update();//Di chuyển qua lại
        e.draw();// Vẽ kẻ địch lên

        if (Math.random() < 0.001) { // random bắn đạn ngẫu nhiên
            e.shoot();
        }
    });

    enemyBullets.forEach((b, bi) => {
        b.update();//Đạn địch bay xuống
        b.draw();
        // Kiểm tra xem bạn có bị trúng đạn không
        if (hitPlayer(b, player)) {
            gameOver = true;//Bạn thua
        }
        // Nếu đạn địch bay quá màn hình phía dưới thì xóa đi
        if (b.y > canvas.height) {
            enemyBullets.splice(bi, 1);
        }
    });
    //Hết đnạ thì thua
    if (ammo === 0 && enemies.some(e => e.alive)) {
        gameOver = true;
    }

    if (enemies.every(e => !e.alive)) {
        ctx.fillStyle = "green";
        ctx.font = "40px Arial";
        ctx.fillText("YOU WIN!", canvas.width / 2 - 100, canvas.height / 2);
        return;
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();

// ===== CONTROLS =====
document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") player.move(-1);
    if (e.key === "ArrowRight") player.move(1);

    if (e.key === " " && ammo > 0) {
        bullets.push(
            new Bullet(
                player.x + player.width / 2 - 10,
                player.y
            )
        );
        ammo--;
    }
});

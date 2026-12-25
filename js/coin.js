document.addEventListener("DOMContentLoaded", () => {
    // 1. Встраиваем стили объёмной 3D-монеты с золотым ребром (без внешних библиотек)
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fallRainCoin {
            0% {
                transform: translateY(-100px) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
                opacity: 1;
            }
            85% {
                opacity: 1;
            }
            100% {
                transform: translateY(110vh) rotateX(720deg) rotateY(1080deg) rotateZ(360deg);
                opacity: 0;
            }
        }
        #coin-container {
            position: fixed;
            top: 20px;
            left: 20px;
            width: 200px;
            height: 200px;
            z-index: 9999;
            cursor: pointer;
            perspective: 1000px;
        }
        .vg-coin-3d {
            width: 100%;
            height: 100%;
            position: relative;
            transform-style: preserve-3d;
        }
        .vg-coin-side {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            backface-visibility: hidden;
            background-size: cover;
            background-position: center;
            border: 4px solid #ffd700; /* Золотое ребро, как в оригинале */
            box-shadow: 0 0 20px rgba(255, 215, 0, 0.25);
        }
        .vg-coin-front {
            background-image: url('images/coin-front.png');
            transform: translateZ(4px);
        }
        .vg-coin-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg) translateZ(4px);
        }
        .vg-coin-edge {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: #cca300;
            transform: translateZ(0px);
        }
        .vg-rain-drop {
            position: fixed;
            top: -80px;
            width: 55px;
            height: 55px;
            border-radius: 50%;
            border: 2px solid #ffd700;
            background-size: cover;
            background-position: center;
            z-index: 9999;
            pointer-events: none;
            animation-name: fallRainCoin;
            animation-timing-function: linear;
            animation-fill-mode: forwards;
        }
    `;
    document.head.appendChild(style);

    // 2. Создаём монетку в левом верхнем углу
    const container = document.createElement('div');
    container.id = 'coin-container';
    container.innerHTML = `
        <div class="vg-coin-3d" id="vg-coin-mesh">
            <div class="vg-coin-edge"></div>
            <div class="vg-coin-side vg-coin-front"></div>
            <div class="vg-coin-side vg-coin-back"></div>
        </div>
    `;
    document.body.appendChild(container);

    const coinMesh = document.getElementById('vg-coin-mesh');

    // 3. Вращение и ускорение при прокрутке страницы (как в оригинальном скрипте)
    let angle = 0;
    let baseSpeed = 1.2;
    let targetSpeed = baseSpeed;
    let currentSpeed = baseSpeed;
    let lastScrollTop = window.scrollY;

    window.addEventListener("scroll", () => {
        const currentScrollTop = window.scrollY;
        targetSpeed = currentScrollTop > lastScrollTop ? baseSpeed + 12 : -baseSpeed - 12;
        lastScrollTop = currentScrollTop;
    });

    function animate() {
        requestAnimationFrame(animate);
        currentSpeed += (targetSpeed - currentSpeed) * 0.08;
        targetSpeed += (baseSpeed * Math.sign(targetSpeed || 1) - targetSpeed) * 0.08;
        angle += currentSpeed;
        coinMesh.style.transform = `rotateY(${angle}deg)`;
        rendererRenderDone = true;
    }
    animate();

    // 4. Падающие монеты (180 штук) при клике — без перехода на другую страницу
    let isRaining = false;

    function spawnCoinsRain() {
        if (isRaining) return;
        isRaining = true;

        const drops = [];
        for (let i = 0; i < 180; i++) {
            const fallingCoin = document.createElement('div');
            fallingCoin.className = 'vg-rain-drop';
            fallingCoin.style.backgroundImage = Math.random() > 0.5 
                ? "url('images/coin-front.png')" 
                : "url('images/coin-back.png')";
            
            fallingCoin.style.left = (Math.random() * 98) + 'vw';
            const duration = 2 + Math.random() * 2;
            const delay = Math.random() * 1.5;
            fallingCoin.style.animationDuration = duration + 's';
            fallingCoin.style.animationDelay = delay + 's';

            document.body.appendChild(fallingCoin);
            drops.push(fallingCoin);
        }

        // Убираем монеты с экрана через 4.5 секунды
        setTimeout(() => {
            drops.forEach(d => d.remove());
            isRaining = false;
        }, 4500);
    }

    container.addEventListener('click', spawnCoinsRain);
});

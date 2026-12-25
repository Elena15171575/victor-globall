
document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes coinSoftGlow {
            0%, 100% {
                box-shadow: 0 0 16px rgba(255, 215, 0, 0.35), 0 0 32px rgba(229, 9, 20, 0.15);
            }
            50% {
                box-shadow: 0 0 26px rgba(255, 215, 0, 0.65), 0 0 48px rgba(229, 9, 20, 0.35);
            }
        }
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
            top: 22px;
            left: 22px;
            width: 115px;
            height: 115px;
            z-index: 9999;
            cursor: pointer;
            perspective: 800px;
            border-radius: 50%;
            animation: coinSoftGlow 3.5s ease-in-out infinite;
            transition: transform 0.3s ease;
        }
        #coin-container:hover {
            transform: scale(1.07);
        }
        .vg-coin-3d {
            width: 100%;
            height: 100%;
            position: relative;
            transform-style: preserve-3d;
        }
        /* Слои объёмного золотого ребра (гурта) */
        .vg-coin-layer {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: linear-gradient(135deg, #ffd700 0%, #b8860b 50%, #ffd700 100%);
            border: 1px solid #996515;
        }
        .vg-coin-side {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            backface-visibility: hidden;
            background-size: cover;
            background-position: center;
            border: 3px solid #ffd700;
            box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.6);
        }
        .vg-coin-front {
            background-image: url('images/coin-front.png');
            transform: translateZ(6px);
        }
        .vg-coin-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg) translateZ(6px);
        }
        /* Объёмные монеты в дожде */
        .vg-rain-drop {
            position: fixed;
            top: -80px;
            width: 42px;
            height: 42px;
            border-radius: 50%;
            border: 2px solid #ffd700;
            box-shadow: 0 3px 0 #b8860b, 0 0 12px rgba(255, 215, 0, 0.45);
            background-size: cover;
            background-position: center;
            z-index: 9999;
            pointer-events: none;
            transform-style: preserve-3d;
            animation-name: fallRainCoin;
            animation-timing-function: linear;
            animation-fill-mode: forwards;
        }
        @media (max-width: 768px) {
            #coin-container {
                width: 75px;
                height: 75px;
                top: 75px;
                left: 15px;
            }
            .vg-rain-drop {
                width: 30px;
                height: 30px;
            }
        }
    `;
    document.head.appendChild(style);

    // Собираем 3D-монетку с многослойным ребром толщиной 12px
    const container = document.createElement('div');
    container.id = 'coin-container';
    container.title = 'Нажми на меня';

    let edgeLayers = '';
    for (let z = -5; z <= 5; z += 1.5) {
        edgeLayers += `<div class="vg-coin-layer" style="transform: translateZ(${z}px);"></div>`;
    }

    container.innerHTML = `
        <div class="vg-coin-3d" id="vg-coin-mesh">
            ${edgeLayers}
            <div class="vg-coin-side vg-coin-front"></div>
            <div class="vg-coin-side vg-coin-back"></div>
        </div>
    `;
    document.body.appendChild(container);

    const coinMesh = document.getElementById('vg-coin-mesh');

    // Плавное вращение и ускорение от прокрутки
    let angle = 0;
    let baseSpeed = 1.1;
    let targetSpeed = baseSpeed;
    let currentSpeed = baseSpeed;
    let lastScrollTop = window.scrollY;

    window.addEventListener("scroll", () => {
        const currentScrollTop = window.scrollY;
        targetSpeed = currentScrollTop > lastScrollTop ? baseSpeed + 11 : -baseSpeed - 11;
        lastScrollTop = currentScrollTop;
    });

    function animate() {
        requestAnimationFrame(animate);
        currentSpeed += (targetSpeed - currentSpeed) * 0.08;
        targetSpeed += (baseSpeed * Math.sign(targetSpeed || 1) - targetSpeed) * 0.08;
        angle += currentSpeed;
        coinMesh.style.transform = `rotateY(${angle}deg)`;
    }
    animate();

    // Дождь из 150 объёмных монет при клике
    let isRaining = false;

    function spawnCoinsRain() {
        if (isRaining) return;
        isRaining = true;

        const drops = [];
        for (let i = 0; i < 150; i++) {
            const fallingCoin = document.createElement('div');
            fallingCoin.className = 'vg-rain-drop';
            fallingCoin.style.backgroundImage = Math.random() > 0.5 
                ? "url('images/coin-front.png')" 
                : "url('images/coin-back.png')";
            
            fallingCoin.style.left = (Math.random() * 98) + 'vw';
            const duration = 2 + Math.random() * 2;
            const delay = Math.random() * 1.4;
            fallingCoin.style.animationDuration = duration + 's';
            fallingCoin.style.animationDelay = delay + 's';

            document.body.appendChild(fallingCoin);
            drops.push(fallingCoin);
        }

        setTimeout(() => {
            drops.forEach(d => d.remove());
            isRaining = false;
        }, 4500);
    }

    container.addEventListener('click', spawnCoinsRain);
});

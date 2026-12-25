document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes coinFaceGlow {
            0%, 100% {
                box-shadow: inset 0 0 10px rgba(0,0,0,0.6), 0 0 14px rgba(255, 215, 0, 0.45), 0 0 26px rgba(229, 9, 20, 0.25);
            }
            50% {
                box-shadow: inset 0 0 10px rgba(0,0,0,0.6), 0 0 24px rgba(255, 215, 0, 0.8), 0 0 42px rgba(229, 9, 20, 0.45);
            }
        }
        @keyframes fallRainCoin3D {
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
            perspective: 900px;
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
        /* Слои объёмного золотого ребра (толщина 18px) */
        .vg-coin-layer {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: repeating-linear-gradient(
                90deg,
                #ffd700 0px,
                #b8860b 3px,
                #ffe866 6px
            );
            border: 1px solid #8a6200;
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
            /* Свечение привязано к самим граням — крутится вместе с монеткой! */
            animation: coinFaceGlow 3.2s ease-in-out infinite;
        }
        .vg-coin-front {
            background-image: url('images/coin-front.png');
            transform: translateZ(9px);
        }
        .vg-coin-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg) translateZ(9px);
        }

        /* Объёмные 3D-монетки в дожде */
        .vg-rain-drop {
            position: fixed;
            top: -80px;
            width: 44px;
            height: 44px;
            z-index: 9999;
            pointer-events: none;
            transform-style: preserve-3d;
            animation-name: fallRainCoin3D;
            animation-timing-function: linear;
            animation-fill-mode: forwards;
        }
        .vg-rain-edge {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: #b8860b;
            transform: translateZ(0px);
        }
        .vg-rain-face {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            border: 2px solid #ffd700;
            box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
            background-size: cover;
            background-position: center;
            backface-visibility: hidden;
        }
        .vg-rain-front {
            background-image: url('images/coin-front.png');
            transform: translateZ(3px);
        }
        .vg-rain-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg) translateZ(3px);
        }

        @media (max-width: 768px) {
            #coin-container {
                width: 75px;
                height: 75px;
                top: 75px;
                left: 15px;
            }
            .vg-rain-drop {
                width: 32px;
                height: 32px;
            }
        }
    `;
    document.head.appendChild(style);

    // Собираем главную 3D-монетку с толстым ребром (18 слоёв)
    const container = document.createElement('div');
    container.id = 'coin-container';
    container.title = 'Нажми на меня';

    let edgeLayers = '';
    for (let z = -8; z <= 8; z += 1) {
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

    // Дождь из 110 двусторонних объёмных 3D-монет при клике
    let isRaining = false;

    function spawnCoinsRain() {
        if (isRaining) return;
        isRaining = true;

        const drops = [];
        for (let i = 0; i < 110; i++) {
            const fallingCoin = document.createElement('div');
            fallingCoin.className = 'vg-rain-drop';
            fallingCoin.innerHTML = `
                <div class="vg-rain-edge" style="transform: translateZ(-2px);"></div>
                <div class="vg-rain-edge" style="transform: translateZ(0px);"></div>
                <div class="vg-rain-edge" style="transform: translateZ(2px);"></div>
                <div class="vg-rain-face vg-rain-front"></div>
                <div class="vg-rain-face vg-rain-back"></div>
            `;
            
            fallingCoin.style.left = (Math.random() * 98) + 'vw';
            const duration = 2.2 + Math.random() * 2;
            const delay = Math.random() * 1.4;
            fallingCoin.style.animationDuration = duration + 's';
            fallingCoin.style.animationDelay = delay + 's';

            document.body.appendChild(fallingCoin);
            drops.push(fallingCoin);
        }

        setTimeout(() => {
            drops.forEach(d => d.remove());
            isRaining = false;
        }, 4800);
    }

    container.addEventListener('click', spawnCoinsRain);
});

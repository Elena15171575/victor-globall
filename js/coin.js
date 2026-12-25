// Автоматическая установка единого фавикона qw.png на все страницы
(function () {
    document.querySelectorAll("link[rel*='icon']").forEach(el => el.remove());
    ['icon', 'shortcut icon', 'apple-touch-icon'].forEach(relType => {
        const link = document.createElement('link');
        link.rel = relType;
        link.href = 'images/qw.png';
        document.head.appendChild(link);
    });
})();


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
             
       /* НОВЫЙ ВАРИАНТ ПАДЕНИЯ (БЕЗ ПЕРЕВОРОТА ВВЕРХ НОГАМИ): */
        @keyframes fallRainCoin3D {
            0% {
                transform: translateY(-100px) rotateY(0deg) rotateZ(-10deg);
                opacity: 1;
            }
            50% {
                transform: translateY(50vh) rotateY(540deg) rotateZ(10deg);
            }
            85% {
                opacity: 1;
            }
            100% {
                transform: translateY(115vh) rotateY(1080deg) rotateZ(-10deg);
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
        /* Слои объёмного золотого ребра главной монеты */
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

        /* 3D-сцена для падающего дождя (даёт настоящий объём в полёте!) */
        .vg-rain-stage {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
            perspective: 900px;
            overflow: hidden;
        }
        .vg-rain-drop {
            position: absolute;
            top: -80px;
            width: 46px;
            height: 46px;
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
            background: repeating-linear-gradient(
                90deg,
                #ffd700 0px,
                #996515 2px,
                #ffe866 4px
            );
            border: 1px solid #8a6200;
        }
        .vg-rain-face {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            border: 2px solid #ffd700;
            box-shadow: 0 0 10px rgba(255, 215, 0, 0.55);
            background-size: cover;
            background-position: center;
            backface-visibility: hidden;
        }
        .vg-rain-front {
            background-image: url('images/coin-front.png');
            transform: translateZ(4px);
        }
        .vg-rain-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg) translateZ(4px);
        }

        @media (max-width: 768px) {
            #coin-container {
                width: 75px;
                height: 75px;
                top: 75px;
                left: 15px;
            }
            .vg-rain-drop {
                width: 34px;
                height: 34px;
            }
        }
    `;
    document.head.appendChild(style);

    // Главная 3D-монетка в левом верхнем углу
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

    // Вращение и ускорение при прокрутке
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

    // Дождь из 95 объёмных 3D-монет с толстым ребром при клике
    let isRaining = false;

    function spawnCoinsRain() {
        if (isRaining) return;
        isRaining = true;

        const rainStage = document.createElement('div');
        rainStage.className = 'vg-rain-stage';
        document.body.appendChild(rainStage);

        // Собираем 7 слоёв золотого гурта для каждой падающей монеты
        let miniEdges = '';
        for (let z = -3; z <= 3; z += 1) {
            miniEdges += `<div class="vg-rain-edge" style="transform: translateZ(${z}px);"></div>`;
        }

        for (let i = 0; i < 95; i++) {
            const fallingCoin = document.createElement('div');
            fallingCoin.className = 'vg-rain-drop';
            fallingCoin.innerHTML = `
                ${miniEdges}
                <div class="vg-rain-face vg-rain-front"></div>
                <div class="vg-rain-face vg-rain-back"></div>
            `;
            
            fallingCoin.style.left = (Math.random() * 96) + 'vw';
            const duration = 2.2 + Math.random() * 2;
            const delay = Math.random() * 1.4;
            fallingCoin.style.animationDuration = duration + 's';
            fallingCoin.style.animationDelay = delay + 's';

            rainStage.appendChild(fallingCoin);
        }

        setTimeout(() => {
            rainStage.remove();
            isRaining = false;
        }, 4800);
    }

    container.addEventListener('click', spawnCoinsRain);
});

document.addEventListener("DOMContentLoaded", () => {
    // 1. Добавляем стили 3D-вращения прямо в страницу (без внешних библиотек)
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin3DCoin {
            0% { transform: rotateY(0deg); }
            100% { transform: rotateY(360deg); }
        }
        @keyframes fallCoin {
            0% {
                transform: translateY(-100px) rotateY(0deg) rotateZ(0deg);
                opacity: 1;
            }
            85% {
                opacity: 1;
            }
            100% {
                transform: translateY(110vh) rotateY(1080deg) rotateZ(360deg);
                opacity: 0;
            }
        }
        .vg-coin-widget {
            position: fixed;
            bottom: 25px;
            right: 25px;
            width: 110px;
            height: 110px;
            z-index: 9998;
            cursor: pointer;
            perspective: 1000px;
        }
        .vg-coin-inner {
            width: 100%;
            height: 100%;
            position: relative;
            transform-style: preserve-3d;
            animation: spin3DCoin 5s linear infinite;
            transition: animation-duration 0.3s ease;
        }
        .vg-coin-widget:hover .vg-coin-inner {
            animation-duration: 1.5s; /* Ускоряется при наведении мышки */
        }
        .vg-coin-face {
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            backface-visibility: hidden;
            background-size: cover;
            background-position: center;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.6);
        }
        .vg-coin-front {
            background-image: url('images/coin-front.png');
        }
        .vg-coin-back {
            background-image: url('images/coin-back.png');
            transform: rotateY(180deg);
        }
        .vg-rain-coin {
            position: fixed;
            top: -80px;
            width: 45px;
            height: 45px;
            border-radius: 50%;
            background-size: cover;
            background-position: center;
            z-index: 9999;
            pointer-events: none;
            animation-name: fallCoin;
            animation-timing-function: linear;
            animation-fill-mode: forwards;
        }
        @media (max-width: 768px) {
            .vg-coin-widget {
                width: 75px;
                height: 75px;
                bottom: 15px;
                right: 15px;
            }
            .vg-rain-coin {
                width: 34px;
                height: 34px;
            }
        }
    `;
    document.head.appendChild(style);

    // 2. Создаём саму монетку в углу экрана
    const coinWidget = document.createElement('div');
    coinWidget.className = 'vg-coin-widget';
    coinWidget.title = 'Нажми на меня';
    coinWidget.innerHTML = `
        <div class="vg-coin-inner">
            <div class="vg-coin-face vg-coin-front"></div>
            <div class="vg-coin-face vg-coin-back"></div>
        </div>
    `;
    document.body.appendChild(coinWidget);

    // 3. Анимация дождя из монет по клику
    let isRaining = false;

    coinWidget.addEventListener('click', () => {
        if (isRaining) return;
        isRaining = true;

        const rainCoins = [];
        for (let i = 0; i < 80; i++) {
            const drop = document.createElement('div');
            drop.className = 'vg-rain-coin';
            // Чередуем лицевую и обратную стороны в дожде
            const isFront = Math.random() > 0.5;
            drop.style.backgroundImage = isFront 
                ? "url('images/coin-front.png')" 
                : "url('images/coin-back.png')";
            
            drop.style.left = Math.random() * 98 + 'vw';
            const duration = 2 + Math.random() * 2; // От 2 до 4 секунд падения
            const delay = Math.random() * 1.2;      // Плавный старт
            drop.style.animationDuration = duration + 's';
            drop.style.animationDelay = delay + 's';

            document.body.appendChild(drop);
            rainCoins.push(drop);
        }

        // Убираем элементы дождя после завершения анимации
        setTimeout(() => {
            rainCoins.forEach(c => c.remove());
            isRaining = false;
        }, 5500);
    });
});

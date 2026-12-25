document.addEventListener("DOMContentLoaded", () => {
  const script = document.createElement('script');
  script.src = 'js/three.min.js';
  script.onload = () => {
    const container = document.createElement('div');
    container.id = 'coin-container';
    container.style.cssText = 'position: fixed; top: 20px; left: 20px; width: 200px; height: 200px; z-index: 9999; cursor: pointer;';
    document.body.appendChild(container);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(200, 200);
    container.appendChild(renderer.domElement);

    const textureLoader = new THREE.TextureLoader();
    const frontTexture = textureLoader.load('images/coin-front.png');
    const backTexture = textureLoader.load('images/coin-back.png');

    const geometry = new THREE.CylinderGeometry(1, 1, 0.13, 64);

    const materials = [
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: backTexture }),
      new THREE.MeshStandardMaterial({ map: frontTexture })
    ];

    const coin = new THREE.Mesh(geometry, materials);
    scene.add(coin);
    coin.rotation.x = Math.PI / 2;

    const light = new THREE.PointLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    scene.add(light);
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambient);
    camera.position.z = 3;

    let baseSpeed = 0.03;
    let targetSpeed = baseSpeed;
    let currentSpeed = baseSpeed;
    let lastScrollTop = window.scrollY;

    window.addEventListener("scroll", () => {
      const currentScrollTop = window.scrollY;
      targetSpeed = currentScrollTop > lastScrollTop ? baseSpeed + 0.3 : -baseSpeed - 0.3;
      lastScrollTop = currentScrollTop;
    });

    function animate() {
      requestAnimationFrame(animate);
      currentSpeed += (targetSpeed - currentSpeed) * 0.08;
      targetSpeed += (baseSpeed * Math.sign(targetSpeed) - targetSpeed) * 0.08;
      coin.rotation.z += currentSpeed;
      renderer.render(scene, camera);
    }
    animate();

    function spawnCoinsRain() {
      const rainScene = new THREE.Scene();
      const rainCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

      const rainAmbient = new THREE.AmbientLight(0xffffff, 0.3);
      rainScene.add(rainAmbient);

      const rainLight = new THREE.PointLight(0xffffff, 1);
      rainLight.position.set(5, 5, 5);
      rainScene.add(rainLight);

      rainCamera.position.z = 5;

      const rainRenderer = new THREE.WebGLRenderer({ alpha: true });
      rainRenderer.setSize(window.innerWidth, window.innerHeight);
      rainRenderer.domElement.style.position = 'fixed';
      rainRenderer.domElement.style.top = 0;
      rainRenderer.domElement.style.left = 0;
      rainRenderer.domElement.style.zIndex = 9999;
      rainRenderer.domElement.style.pointerEvents = 'none';
      document.body.appendChild(rainRenderer.domElement);

      const coins = [];
      for (let i = 0; i < 180; i++) {
        const fallingCoin = new THREE.Mesh(geometry, materials);
        fallingCoin.scale.set(0.3, 0.3, 0.3);
        fallingCoin.position.set(
          (Math.random() - 0.5) * 20,
          10 + Math.random() * 5,
          (Math.random() - 0.5) * 5
        );
        fallingCoin.rotationSpeed = {
          x: (Math.random() - 0.5) * 0.2,
          y: (Math.random() - 0.5) * 0.2,
          z: (Math.random() - 0.5) * 0.2
        };

        rainScene.add(fallingCoin);
        coins.push(fallingCoin);
      }

      let rainAnimId;
      function rainAnimate() {
        rainAnimId = requestAnimationFrame(rainAnimate);
        coins.forEach((c) => {
          c.position.y -= 0.1;
          c.rotation.x += c.rotationSpeed.x;
          c.rotation.y += c.rotationSpeed.y;
          c.rotation.z += c.rotationSpeed.z;
        });
        rainRenderer.render(rainScene, rainCamera);
      }
      rainAnimate();

      setTimeout(() => {
        cancelAnimationFrame(rainAnimId);
        rainRenderer.domElement.remove();
      }, 4000);
    }

    container.addEventListener('click', spawnCoinsRain);
  };
  document.head.appendChild(script);
});

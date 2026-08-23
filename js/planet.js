// ===== 3D ПЛАНЕТА =====
let scene, camera, renderer, planet;

document.addEventListener('DOMContentLoaded', function() {
    initPlanet();
});

function initPlanet() {
    const canvas = document.getElementById('planet-canvas');
    if (!canvas) return;
    
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.z = 8;
    
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    const planetTexture = createPlanetTexture();
    
    const geometry = new THREE.SphereGeometry(3, 64, 64);
    const material = new THREE.MeshPhongMaterial({
        map: planetTexture,
        emissive: new THREE.Color(0x111122),
        shininess: 10
    });
    planet = new THREE.Mesh(geometry, material);
    scene.add(planet);
    
    const atmosGeometry = new THREE.SphereGeometry(3.05, 64, 64);
    const atmosMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFD700,
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(atmosGeometry, atmosMaterial);
    scene.add(atmosphere);
    
    createStars();
    
    const ambientLight = new THREE.AmbientLight(0x404060);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0xFFD700, 0.5, 20);
    pointLight.position.set(-3, 1, 2);
    scene.add(pointLight);
    
    animate();
    
    window.addEventListener('resize', onWindowResize);
}

function createPlanetTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#0a0a20';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 10;
    
    ctx.beginPath();
    ctx.moveTo(200, 150);
    ctx.bezierCurveTo(300, 50, 500, 100, 600, 250);
    ctx.bezierCurveTo(650, 350, 500, 400, 350, 350);
    ctx.bezierCurveTo(250, 300, 150, 250, 200, 150);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(700, 300);
    ctx.bezierCurveTo(800, 250, 900, 350, 800, 450);
    ctx.bezierCurveTo(700, 480, 650, 400, 700, 300);
    ctx.stroke();
    ctx.fillStyle = 'rgba(192, 192, 192, 0.1)';
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    
    for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 100, 0);
        ctx.lineTo(i * 100, 512);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * 50);
        ctx.lineTo(1024, i * 50);
        ctx.stroke();
    }
    
    return new THREE.CanvasTexture(canvas);
}

function createStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 2000;
    const positions = new Float32Array(starsCount * 3);
    
    for (let i = 0; i < starsCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 100;
        positions[i + 1] = (Math.random() - 0.5) * 100;
        positions[i + 2] = (Math.random() - 0.5) * 100;
    }
    
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

function animate() {
    requestAnimationFrame(animate);
    if (planet) {
        planet.rotation.y += 0.0005;
    }
    renderer.render(scene, camera);
}

function onWindowResize() {
    const canvas = document.getElementById('planet-canvas');
    if (!canvas) return;
    
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
}
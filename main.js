import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Polygon } from './Polygon.js';

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 2;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// Sphere
const geometry = new THREE.SphereGeometry(1, 32, 32);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true });
const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

// Polygon 1: North America region (red fill)
const polygon1 = new Polygon({
  path: [
    { lat: 40, lng: -100 },
    { lat: 40, lng: -60 },
    { lat: 10, lng: -60 },
    { lat: 10, lng: -100 },
  ],
  radius: 1,
  fillColor: 0xff0000,
  fillOpacity: 0.4,
});
scene.add(polygon1);

// Polygon 2: Europe region (blue fill)
const polygon2 = new Polygon({
  path: [
    { lat: 55, lng: 0 },
    { lat: 55, lng: 30 },
    { lat: 40, lng: 30 },
    { lat: 40, lng: 0 },
  ],
  radius: 1,
  fillColor: 0x0066ff,
  fillOpacity: 0.4,
});
scene.add(polygon2);

// Polygon 3: Triangle in Africa (yellow fill)
const polygon3 = new Polygon({
  path: [
    { lat: 20, lng: 20 },
    { lat: -10, lng: 35 },
    { lat: -10, lng: 5 },
  ],
  radius: 1,
  fillColor: 0xffff00,
  fillOpacity: 0.4,
});
scene.add(polygon3);

// Polygon 4: Australia region (magenta fill)
const polygon4 = new Polygon({
  path: [
    { lat: -15, lng: 115 },
    { lat: -15, lng: 150 },
    { lat: -35, lng: 150 },
    { lat: -35, lng: 115 },
  ],
  radius: 1,
  fillColor: 0xff00ff,
  fillOpacity: 0.4,
});
scene.add(polygon4);

// Polygon 5: Pentagon in Asia (cyan fill)
const polygon5 = new Polygon({
  path: [
    { lat: 45, lng: 80 },
    { lat: 35, lng: 100 },
    { lat: 20, lng: 95 },
    { lat: 20, lng: 70 },
    { lat: 35, lng: 65 },
  ],
  radius: 1,
  fillColor: 0x00ffff,
  fillOpacity: 0.4,
});
scene.add(polygon5);

// Polygon 6: South America (orange fill)
const polygon6 = new Polygon({
  path: [
    { lat: 5, lng: -70 },
    { lat: 5, lng: -45 },
    { lat: -20, lng: -45 },
    { lat: -30, lng: -60 },
    { lat: -20, lng: -70 },
  ],
  radius: 1,
  fillColor: 0xff8800,
  fillOpacity: 0.4,
});
scene.add(polygon6);

// Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();

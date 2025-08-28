// Interactive invisible sphere with icons evenly spaced (Python, Java, C++)
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x181818);

const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
camera.position.z = 4;

const light = new THREE.PointLight(0xffffff, 1, 100);
light.position.set(5, 5, 5);
scene.add(light);

// Sphere parameters
const sphereRadius = 1.5;
const innerSphereRadius = sphereRadius * 0.5;
// Add small inner sphere (invisible by default; enable for debugging by setting debugInnerSphere=true)
const debugInnerSphere = false; // Set to true to see the inner sphere for debugging
const innerSphereGeo = new THREE.SphereGeometry(innerSphereRadius, 32, 32);
const innerSphereMat = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: debugInnerSphere ? 0.08 : 0, transparent: true });
const innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
scene.add(innerSphere);
// To debug both spheres, set debugInnerSphere = true above
const iconData = [
  { src: 'icons/python.svg', name: 'Python' },
  { src: 'icons/java.svg', name: 'Java' },
  { src: 'icons/cpp.svg', name: 'C++' },
  // File removed after refactor/rename. See skills-sphere.js
  { src: 'icons/godot.svg', name: 'Godot' }

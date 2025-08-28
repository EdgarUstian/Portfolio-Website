// skills-sphere.js
// Interactive 3D skills sphere for portfolio

const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x181818);

// Allow theme switch to update Three.js background
// Only allow one background lerp at a time, and let main animate loop handle rendering
let bgLerpActive = false;
let bgLerpFrom = null;
let bgLerpTo = null;
let bgLerpT = 0;
window.setThreeBg = (color) => {
  if (scene && scene.background) {
    bgLerpFrom = scene.background.clone();
    bgLerpTo = new THREE.Color(color);
    bgLerpT = 0;
    bgLerpActive = true;
  }
};

const CAMERA_FOV = 35; // Easily customizable camera field of view
const camera = new THREE.PerspectiveCamera(CAMERA_FOV, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
camera.position.z = 7;

// Lighting
const light = new THREE.PointLight(0xffffff, 1, 100);
light.position.set(5, 5, 5);
scene.add(light);

// Sphere parameters (now mutable for slider testing)
let sphereRadius = 1.65;
let innerSphereRatio = 0.6;
let innerSphereRadius = sphereRadius * innerSphereRatio;
const ICON_RADIUS = 0.36; // slightly less than half icon plane size


// Dynamically load all SVG icons from the 'icons/styled svgs' folder
const ICONS_FOLDER = 'icons/styled svgs/';
const iconFilenames = [
  'icon-c.svg',
  'icon-cpp.svg',
  'icon-csh.svg',
  'icon-godot.svg',
  'icon-java.svg',
  'icon-python.svg',
  'icon-unity.svg',
  'icon-scala.svg',
  'icon-css3.svg'
];

// Debug: hide inner and large spheres by default
let debugInnerSphere = false;
let debugLargeSphere = false;
let innerSphereGeo = new THREE.SphereGeometry(innerSphereRadius, 32, 32);
let innerSphereMat = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.08, transparent: true, depthWrite: false });
let innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
innerSphere.visible = false;
scene.add(innerSphere);

// Large debug sphere (matches actual outer sphere size)
let largeSphereGeo = new THREE.SphereGeometry(sphereRadius, 32, 32);
let largeSphereMat = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0.08, transparent: true, depthWrite: false });
let largeSphere = new THREE.Mesh(largeSphereGeo, largeSphereMat);
largeSphere.visible = false;
scene.add(largeSphere);
const iconData = iconFilenames.map(filename => ({
  src: ICONS_FOLDER + filename,
  name: filename
    .replace('icon-', '')
    .replace('.svg', '')
    .replace(/(^[a-z])/, c => c.toUpperCase())
}));

// Fibonacci sphere algorithm for even distribution
function fibonacciSpherePoints(samples, radius) {
  const points = [];
  const offset = 2 / samples;
  const increment = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < samples; i++) {
    const y = ((i * offset) - 1) + (offset / 2);
    const r = Math.sqrt(1 - y * y);
    const phi = i * increment;
    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r;
    points.push(new THREE.Vector3(x * radius, y * radius, z * radius));
  }
  return points;
}

let iconPoints = fibonacciSpherePoints(iconData.length, sphereRadius);



// Icon planes
const iconMeshes = [];
const loader = new THREE.TextureLoader();
iconData.forEach((icon, i) => {
  loader.load(icon.src, (texture) => {
    // Preserve original SVG color: no color property, colorWrite: true
    const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, colorWrite: true });
    mat.color.set(0xffffff); // Ensure no tint is applied
    const geo = new THREE.PlaneGeometry(0.6, 0.6);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(iconPoints[i]);
    mesh.lookAt(0, 0, 0);
    iconMeshes.push(mesh);
    scene.add(mesh);
  });
});

// TEMP: Sliders for live sphere size adjustment
window.addEventListener('DOMContentLoaded', () => {
  const outerSlider = document.getElementById('outer-radius-slider');
  const innerSlider = document.getElementById('inner-radius-slider');
  const outerVal = document.getElementById('outer-radius-value');
  const innerVal = document.getElementById('inner-radius-value');
  const btnSphere = document.getElementById('toggle-sphere-visibility');
  const btnLineDebug = document.getElementById('toggle-line-debug');
  // Add button for large sphere toggle
  let btnLargeSphere = document.getElementById('toggle-large-sphere');
  if (!btnLargeSphere) {
    btnLargeSphere = document.createElement('button');
    btnLargeSphere.id = 'toggle-large-sphere';
    btnLargeSphere.textContent = 'Toggle Large Sphere';
    btnLargeSphere.style.marginLeft = '0.5rem';
    const toggles = document.getElementById('debug-toggles');
    if (toggles) toggles.appendChild(btnLargeSphere);
  }
  if (!outerSlider || !innerSlider) return;

  // Set slider values and value displays to match JS state
  outerSlider.value = sphereRadius;
  innerSlider.value = innerSphereRatio;
  outerVal.textContent = sphereRadius.toFixed(2);
  innerVal.textContent = (innerSphereRatio * 100).toFixed(0) + '% (' + (sphereRadius * innerSphereRatio).toFixed(2) + ')';

  function updateSpheres() {
    sphereRadius = parseFloat(outerSlider.value);
    innerSphereRatio = parseFloat(innerSlider.value);
    innerSphereRadius = sphereRadius * innerSphereRatio;
    outerVal.textContent = sphereRadius.toFixed(2);
    innerVal.textContent = (innerSphereRatio * 100).toFixed(0) + '% (' + (sphereRadius * innerSphereRatio).toFixed(2) + ')';
    // Update icon points
    iconPoints = fibonacciSpherePoints(iconData.length, sphereRadius);
    // Update icon positions
    iconMeshes.forEach((mesh, i) => {
      mesh.position.copy(iconPoints[i]);
      mesh.lookAt(0, 0, 0);
    });
    // Update inner sphere geometry
    innerSphere.geometry.dispose();
    innerSphere.geometry = new THREE.SphereGeometry(innerSphereRadius, 32, 32);
  // Update large sphere geometry
  largeSphere.geometry.dispose();
  largeSphere.geometry = new THREE.SphereGeometry(sphereRadius, 32, 32);
  }
  outerSlider.addEventListener('input', updateSpheres);
  innerSlider.addEventListener('input', updateSpheres);

  if (btnSphere) {
    btnSphere.addEventListener('click', () => {
      debugInnerSphere = !debugInnerSphere;
      innerSphere.visible = debugInnerSphere;
      renderer.render(scene, camera);
    });
  }
  if (btnLargeSphere) {
    btnLargeSphere.addEventListener('click', () => {
      debugLargeSphere = !debugLargeSphere;
      largeSphere.visible = debugLargeSphere;
      renderer.render(scene, camera);
    });
  }
  if (btnLineDebug) {
    btnLineDebug.addEventListener('click', () => {
      window.DEBUG_SPHERE_INTERSECTIONS = !window.DEBUG_SPHERE_INTERSECTIONS;
      renderer.render(scene, camera);
    });
  }
});

// Line segments between icons
let lineMaterialColor = 0xcccccc;
let lineMaterialOpacity = 0.3;
if (localStorage.getItem('theme') === 'light') {
  lineMaterialColor = 0x181818;
}
const lineMaterial = new THREE.LineBasicMaterial({ color: lineMaterialColor, opacity: lineMaterialOpacity, transparent: true });
const lineSegments = [];
for (let i = 0; i < iconPoints.length; i++) {
  for (let j = i + 1; j < iconPoints.length; j++) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      iconPoints[i], iconPoints[j]
    ]);
    const line = new THREE.Line(geometry, lineMaterial.clone());
    lineSegments.push({ geometry, line, i, j });
  }
}

// Listen for theme changes to update line color/opacity and debug sphere color
window.addEventListener('DOMContentLoaded', () => {
  const themeBtn = document.getElementById('toggle-theme');
  if (!themeBtn) return;
  themeBtn.addEventListener('click', () => {
    setTimeout(() => {
      const isLight = localStorage.getItem('theme') === 'light';
      // Update debug sphere color for light/dark mode
      if (isLight) {
        innerSphere.material.color.set(0x000000);
        largeSphere.material.color.set(0x000000);
      } else {
        innerSphere.material.color.set(0xffffff);
        largeSphere.material.color.set(0xffffff);
      }
      // Update line color (but debug lines always red)
      const newColor = isLight ? 0x181818 : 0xcccccc;
      lineSegments.forEach(({ line }) => {
        if (line.material === debugIntersectMaterial) return; // skip debug lines
        line.material.color.setHex(newColor);
        line.material.opacity = 0.3;
      });
    }, 10);
  });
  // Set initial debug sphere color on load
  const isLight = localStorage.getItem('theme') === 'light';
  if (isLight) {
    innerSphere.material.color.set(0x000000);
    largeSphere.material.color.set(0x000000);
  } else {
    innerSphere.material.color.set(0xffffff);
    largeSphere.material.color.set(0xffffff);
  }
});
// --- Debugging Section ---
// Toggle for sphere intersection debug
window.DEBUG_SPHERE_INTERSECTIONS = false; // Set to true to enable debug visuals

// Debug materials and helpers for line intersection visualization
const debugIntersectMaterial = new THREE.LineBasicMaterial({ color: 0xff3333, opacity: 0.9, transparent: true }); // Red for intersecting
// No longer drawing green debug dots for intersections
function handleDebugLineIntersection(line, intersectResult) {
  if (!window.DEBUG_SPHERE_INTERSECTIONS) return;
  // Always set debug lines to red
  line.material = debugIntersectMaterial;
  // No green dot drawn
  console.log('Line hidden:', line.geometry.attributes.position.array, 'Intersection:', intersectResult.intersection);
}
// --- End Debugging Section ---

// Rotation state
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let rotation = { x: 0, y: 0 };
let velocity = { x: (Math.random() - 0.5) * 0.01, y: (Math.random() - 0.5) * 0.01 };
const originalSpeed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
let shouldSlowDown = false;

canvas.addEventListener('mousedown', (e) => {
  isDragging = true;
  prevMouse = { x: e.clientX, y: e.clientY };
  shouldSlowDown = false;
});
window.addEventListener('mouseup', () => {
  if (isDragging) {
    shouldSlowDown = true;
  }
  isDragging = false;
});
window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const dx = (e.clientX - prevMouse.x);
  const dy = (e.clientY - prevMouse.y);
  velocity.y = dx * 0.005;
  velocity.x = dy * 0.005;
  prevMouse = { x: e.clientX, y: e.clientY };
});

// Check if a line segment intersects the inner sphere
function lineIntersectsInnerSphere(p1, p2, r) {
  // Sample points along the line and check if any are inside or touching the sphere
  const steps = 32; // Increase for more accuracy
  let intersects = false;
  let intersection = null;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = p1.clone().lerp(p2, t);
    if (pt.length() <= r) {
      intersects = true;
      intersection = pt;
      break;
    }
  }
  if (intersects) {
    console.log('Line hidden (point inside):', p1, p2, 'Intersection:', intersection);
  }
  return {intersects, intersection};
}



function animate() {
  requestAnimationFrame(animate);

  // Handle background lerp if active
  if (bgLerpActive && bgLerpFrom && bgLerpTo) {
    bgLerpT += 0.08;
    scene.background.lerpColors(bgLerpFrom, bgLerpTo, Math.min(bgLerpT, 1));
    if (bgLerpT >= 1) {
      scene.background.copy(bgLerpTo);
      bgLerpActive = false;
    }
  }

  // Always auto-rotate
  rotation.x += velocity.x;
  rotation.y += velocity.y;

  // Only slow down after a drag, and only to the original speed and direction
  if (shouldSlowDown && !isDragging) {
    // Slow down to original speed, keep current direction
    const currentSpeed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
    if (currentSpeed > originalSpeed) {
      // Lower scale for slower approach (e.g., 0.98 for much slower, 0.995 for moderate)
      const scale = Math.max(originalSpeed / currentSpeed, 0.995); // Slower approach to original speed
      velocity.x *= scale;
      velocity.y *= scale;
      // If close enough, snap to original speed and stop slowing
      if (Math.abs(currentSpeed - originalSpeed) < 0.0002) {
        const dir = Math.atan2(velocity.y, velocity.x);
        velocity.x = Math.cos(dir) * originalSpeed;
        velocity.y = Math.sin(dir) * originalSpeed;
        shouldSlowDown = false;
      }
    } else {
      shouldSlowDown = false;
    }
  }

  // Rotate all icons
  iconMeshes.forEach((mesh, i) => {
    const p = iconPoints[i].clone();
    const rotX = new THREE.Matrix4().makeRotationX(rotation.x);
    const rotY = new THREE.Matrix4().makeRotationY(rotation.y);
    p.applyMatrix4(rotY).applyMatrix4(rotX);
    mesh.position.copy(p);
    mesh.lookAt(camera.position);
  });
  // Remove all lines and debug points from scene
  lineSegments.forEach(({ line }) => { if (line.parent) line.parent.remove(line); });
  if(window._debugPoints) window._debugPoints.forEach(pt => { if(pt.parent) pt.parent.remove(pt); });
  window._debugPoints = [];
  lineSegments.forEach(({ geometry, line, i, j }) => {
    let p1 = iconPoints[i].clone();
    let p2 = iconPoints[j].clone();
    const rotX = new THREE.Matrix4().makeRotationX(rotation.x);
    const rotY = new THREE.Matrix4().makeRotationY(rotation.y);
    p1.applyMatrix4(rotY).applyMatrix4(rotX);
    p2.applyMatrix4(rotY).applyMatrix4(rotX);
    const dir = p2.clone().sub(p1).normalize();
    const newP1 = p1.clone().add(dir.clone().multiplyScalar(ICON_RADIUS));
    const newP2 = p2.clone().add(dir.clone().multiplyScalar(-ICON_RADIUS));
    const intersectResult = lineIntersectsInnerSphere(newP1, newP2, innerSphereRadius);
    if (!intersectResult.intersects) {
      geometry.setFromPoints([newP1, newP2]);
      line.material = lineMaterial;
      scene.add(line);
    } else if (DEBUG_SPHERE_INTERSECTIONS) {
      geometry.setFromPoints([newP1, newP2]);
      handleDebugLineIntersection(line, intersectResult);
      scene.add(line);
    } // else: do not add the line at all
  });
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
});

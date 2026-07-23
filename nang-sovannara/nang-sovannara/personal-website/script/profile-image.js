// ============================================================
// Profile Image
// Reads pixel data from the profile image and plots each
// visible pixel as a 3D particle using Three.js.
// The camera can be dragged to shift the image position,
// and it snaps back to center when released.
//
// Dependencies: Three.js (r72)
// Usage: ProfileImage.init('anime-profile-9.png')
// ============================================================
export const ProfileImage = {
  ww: window.innerWidth,
  wh: window.innerHeight,
  centerVector: new THREE.Vector3(0, 0, 0), // The point the camera always looks at
  speed: 10,          // Controls how fast particles fly in (higher = slower)
  isMouseDown: false, // Tracks whether the user is currently dragging
  lastMousePos: null, // Stores the last known mouse/touch position for delta calculation
  imagedata: null,    // Raw pixel data extracted from the profile image
  renderer: null,
  scene: null,
  camera: null,
  particles: null,

  // Sets up the Three.js renderer, scene, and camera, loads the image,
  // and attaches all mouse/touch/resize event listeners.
  init: function (imageSrc) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: document.getElementById('profile-image-canvas'),
      antialias: true,
      alpha: true  // Transparent background so the page shows through
    });
    this.renderer.setSize(this.ww, this.wh);

    this.scene = new THREE.Scene();

    // Orthographic camera: no perspective distortion (particles don't shrink with distance).
    this.camera = new THREE.OrthographicCamera(
      this.ww / -2, this.ww / 2,
      this.wh / 2, this.wh / -2,
      1, 1000
    );

    // Initial camera position. Adjust Y (-20) to move the image up/down on load.
    this.camera.position.set(0, -20, 4);
    this.camera.lookAt(this.centerVector);
    this.scene.add(this.camera);
    this.camera.zoom = 1;
    this.camera.updateProjectionMatrix();

    // Only build particles once the image has fully loaded —
    // otherwise getImageData() draws nothing and no particles appear.
    const image = document.createElement('img');
    image.onload = () => {
      this.imagedata = this.getImageData(image);
      this.drawTheMap();
    };
    image.src = imageSrc;

    // Touch support (mobile drag)
    window.addEventListener('touchmove', this.onTouchmove.bind(this), { passive: false });
    window.addEventListener('touchstart', this.onTouchstart.bind(this));
    window.addEventListener('touchend', this.onMouseup.bind(this));

    // Mouse support (desktop drag)
    window.addEventListener('mousemove', this.onMousemove.bind(this));
    window.addEventListener('mousedown', this.onMousedown.bind(this));
    window.addEventListener('mouseup', this.onMouseup.bind(this));

    window.addEventListener('resize', this.onResize.bind(this));
  },

  // Draws the image onto a hidden canvas and extracts its pixel data.
  // imageWidth/imageHeight control the resolution of the particle map —
  // larger = more particles and detail, smaller = better performance.
  getImageData: function (image) {
    const canvas = document.createElement('canvas');

    // Change these to resize the particle map:
    const imageWidth = 550;
    const imageHeight = 620;

    canvas.width = imageWidth;
    canvas.height = imageHeight;

    const ctx = canvas.getContext('2d');
    // Draws the image scaled to imageWidth x imageHeight
    ctx.drawImage(image, 0, 0, imageWidth, imageHeight);

    return ctx.getImageData(0, 0, imageWidth, imageHeight);
  },

  // Returns the RGBA color of a single pixel at position (x, y).
  getPixel: function (imagedata, x, y) {
    const position = (x + imagedata.width * y) * 4;
    const data = imagedata.data;
    return { r: data[position], g: data[position + 1], b: data[position + 2], a: data[position + 3] };
  },

  // Loops through every pixel in the image. For each non-transparent pixel,
  // creates a 3D vertex (particle) at that position with the pixel's color.
  // Particles are scattered along the Z axis to create a depth effect.
  drawTheMap: function () {
    const geometry = new THREE.Geometry();
    const material = new THREE.PointCloudMaterial();
    material.vertexColors = true;  // Each particle uses its own color
    material.transparent = true;

    const imagedata = this.imagedata;

    for (let y = 0; y < imagedata.height; y++) {
      for (let x = 0; x < imagedata.width; x++) {
        // Skip fully transparent pixels
        if (imagedata.data[x * 4 + y * 4 * imagedata.width] > 0) {
          const vertex = new THREE.Vector3();

          // X position: centered horizontally with an offset to reposition the image.
          // Change the numbers here to move the image left/right.
          vertex.x = x - imagedata.width / 1.9 + (500 - 440 * 0.5);

          // The profile image left/right position in mobile view
          if (window.innerWidth <= 600)
            vertex.x = x - imagedata.width / 1.5 + (600 - 440 * 0.8);

          // Y position: flipped because canvas Y goes down but Three.js Y goes up.
          vertex.y = -y + imagedata.height / 2;

          // Z position: random depth scatter for a 3D cloud effect.
          vertex.z = -Math.random() * 500;

          // Speed at which this particle animates in (randomized per particle).
          vertex.speed = Math.random() / this.speed + 0.015;

          const pixelColor = this.getPixel(imagedata, x, y);
          geometry.colors.push(new THREE.Color('rgb(' + pixelColor.r + ',' + pixelColor.g + ',' + pixelColor.b + ')'));
          geometry.vertices.push(vertex);
        }
      }
    }

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
    requestAnimationFrame(this.render.bind(this));
  },

  // The main Three.js render loop — runs every frame.
  // When not dragging, smoothly eases the camera back to center (0, 0).
  // The 0.06 multiplier controls snap-back speed (higher = snappier).
  render: function () {
    requestAnimationFrame(this.render.bind(this));
    this.particles.geometry.verticesNeedUpdate = true;
    if (!this.isMouseDown) {
      this.camera.position.x += (0 - this.camera.position.x) * 0.06;
      this.camera.position.y += (0 - this.camera.position.y) * 0.06;
      this.camera.lookAt(this.centerVector);
    }
    this.renderer.render(this.scene, this.camera);
  },

  // Updates the renderer and camera when the browser window is resized.
  onResize: function () {
    this.ww = window.innerWidth;
    this.wh = window.innerHeight;
    this.renderer.setSize(this.ww, this.wh);
    this.camera.left = this.ww / -2;
    this.camera.right = this.ww / 2;
    this.camera.top = this.wh / 2;
    this.camera.bottom = this.wh / -2;
    this.camera.updateProjectionMatrix();
  },

  // --- Touch event handlers (mobile) ---

  // Records the starting touch position when the user puts their finger down.
  onTouchstart: function (e) {
    this.isMouseDown = true;
    this.lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  },

  // Moves the camera as the user drags their finger.
  // e.preventDefault() stops the page from scrolling while dragging.
  onTouchmove: function (e) {
    e.preventDefault();
    if (this.isMouseDown) {
      this.camera.position.x += (e.touches[0].clientX - this.lastMousePos.x) / 100;
      this.camera.position.y -= (e.touches[0].clientY - this.lastMousePos.y) / 100;
      this.camera.lookAt(this.centerVector);
      this.lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  },

  // --- Mouse event handlers (desktop) ---

  // Marks drag as ended (shared by both mouse and touch release).
  onMouseup: function () {
    this.isMouseDown = false;
  },

  // Records the starting mouse position when the user clicks down.
  onMousedown: function (e) {
    this.isMouseDown = true;
    this.lastMousePos = { x: e.clientX, y: e.clientY };
  },

  // Moves the camera as the user drags the mouse.
  // Dividing by 100 controls drag sensitivity (lower = faster drag).
  onMousemove: function (e) {
    if (this.isMouseDown) {
      this.camera.position.x += (e.clientX - this.lastMousePos.x) / 100;
      this.camera.position.y -= (e.clientY - this.lastMousePos.y) / 100;
      this.camera.lookAt(this.centerVector);
      this.lastMousePos = { x: e.clientX, y: e.clientY };
    }
  }
};
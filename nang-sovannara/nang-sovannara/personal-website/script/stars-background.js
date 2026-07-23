// ============================================================
// Stars (Background particle animation)
// Draws 1200 small moving dots on a canvas element (#stars).
// Dots expand when the mouse is hover them.
//
// Dependencies: none
// Usage: Stars.init()
// ============================================================
export const Stars = {
  canvas: null,
  context: null,
  circleArray: [],  // Holds all particle objects
  // Color palette for the particles (dark/muted tones)
  colorArray: ['#4c1a22', '#4c1a23', '#5d6268', '#1f2e37', '#474848', '#542619', '#ead8cf', '#4c241f', '#d6b9b1', '#964a47'],
  mouseDistance: 50,  // How close the mouse must be to grow a particle
  radius: 0.5,        // Default particle size
  maxRadius: 1.5,     // Max size a particle can grow to near the mouse
  mouse: { x: undefined, y: undefined },

  // Sets up the canvas, attaches event listeners, and starts the animation.
  init: function () {
    this.canvas = document.getElementById('stars');
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.canvas.style.display = 'block';
    this.context = this.canvas.getContext('2d');
    window.addEventListener('mousemove', this.mouseMove);
    window.addEventListener('resize', this.resize);
    this.prepare();
    this.animate();
  },

  // Blueprint for a single particle. Each has a position (x,y),
  // velocity (dx,dy), size (radius), and color (fill).
  Circle: function (x, y, dx, dy, radius, fill) {
    this.x = x;
    this.y = y;
    this.dx = dx;
    this.dy = dy;
    this.radius = radius;
    this.minRadius = radius;

    // Draws this circle on the canvas.
    this.draw = function () {
      Stars.context.beginPath();
      Stars.context.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
      Stars.context.fillStyle = fill;
      Stars.context.fill();
    };

    // Moves the circle, bounces it off edges, and grows/shrinks near mouse.
    this.update = function () {
      // Reverse direction when hitting canvas edges
      if (this.x + this.radius > Stars.canvas.width || this.x - this.radius < 0) this.dx = -this.dx;
      if (this.y + this.radius > Stars.canvas.height || this.y - this.radius < 0) this.dy = -this.dy;
      this.x += this.dx;
      this.y += this.dy;

      // Grow if mouse is nearby, shrink back if not
      const md = Stars.mouseDistance;
      if (Stars.mouse.x - this.x < md && Stars.mouse.x - this.x > -md &&
          Stars.mouse.y - this.y < md && Stars.mouse.y - this.y > -md) {
        if (this.radius < Stars.maxRadius) this.radius += 1;
      } else if (this.radius > this.minRadius) {
        this.radius -= 1;
      }
      this.draw();
    };
  },

  // Creates all 1200 particles with random positions, speeds, and colors.
  prepare: function () {
    this.circleArray = [];
    for (let i = 0; i < 1200; i++) {
      const r = Stars.radius;
      const x = Math.random() * (this.canvas.width - r * 2) + r;
      const y = Math.random() * (this.canvas.height - r * 2) + r;
      const dx = (Math.random() - 0.5) * 1.5;
      const dy = (Math.random() - 1) * 1.5;
      const fill = this.colorArray[Math.floor(Math.random() * this.colorArray.length)];
      this.circleArray.push(new this.Circle(x, y, dx, dy, r, fill));
    }
  },

  // The main animation loop — clears the canvas and redraws every frame.
  animate: function () {
    requestAnimationFrame(Stars.animate);
    Stars.context.clearRect(0, 0, Stars.canvas.width, Stars.canvas.height);
    for (let i = 0; i < Stars.circleArray.length; i++) {
      Stars.circleArray[i].update();
    }
  },

  // Updates the stored mouse position so particles can react to it.
  mouseMove: function (event) {
    Stars.mouse.x = event.x;
    Stars.mouse.y = event.y;
  },

  // Resizes the canvas when the browser window is resized.
  resize: function () {
    Stars.canvas.width = window.innerWidth;
    Stars.canvas.height = window.innerHeight;
  }
};
/**
 * Fireworks Animation Engine
 * Creates beautiful terminal firework animations
 */

const { getZodiacInfo } = require('./zodiac');

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  brightRed: '\x1b[91m',
  brightGreen: '\x1b[92m',
  brightYellow: '\x1b[93m',
  brightBlue: '\x1b[94m',
  brightMagenta: '\x1b[95m',
  brightCyan: '\x1b[96m',
  brightWhite: '\x1b[97m',
};

const FIREWORK_COLORS = [
  COLORS.brightRed,
  COLORS.brightGreen,
  COLORS.brightYellow,
  COLORS.brightBlue,
  COLORS.brightMagenta,
  COLORS.brightCyan,
  COLORS.brightWhite,
  COLORS.red,
  COLORS.green,
  COLORS.yellow,
  COLORS.magenta,
  COLORS.cyan,
];

const PARTICLE_CHARS = ['*', '✦', '✧', '★', '☆', '·', '•', '○', '●', '◦', '✶', '✴', '✵', '❋', '❊'];
const TRAIL_CHAR = '│';
const EXPLOSION_CHARS = ['*', '✦', '✧', '★', '•', '✶', '✴'];

// Compact ASCII font (2 lines tall)
const BIG_FONT = {
  'A': ['▄█▄', '█▀█'],
  'B': ['█▄▄', '█▄█'],
  'C': ['▄█▀', '▀█▄'],
  'D': ['█▄▄', '█▀█'],
  'E': ['█▀▀', '█▄▄'],
  'F': ['█▀▀', '█▄ '],
  'G': ['▄█▀', '▀██'],
  'H': ['█▄█', '█▀█'],
  'I': ['▀█▀', '▄█▄'],
  'J': ['▀▀█', '▀█▀'],
  'K': ['█▄▀', '█▀▄'],
  'L': ['█  ', '█▄▄'],
  'M': ['█▀█', '█ █'],
  'N': ['██▄', '█ █'],
  'O': ['▄█▄', '▀█▀'],
  'P': ['█▄█', '█▀ '],
  'Q': ['▄█▄', '▀█▄'],
  'R': ['█▄█', '█▀▄'],
  'S': ['▄██', '██▀'],
  'T': ['▀█▀', ' █ '],
  'U': ['█ █', '▀█▀'],
  'V': ['█ █', '▀█▀'],
  'W': ['█ █', '█▀█'],
  'X': ['▀▄▀', '▄▀▄'],
  'Y': ['█▄█', ' █ '],
  'Z': ['▀▀█', '█▄▄'],
  '0': ['▄█▄', '▀█▀'],
  '1': ['▄█ ', '▀█▀'],
  '2': ['▀█▄', '█▄▄'],
  '3': ['▀█▄', '▀█▀'],
  '4': ['█▄█', '▀▀█'],
  '5': ['█▄▄', '▀▀█'],
  '6': ['▄█▄', '▀█▀'],
  '7': ['▀▀█', ' █ '],
  '8': ['▄█▄', '▀█▀'],
  '9': ['▀█▀', '▀▀█'],
  '!': [' █ ', ' ▀ '],
  '?': ['▀█▄', ' ▀ '],
  ' ': ['   ', '   '],
  '.': ['   ', ' ▄ '],
  ',': ['   ', ' ▀ '],
  '-': ['   ', '▀▀▀'],
  "'": [' ▀ ', '   '],
  '"': ['▀ ▀', '   '],
};

class Particle {
  constructor(x, y, vx, vy, color, char, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.char = char;
    this.life = life;
    this.maxLife = life;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.05; // gravity
    this.vx *= 0.98; // air resistance
    this.vy *= 0.98;
    this.life--;
  }

  isAlive() {
    return this.life > 0;
  }

  getChar() {
    const lifeRatio = this.life / this.maxLife;
    if (lifeRatio > 0.7) return this.char;
    if (lifeRatio > 0.4) return '•';
    if (lifeRatio > 0.2) return '·';
    return '.';
  }
}

class Firework {
  constructor(width, height) {
    this.x = Math.random() * (width - 20) + 10;
    this.y = height - 1;
    this.targetY = Math.random() * (height * 0.5) + 3;
    this.vy = -1.2 - Math.random() * 1.0; // More varied speeds
    this.vx = (Math.random() - 0.5) * 0.3; // Slight horizontal drift
    this.color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    this.exploded = false;
    this.particles = [];
    this.trail = [];
  }

  update() {
    if (!this.exploded) {
      this.trail.push({ x: this.x, y: this.y, life: 3 + Math.floor(Math.random() * 4) });
      this.y += this.vy;
      this.x += this.vx;
      this.vx += (Math.random() - 0.5) * 0.05; // Random wobble

      if (this.y <= this.targetY) {
        this.explode();
      }
    } else {
      this.particles.forEach(p => p.update());
      this.particles = this.particles.filter(p => p.isAlive());
    }

    this.trail = this.trail.filter(t => {
      t.life--;
      return t.life > 0;
    });
  }

  explode() {
    this.exploded = true;
    const particleCount = 20 + Math.floor(Math.random() * 40); // More varied count
    const explosionType = Math.floor(Math.random() * 7); // More explosion types

    for (let i = 0; i < particleCount; i++) {
      let vx, vy;

      switch (explosionType) {
        case 0: // Circular explosion
          const angle0 = (Math.PI * 2 * i) / particleCount;
          const speed0 = 0.5 + Math.random() * 1.2;
          vx = Math.cos(angle0) * speed0;
          vy = Math.sin(angle0) * speed0;
          break;

        case 1: // Star burst
          const angle1 = (Math.PI * 2 * i) / particleCount;
          const speed1 = (i % 3 === 0) ? 1.5 : 0.6;
          vx = Math.cos(angle1) * speed1 * (0.5 + Math.random() * 0.5);
          vy = Math.sin(angle1) * speed1 * (0.5 + Math.random() * 0.5);
          break;

        case 2: // Double ring
          const angle2 = (Math.PI * 2 * i) / particleCount;
          const speed2 = (i % 2 === 0) ? 1.3 : 0.6;
          vx = Math.cos(angle2) * speed2;
          vy = Math.sin(angle2) * speed2;
          break;

        case 3: // Spiral
          const angle3 = (Math.PI * 2 * i) / particleCount + (i * 0.1);
          const speed3 = 0.3 + (i / particleCount) * 1.2;
          vx = Math.cos(angle3) * speed3;
          vy = Math.sin(angle3) * speed3;
          break;

        case 4: // Fountain (upward bias)
          vx = (Math.random() - 0.5) * 1.5;
          vy = -Math.random() * 1.5 - 0.3;
          break;

        case 5: // Willow (drooping)
          const angle5 = (Math.PI * 2 * i) / particleCount;
          const speed5 = 0.3 + Math.random() * 0.5;
          vx = Math.cos(angle5) * speed5;
          vy = Math.sin(angle5) * speed5 + 0.3;
          break;

        default: // Random scatter
          vx = (Math.random() - 0.5) * 2.5;
          vy = (Math.random() - 0.5) * 2.5;
          break;
      }

      const char = EXPLOSION_CHARS[Math.floor(Math.random() * EXPLOSION_CHARS.length)];
      const life = 10 + Math.floor(Math.random() * 25);
      const particleColor = Math.random() > 0.6
        ? FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
        : this.color;

      this.particles.push(new Particle(this.x, this.y, vx, vy, particleColor, char, life));
    }
  }

  isAlive() {
    return !this.exploded || this.particles.length > 0 || this.trail.length > 0;
  }
}

class FireworksDisplay {
  constructor(options = {}) {
    this.width = options.width || process.stdout.columns || 80;
    // Leave 1 row buffer at bottom to prevent scrolling/flickering
    this.height = options.height || (process.stdout.rows ? process.stdout.rows - 1 : 23);
    this.text = options.text || 'HAPPY 2026!';
    this.duration = options.duration !== undefined ? options.duration : 10000;
    this.intensity = options.intensity || 'medium';
    this.showText = options.showText !== false;
    this.fireworks = [];
    this.running = false;
    this.buffer = [];
    this.textColor = options.textColor || 'rainbow';
    this.sparkles = [];
    this.bigText = options.bigText !== false; // Default to true

    // Zodiac options
    this.showZodiac = options.showZodiac || false;
    this.zodiacYear = options.zodiacYear || new Date().getFullYear();
    this.zodiacCulture = options.zodiacCulture || 'vietnamese';
    this.zodiacInfo = this.showZodiac ? getZodiacInfo(this.zodiacYear, this.zodiacCulture) : null;
  }

  getSpawnRate() {
    switch (this.intensity) {
      case 'low': return 0.03;
      case 'high': return 0.15;
      case 'extreme': return 0.25;
      default: return 0.08;
    }
  }

  initBuffer() {
    this.buffer = [];
    for (let y = 0; y < this.height; y++) {
      this.buffer[y] = [];
      for (let x = 0; x < this.width; x++) {
        this.buffer[y][x] = { char: ' ', color: COLORS.reset };
      }
    }
  }

  setPixel(x, y, char, color) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix >= 0 && ix < this.width && iy >= 0 && iy < this.height) {
      this.buffer[iy][ix] = { char, color };
    }
  }

  renderText() {
    if (!this.showText) return;

    // Handle both literal \n (from CLI) and actual newlines
    const normalizedText = this.text.replace(/\\n/g, '\n');
    const lines = normalizedText.split('\n');

    // Always use simple readable text (fixed size)
    this.renderSmallText(lines);
  }

  renderBigText(lines) {
    const charWidth = 4;  // 3 chars + 1 spacing
    const lineHeight = 3; // 2 rows per character + 1 row spacing
    const maxChars = Math.floor((this.width - 2) / charWidth);
    const startY = 1; // Position at top

    lines.forEach((text, lineIndex) => {
      const upperText = text.toUpperCase();

      // Truncate text if it doesn't fit
      let displayText = upperText;
      if (displayText.length > maxChars) {
        displayText = displayText.slice(0, maxChars - 1) + '…';
      }

      const totalWidth = displayText.length * charWidth;
      const startX = Math.floor((this.width - totalWidth) / 2);
      const baseY = startY + (lineIndex * lineHeight);

      for (let row = 0; row < 2; row++) {
        let x = startX;
        for (let i = 0; i < displayText.length; i++) {
          const char = displayText[i];
          const charLines = BIG_FONT[char] || BIG_FONT[' '];
          const line = charLines[row];

          for (let j = 0; j < line.length; j++) {
            if (line[j] !== ' ') {
              let color;
              if (this.textColor === 'rainbow') {
                const colorIndex = (i + j + row + Math.floor(Date.now() / 100)) % FIREWORK_COLORS.length;
                color = FIREWORK_COLORS[colorIndex];
              } else {
                color = COLORS[this.textColor] || COLORS.brightWhite;
              }
              this.setPixel(x + j, baseY + row, line[j], COLORS.bright + color);
            }
          }
          x += charWidth;
        }
      }
    });
  }

  renderSmallText(lines) {
    // Position at top for small text too
    const startY = 3;

    lines.forEach((line, lineIndex) => {
      const startX = Math.floor((this.width - line.length) / 2);
      const y = startY + lineIndex;

      for (let i = 0; i < line.length; i++) {
        let color;
        if (this.textColor === 'rainbow') {
          const colorIndex = (i + Math.floor(Date.now() / 100)) % FIREWORK_COLORS.length;
          color = FIREWORK_COLORS[colorIndex];
        } else {
          color = COLORS[this.textColor] || COLORS.brightWhite;
        }
        this.setPixel(startX + i, y, line[i], COLORS.bright + color);
      }
    });
  }

  renderSparkles() {
    // Add random sparkles around text
    if (Math.random() < 0.3) {
      this.sparkles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        life: 3 + Math.floor(Math.random() * 5),
        char: PARTICLE_CHARS[Math.floor(Math.random() * PARTICLE_CHARS.length)],
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
      });
    }

    this.sparkles = this.sparkles.filter(s => {
      if (s.life > 0) {
        this.setPixel(s.x, s.y, s.char, s.color);
        s.life--;
        return true;
      }
      return false;
    });
  }

  renderZodiac() {
    if (!this.showZodiac || !this.zodiacInfo) return;

    const art = this.zodiacInfo.art;
    const lines = art.split('\n').filter(l => l.length > 0);

    // Position zodiac on the left side, vertically centered
    const startX = 3;
    const startY = Math.floor((this.height - lines.length) / 2);

    // Draw zodiac animal only (no labels - text is user controlled)
    lines.forEach((line, lineIndex) => {
      const y = startY + lineIndex;
      for (let i = 0; i < line.length; i++) {
        if (line[i] !== ' ') {
          // Animate colors
          const colorIndex = (i + lineIndex + Math.floor(Date.now() / 150)) % FIREWORK_COLORS.length;
          const color = FIREWORK_COLORS[colorIndex];
          this.setPixel(startX + i, y, line[i], COLORS.bright + color);
        }
      }
    });
  }

  render() {
    this.initBuffer();

    // Render firework trails
    this.fireworks.forEach(fw => {
      fw.trail.forEach(t => {
        const brightness = t.life > 3 ? COLORS.bright : '';
        this.setPixel(t.x, t.y, TRAIL_CHAR, brightness + fw.color);
      });
    });

    // Render firework rockets
    this.fireworks.forEach(fw => {
      if (!fw.exploded) {
        this.setPixel(fw.x, fw.y, '▲', COLORS.bright + fw.color);
      }
    });

    // Render particles
    this.fireworks.forEach(fw => {
      fw.particles.forEach(p => {
        this.setPixel(p.x, p.y, p.getChar(), p.color);
      });
    });

    // Render sparkles
    this.renderSparkles();

    // Render zodiac animal
    this.renderZodiac();

    // Render text on top
    this.renderText();

    // Build output string
    let output = '\x1b[H\x1b[?25l'; // Move to top-left and hide cursor
    for (let y = 0; y < this.height; y++) {
      let line = '';
      for (let x = 0; x < this.width; x++) {
        const pixel = this.buffer[y][x];
        line += pixel.color + pixel.char;
      }
      // Don't add newline on last line to prevent scrolling/flickering
      output += line + COLORS.reset + (y < this.height - 1 ? '\n' : '');
    }

    process.stdout.write(output);
  }

  update() {
    // Spawn new fireworks
    if (Math.random() < this.getSpawnRate()) {
      this.fireworks.push(new Firework(this.width, this.height));
    }

    // Update all fireworks
    this.fireworks.forEach(fw => fw.update());

    // Remove dead fireworks
    this.fireworks = this.fireworks.filter(fw => fw.isAlive());
  }

  start() {
    return new Promise((resolve) => {
      this.running = true;
      const startTime = Date.now();

      // Clear screen
      process.stdout.write('\x1b[2J\x1b[H');

      const loop = () => {
        if (!this.running) {
          this.cleanup();
          resolve();
          return;
        }

        const elapsed = Date.now() - startTime;
        if (this.duration > 0 && elapsed >= this.duration) {
          this.stop();
          resolve();
          return;
        }

        this.update();
        this.render();

        setTimeout(loop, 50);
      };

      // Handle resize
      process.stdout.on('resize', () => {
        this.width = process.stdout.columns || 80;
        this.height = (process.stdout.rows ? process.stdout.rows - 1 : 23);
      });

      // Handle Ctrl+C
      process.on('SIGINT', () => {
        this.stop();
        resolve();
      });

      loop();
    });
  }

  stop() {
    this.running = false;
  }

  cleanup() {
    // Show cursor and reset colors
    process.stdout.write('\x1b[?25h\x1b[0m\x1b[2J\x1b[H');
    console.log('\n✨ Thanks for celebrating! ✨\n');
  }
}

module.exports = { FireworksDisplay, COLORS };

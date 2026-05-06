class Particle {
  constructor(x, y, color, vx, vy, life, size) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.size = size;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 0.1 * dt;
    this.life -= dt;
    return this.life > 0;
  }

  draw(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(
      Math.floor(this.x / 4) * 4,
      Math.floor(this.y / 4) * 4,
      this.size,
      this.size
    );
    ctx.globalAlpha = 1;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, colors, count, spread, speed) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = Math.random() * speed;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 4 + Math.floor(Math.random() * 4);
      this.particles.push(new Particle(
        x + (Math.random() - 0.5) * spread,
        y + (Math.random() - 0.5) * spread,
        color,
        Math.cos(angle) * v,
        Math.sin(angle) * v - 2,
        30 + Math.random() * 20,
        size
      ));
    }
  }

  emitTrail(x, y, colors, count) {
    for (let i = 0; i < count; i++) {
      const v = Math.random() * 2;
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push(new Particle(
        x + (Math.random() - 0.5) * 10,
        y,
        color,
        (Math.random() - 0.5) * v,
        Math.random() * -2,
        15 + Math.random() * 10,
        4
      ));
    }
  }

  update(dt) {
    this.particles = this.particles.filter(p => p.update(dt));
  }

  draw(ctx) {
    this.particles.forEach(p => p.draw(ctx));
  }
}
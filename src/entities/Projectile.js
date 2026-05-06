export class Projectile {
  constructor(x, y, direction, type) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.type = type;
    this.speed = type.name === 'frost' ? 12 : 0;
    this.damage = type.attack * 1.5;
    this.active = true;
    this.width = 16;
    this.height = 12;
  }

  update(dt) {
    this.x += this.speed * this.direction * dt;
    if (this.x < -50 || this.x > 960 + 50) {
      this.active = false;
    }
  }

  checkCollision(target) {
    return this.x < target.x + target.width &&
           this.x + this.width > target.x &&
           this.y < target.y + target.height &&
           this.y + this.height > target.y;
  }

  draw(ctx, colors) {
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = 0.9;
    
    const drawX = Math.floor(this.x);
    const drawY = Math.floor(this.y);
    
    if (this.type.name === 'frost') {
      ctx.fillRect(drawX, drawY + 2, 16, 8);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(drawX + 2, drawY, 12, 12);
      ctx.fillStyle = '#fff';
      ctx.fillRect(drawX + 4, drawY + 4, 8, 4);
    }
    
    ctx.globalAlpha = 1;
  }
}
export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.backgroundOffset = 0;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  drawBackground(gameTime) {
    this.backgroundOffset = Math.sin(gameTime * 0.02) * 5;

    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#0a0a1a');
    gradient.addColorStop(0.5, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.ctx.fillStyle = '#2a2a4a';
    for (let i = 0; i < 20; i++) {
      const x = (i * 120 + this.backgroundOffset) % (this.width + 100) - 50;
      this.ctx.fillRect(x, 150 + Math.sin(i) * 30, 8, 200 + Math.cos(i) * 50);
    }

    this.ctx.fillStyle = '#1f1f3a';
    this.ctx.fillRect(0, 350, this.width, 20);
    this.ctx.fillRect(0, 450, this.width, 20);

    for (let i = 0; i < 5; i++) {
      const x = 100 + i * 200;
      this.ctx.fillStyle = '#3d3d5c';
      this.ctx.fillRect(x, 380, 60, 100);
      this.ctx.fillStyle = '#2a2a4a';
      this.ctx.fillRect(x + 10, 390, 40, 30);
    }

    this.ctx.fillStyle = 'rgba(255, 0, 110, 0.1)';
    this.ctx.beginPath();
    this.ctx.moveTo(0, 100);
    this.ctx.lineTo(this.width, 100);
    this.ctx.lineTo(this.width, 150);
    this.ctx.lineTo(0, 150);
    this.ctx.fill();

    this.ctx.fillStyle = 'rgba(0, 245, 212, 0.1)';
    this.ctx.beginPath();
    this.ctx.moveTo(0, 300);
    this.ctx.lineTo(this.width, 300);
    this.ctx.lineTo(this.width, 340);
    this.ctx.lineTo(0, 340);
    this.ctx.fill();
  }

  drawGround() {
    this.ctx.fillStyle = '#3d3d5c';
    this.ctx.fillRect(0, 576, this.width, 64);

    this.ctx.fillStyle = '#4a4a6a';
    for (let x = 0; x < this.width; x += 16) {
      this.ctx.fillRect(x, 576, 8, 64);
    }

    this.ctx.fillStyle = '#2d2d4a';
    this.ctx.fillRect(0, 576, this.width, 4);

    this.ctx.fillStyle = '#5a5a7a';
    for (let x = 0; x < this.width; x += 32) {
      this.ctx.fillRect(x, 580, 16, 2);
    }
  }

  drawMechPreview(previewCanvas, type, facing) {
    const pctx = previewCanvas.getContext('2d');
    pctx.clearRect(0, 0, 120, 160);

    const colors = type.colors;
    pctx.save();
    pctx.translate(60, 80);
    if (!facing) pctx.scale(-1, 1);

    pctx.fillStyle = colors.dark;
    pctx.fillRect(-12, -24, 24, 40);
    pctx.fillRect(-16, -48, 32, 32);
    pctx.fillStyle = colors.secondary;
    pctx.fillRect(-8, -40, 8, 8);
    pctx.fillRect(0, -40, 8, 8);
    pctx.fillStyle = '#000';
    pctx.fillRect(-6, -38, 4, 4);
    pctx.fillRect(2, -38, 4, 4);
    pctx.fillStyle = colors.dark;
    pctx.fillRect(-20, -32, 12, 28);
    pctx.fillRect(8, -32, 12, 28);
    pctx.fillStyle = colors.primary;
    pctx.fillRect(-18, -24, 8, 16);
    pctx.fillRect(10, -24, 8, 16);
    pctx.fillStyle = colors.dark;
    pctx.fillRect(-10, 16, 10, 12);
    pctx.fillRect(0, 16, 10, 12);
    pctx.fillStyle = colors.primary;
    pctx.fillRect(-12, 8, 14, 12);
    pctx.fillRect(-2, 8, 14, 12);

    pctx.restore();
  }
}
import { Physics } from '../game/Physics.js';

export class Mech {
  constructor(x, type, isPlayer1) {
    this.x = x;
    this.y = 480;
    this.width = 64;
    this.height = 96;
    this.type = type;
    this.isPlayer1 = isPlayer1;
    this.hp = type.maxHp;
    this.energy = type.energy;
    this.facing = isPlayer1 ? 1 : -1;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isGrounded = true;
    this.isAttacking = false;
    this.isDefending = false;
    this.isHurt = false;
    this.hurtTimer = 0;
    this.attackTimer = 0;
    this.skillCooldown = 0;
    this.isUsingSkill = false;
    this.skillTimer = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.state = 'idle';
    this.projectiles = [];
  }

  reset(x) {
    this.x = x;
    this.y = 480;
    this.hp = this.type.maxHp;
    this.energy = this.type.energy;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isGrounded = true;
    this.isAttacking = false;
    this.isDefending = false;
    this.isHurt = false;
    this.hurtTimer = 0;
    this.attackTimer = 0;
    this.skillCooldown = 0;
    this.isUsingSkill = false;
    this.skillTimer = 0;
    this.state = 'idle';
    this.projectiles = [];
  }

  update(dt, input, other, canvasWidth) {
    this.animTimer += dt;
    if (this.animTimer > 8) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    if (this.skillCooldown > 0) {
      this.skillCooldown -= dt * 16.67;
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer -= dt;
      if (this.hurtTimer <= 0) {
        this.isHurt = false;
      }
    }

    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    if (this.skillTimer > 0) {
      this.skillTimer -= dt;
      if (this.skillTimer <= 0) {
        this.isUsingSkill = false;
      }
    }

    this.energy = Math.min(this.type.energy, this.energy + 0.03 * dt);

    if (!this.isAttacking && !this.isUsingSkill) {
      this.velocityX = 0;
      if (input.left) {
        this.velocityX = -this.type.speed;
        this.facing = -1;
        this.state = 'walk';
      }
      if (input.right) {
        this.velocityX = this.type.speed;
        this.facing = 1;
        this.state = 'walk';
      }
      if (!input.left && !input.right) {
        this.state = 'idle';
      }
    }

    if (input.jump && this.isGrounded) {
      this.velocityY = Physics.JUMP_FORCE;
      this.isGrounded = false;
    }

    this.isDefending = input.defend && !this.isAttacking && !this.isUsingSkill;
    if (this.isDefending) {
      this.state = 'defend';
    }

    if (input.attack && !this.isAttacking && !this.isUsingSkill && !this.isDefending) {
      this.performAttack(other);
    }

    if (input.skill && this.skillCooldown <= 0 && this.energy >= this.type.skillCost && !this.isUsingSkill) {
      this.performSkill(other);
    }

    Physics.updatePosition(this, canvasWidth);

    if (this.x < other.x) {
      this.facing = 1;
    } else {
      this.facing = -1;
    }

    this.projectiles = this.projectiles.filter(p => {
      p.update(dt);
      return p.active;
    });
  }

  performAttack(other) {
    this.isAttacking = true;
    this.attackTimer = 15;
    this.state = 'attack';

    if (this.type.attackType === 'melee') {
      if (Physics.checkAttackCollision(this, other)) {
        const damage = Physics.calculateDamage(this.type.attack, other.isDefending);
        other.takeDamage(damage);
      }
    }
  }

  performSkill(other) {
    this.isUsingSkill = true;
    this.skillTimer = 30;
    this.skillCooldown = this.type.skillCooldown / 16.67;
    this.energy -= this.type.skillCost;
    this.state = 'skill';

    const damage = Physics.calculateDamage(this.type.attack * 2, other.isDefending);
    other.takeDamage(damage);

    if (this.type.name === 'flame') {
      this.velocityX = this.facing * 15;
      this.velocityY = -5;
    }
  }

  takeDamage(damage) {
    this.hp = Math.max(0, this.hp - damage);
    this.isHurt = true;
    this.hurtTimer = 10;
  }

  draw(ctx, particles) {
    ctx.save();

    if (this.isHurt && Math.floor(this.hurtTimer) % 4 < 2) {
      ctx.globalAlpha = 0.5;
    }

    const drawX = Math.floor(this.x);
    const drawY = Math.floor(this.y);
    const colors = this.type.colors;

    ctx.translate(drawX + this.width / 2, drawY);
    ctx.scale(this.facing, 1);
    ctx.translate(-this.width / 2, 0);

    const bobOffset = this.state === 'walk' ? Math.sin(this.animFrame * Math.PI / 2) * 2 : 0;
    const crouchOffset = this.isDefending ? 8 : 0;

    this.drawMechBody(ctx, colors, bobOffset, crouchOffset);

    if (this.isAttacking) {
      this.drawAttackEffect(ctx, colors, particles);
    }

    if (this.isUsingSkill) {
      this.drawSkillEffect(ctx, colors, particles);
    }

    if (this.isDefending) {
      this.drawShield(ctx);
    }

    ctx.restore();

    this.projectiles.forEach(p => p.draw(ctx, this.type.colors));
  }

  drawMechBody(ctx, colors, bobOffset, crouchOffset) {
    ctx.fillStyle = colors.dark;
    ctx.fillRect(20, 48 + bobOffset - crouchOffset, 24, 40);
    ctx.fillStyle = colors.primary;
    ctx.fillRect(16, 20 + bobOffset - crouchOffset, 32, 32);
    ctx.fillStyle = colors.secondary;
    ctx.fillRect(24, 28 + bobOffset - crouchOffset, 8, 8);
    ctx.fillRect(36, 28 + bobOffset - crouchOffset, 8, 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(26, 30 + bobOffset - crouchOffset, 4, 4);
    ctx.fillRect(38, 30 + bobOffset - crouchOffset, 4, 4);

    ctx.fillStyle = colors.dark;
    const armOffset = this.state === 'attack' ? -12 : 0;
    ctx.fillRect(4, 44 + bobOffset - crouchOffset, 12, 28);
    ctx.fillRect(48, 44 + bobOffset - crouchOffset + armOffset, 12, 28);

    ctx.fillStyle = colors.primary;
    ctx.fillRect(6, 52 + bobOffset - crouchOffset, 8, 16);
    ctx.fillRect(50, 52 + bobOffset - crouchOffset + armOffset, 8, 16);

    const legOffset = this.state === 'walk' ? Math.sin(this.animFrame * Math.PI / 2) * 4 : 0;
    ctx.fillStyle = colors.dark;
    ctx.fillRect(20, 88 - crouchOffset, 10, 12 + legOffset);
    ctx.fillRect(34, 88 - crouchOffset, 10, 12 - legOffset);

    ctx.fillStyle = colors.primary;
    ctx.fillRect(18, 84 - crouchOffset, 14, 8 + legOffset);
    ctx.fillRect(32, 84 - crouchOffset, 14, 8 - legOffset);
  }

  drawAttackEffect(ctx, colors, particles) {
    ctx.fillStyle = colors.secondary;
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 3; i++) {
      const fx = 60 + Math.random() * 8;
      const fy = 40 + Math.random() * 20;
      ctx.fillRect(fx, fy, 4, 4);
    }
    ctx.globalAlpha = 1;

    if (this.type.name === 'flame') {
      particles.emit(this.x + (this.facing === 1 ? 70 : -10), this.y + 50, 
        [colors.primary, colors.secondary, colors.accent], 5, 10, 3);
    }
  }

  drawSkillEffect(ctx, colors, particles) {
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 5; i++) {
      const radius = 20 + i * 8;
      ctx.beginPath();
      ctx.arc(32, 48, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (this.type.name === 'flame') {
      particles.emit(this.x + 32, this.y + 48, 
        [colors.primary, colors.secondary, colors.accent, '#fff'], 15, 30, 5);
    } else {
      particles.emit(this.x + 32, this.y + 48, 
        [colors.primary, colors.secondary, colors.accent], 10, 20, 4);
    }
  }

  drawShield(ctx) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(32, 48, 45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
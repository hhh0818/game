export class Physics {
  static GRAVITY = 0.6;
  static JUMP_FORCE = -14;

  static updatePosition(mech, canvasWidth) {
    mech.velocityY += Physics.GRAVITY;
    
    mech.x += mech.velocityX;
    mech.y += mech.velocityY;

    if (mech.y >= 480) {
      mech.y = 480;
      mech.velocityY = 0;
      mech.isGrounded = true;
    }

    mech.x = Math.max(32, Math.min(canvasWidth - 32 - mech.width, mech.x));
  }

  static checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }

  static checkAttackCollision(attacker, target) {
    const attackBox = {
      x: attacker.x + (attacker.facing === 1 ? attacker.width : -attacker.type.attackRange),
      y: attacker.y + 20,
      width: attacker.type.attackRange,
      height: attacker.height - 40
    };
    
    const hitBox = {
      x: target.x,
      y: target.y + 10,
      width: target.width,
      height: target.height - 20
    };
    
    return Physics.checkCollision(attackBox, hitBox);
  }

  static calculateDamage(baseDamage, isDefending) {
    return baseDamage * (isDefending ? 0.5 : 1);
  }
}
import { GameState, MechType } from './GameState.js';
import { InputManager } from './InputManager.js';
import { Mech } from '../entities/Mech.js';
import { Projectile } from '../entities/Projectile.js';
import { CanvasRenderer } from '../render/CanvasRenderer.js';
import { ParticleSystem } from '../render/ParticleSystem.js';

export class GameEngine {
  constructor() {
    this.state = GameState.MENU;
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new CanvasRenderer(this.canvas);
    this.inputManager = new InputManager();
    this.particles = new ParticleSystem();
    this.player1Mech = null;
    this.player2Mech = null;
    this.player1Type = null;
    this.player2Type = null;
    this.player1Select = null;
    this.player2Select = null;
    this.winner = null;
    this.gameTime = 0;

    this.setupUI();
  }

  setupUI() {
    document.getElementById('startBtn').addEventListener('click', () => {
      this.startSelect();
    });

    document.getElementById('flameCard').addEventListener('click', () => {
      this.selectMech(1, MechType.FLAME);
    });

    document.getElementById('frostCard').addEventListener('click', () => {
      this.selectMech(1, MechType.FROST);
    });

    document.getElementById('rematchBtn').addEventListener('click', () => {
      this.startBattle();
    });

    document.getElementById('menuBtn').addEventListener('click', () => {
      this.showMenu();
    });
  }

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
  }

  showMenu() {
    this.state = GameState.MENU;
    this.player1Select = null;
    this.player2Select = null;
    this.updateSelectUI();
    this.showScreen('menuScreen');
  }

  startSelect() {
    this.state = GameState.SELECT;
    this.player1Select = null;
    this.player2Select = null;
    this.updateSelectUI();
    this.drawMechPreviews();
    this.showScreen('selectScreen');
  }

  selectMech(player, type) {
    if (player === 1) {
      this.player1Select = type;
    } else {
      this.player2Select = type;
    }
    this.updateSelectUI();

    if (this.player1Select && !this.player2Select) {
      document.getElementById('waitingOverlay').style.display = 'flex';
      setTimeout(() => {
        if (this.state === GameState.SELECT && !this.player2Select) {
          this.player2Select = this.player1Select === MechType.FLAME ? MechType.FROST : MechType.FLAME;
          this.updateSelectUI();
          setTimeout(() => this.startBattle(), 500);
        }
      }, 2000);
    }

    if (this.player1Select && this.player2Select) {
      document.getElementById('waitingOverlay').style.display = 'none';
      setTimeout(() => this.startBattle(), 500);
    }
  }

  updateSelectUI() {
    const flameCard = document.getElementById('flameCard');
    const frostCard = document.getElementById('frostCard');
    const turnText = document.getElementById('playerTurn');

    flameCard.classList.remove('selected');
    frostCard.classList.remove('selected');

    if (this.player1Select) {
      if (this.player1Select === MechType.FLAME) {
        flameCard.classList.add('selected');
      } else {
        frostCard.classList.add('selected');
      }
      turnText.textContent = 'PLAYER 2 - CHOOSE YOUR MECH';
    } else {
      turnText.textContent = 'PLAYER 1 - CHOOSE YOUR MECH';
    }

    if (this.player2Select) {
      turnText.textContent = 'BATTLE STARTING...';
    }
  }

  drawMechPreviews() {
    this.renderer.drawMechPreview(document.getElementById('flamePreview'), MechType.FLAME, true);
    this.renderer.drawMechPreview(document.getElementById('frostPreview'), MechType.FROST, true);
  }

  startBattle() {
    this.state = GameState.BATTLE;
    this.player1Type = this.player1Select || MechType.FLAME;
    this.player2Type = this.player2Select || MechType.FROST;

    this.player1Mech = new Mech(200, this.player1Type, true);
    this.player2Mech = new Mech(700, this.player2Type, false);
    this.winner = null;
    this.gameTime = 0;
    this.particles = new ParticleSystem();

    const p1Label = document.getElementById('p1Label');
    const p2Label = document.getElementById('p2Label');
    p1Label.textContent = this.player1Type.displayName;
    p2Label.textContent = this.player2Type.displayName;

    const p1Skill = document.getElementById('p1Skill');
    const p2Skill = document.getElementById('p2Skill');
    p1Skill.innerHTML = this.player1Type.name === 'flame' ? '<span>🔥</span>' : '<span>❄️</span>';
    p2Skill.innerHTML = this.player2Type.name === 'flame' ? '<span>🔥</span>' : '<span>❄️</span>';

    this.showScreen('battleScreen');
  }

  update(dt) {
    if (this.state !== GameState.BATTLE) return;

    this.gameTime += dt;

    this.player1Mech.update(dt, this.inputManager.player1, this.player2Mech, this.canvas.width);
    this.player2Mech.update(dt, this.inputManager.player2, this.player1Mech, this.canvas.width);

    if (this.player1Mech.type.name === 'frost' && this.player1Mech.isAttacking) {
      const p = new Projectile(
        this.player1Mech.x + (this.player1Mech.facing === 1 ? 64 : 0),
        this.player1Mech.y + 40,
        this.player1Mech.facing,
        this.player1Mech.type
      );
      this.player1Mech.projectiles.push(p);
      this.player1Mech.isAttacking = false;
    }

    if (this.player2Mech.type.name === 'frost' && this.player2Mech.isAttacking) {
      const p = new Projectile(
        this.player2Mech.x + (this.player2Mech.facing === 1 ? 64 : 0),
        this.player2Mech.y + 40,
        this.player2Mech.facing,
        this.player2Mech.type
      );
      this.player2Mech.projectiles.push(p);
      this.player2Mech.isAttacking = false;
    }

    this.player1Mech.projectiles.forEach(p => {
      if (p.checkCollision(this.player2Mech)) {
        const damage = p.damage * (this.player2Mech.isDefending ? 0.5 : 1);
        this.player2Mech.takeDamage(damage);
        p.active = false;
      }
    });

    this.player2Mech.projectiles.forEach(p => {
      if (p.checkCollision(this.player1Mech)) {
        const damage = p.damage * (this.player1Mech.isDefending ? 0.5 : 1);
        this.player1Mech.takeDamage(damage);
        p.active = false;
      }
    });

    this.particles.update(dt);

    if (this.player1Mech.type.name === 'flame' && (this.player1Mech.state === 'walk' || this.player1Mech.isUsingSkill)) {
      this.particles.emitTrail(this.player1Mech.x + 32, this.player1Mech.y + 90, 
        [this.player1Mech.type.colors.primary, this.player1Mech.type.colors.secondary], 1);
    }
    if (this.player2Mech.type.name === 'flame' && (this.player2Mech.state === 'walk' || this.player2Mech.isUsingSkill)) {
      this.particles.emitTrail(this.player2Mech.x + 32, this.player2Mech.y + 90, 
        [this.player2Mech.type.colors.primary, this.player2Mech.type.colors.secondary], 1);
    }

    this.updateHUD();

    if (this.player1Mech.hp <= 0) {
      this.endGame(this.player2Mech);
    } else if (this.player2Mech.hp <= 0) {
      this.endGame(this.player1Mech);
    }
  }

  updateHUD() {
    const p1HpPercent = (this.player1Mech.hp / this.player1Mech.type.maxHp) * 100;
    const p1EnergyPercent = (this.player1Mech.energy / this.player1Mech.type.energy) * 100;
    const p2HpPercent = (this.player2Mech.hp / this.player2Mech.type.maxHp) * 100;
    const p2EnergyPercent = (this.player2Mech.energy / this.player2Mech.type.energy) * 100;

    document.getElementById('p1HpBar').style.width = p1HpPercent + '%';
    document.getElementById('p1HpText').textContent = `${Math.ceil(this.player1Mech.hp)}/${this.player1Mech.type.maxHp}`;
    document.getElementById('p1EnergyBar').style.width = p1EnergyPercent + '%';
    document.getElementById('p1EnergyText').textContent = `${Math.ceil(this.player1Mech.energy)}/${this.player1Mech.type.energy}`;

    document.getElementById('p2HpBar').style.width = p2HpPercent + '%';
    document.getElementById('p2HpText').textContent = `${Math.ceil(this.player2Mech.hp)}/${this.player2Mech.type.maxHp}`;
    document.getElementById('p2EnergyBar').style.width = p2EnergyPercent + '%';
    document.getElementById('p2EnergyText').textContent = `${Math.ceil(this.player2Mech.energy)}/${this.player2Mech.type.maxHp}`;

    const p1Skill = document.getElementById('p1Skill');
    const p2Skill = document.getElementById('p2Skill');

    if (this.player1Mech.skillCooldown <= 0) {
      p1Skill.classList.add('ready');
      p1Skill.classList.remove('cooldown');
      document.getElementById('p1SkillCd').textContent = '';
    } else {
      p1Skill.classList.remove('ready');
      p1Skill.classList.add('cooldown');
      document.getElementById('p1SkillCd').textContent = Math.ceil(this.player1Mech.skillCooldown / 60) + 's';
    }

    if (this.player2Mech.skillCooldown <= 0) {
      p2Skill.classList.add('ready');
      p2Skill.classList.remove('cooldown');
      document.getElementById('p2SkillCd').textContent = '';
    } else {
      p2Skill.classList.remove('ready');
      p2Skill.classList.add('cooldown');
      document.getElementById('p2SkillCd').textContent = Math.ceil(this.player2Mech.skillCooldown / 60) + 's';
    }
  }

  endGame(winner) {
    this.state = GameState.RESULT;
    this.winner = winner;

    const resultTitle = document.getElementById('resultTitle');
    const resultSubtitle = document.getElementById('resultSubtitle');

    if (winner.isPlayer1) {
      resultTitle.textContent = 'PLAYER 1 胜利!';
      resultTitle.className = 'result-title p1-win';
    } else {
      resultTitle.textContent = 'PLAYER 2 胜利!';
      resultTitle.className = 'result-title p2-win';
    }

    resultSubtitle.textContent = winner.type.name === 'flame' ? 
      '烈焰的火焰焚烧了一切!' : '寒霜之力冻住了对手!';

    this.showScreen('resultScreen');
  }

  render() {
    if (this.state !== GameState.BATTLE && this.state !== GameState.RESULT) return;

    this.renderer.clear();
    this.renderer.drawBackground(this.gameTime);
    this.renderer.drawGround();

    if (this.player1Mech && this.player2Mech) {
      this.player1Mech.draw(this.renderer.ctx, this.particles);
      this.player2Mech.draw(this.renderer.ctx, this.particles);
    }

    this.particles.draw(this.renderer.ctx);
  }

  gameLoop(timestamp) {
    const dt = 1;
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  start() {
    this.gameLoop(0);
  }
}
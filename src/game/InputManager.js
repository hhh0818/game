export class InputManager {
  constructor() {
    this.player1 = { 
      left: false, right: false, jump: false, 
      attack: false, defend: false, skill: false 
    };
    this.player2 = { 
      left: false, right: false, jump: false, 
      attack: false, defend: false, skill: false 
    };
    
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  handleKeyDown(e) {
    switch (e.key.toLowerCase()) {
      case 'a': this.player1.left = true; break;
      case 'd': this.player1.right = true; break;
      case 'w': this.player1.jump = true; break;
      case 'j': this.player1.attack = true; break;
      case 'k': this.player1.defend = true; break;
      case 'l': this.player1.skill = true; break;
      case 'arrowleft': this.player2.left = true; e.preventDefault(); break;
      case 'arrowright': this.player2.right = true; e.preventDefault(); break;
      case 'arrowup': this.player2.jump = true; e.preventDefault(); break;
      case '1': this.player2.attack = true; break;
      case '2': this.player2.defend = true; break;
      case '3': this.player2.skill = true; break;
    }
  }

  handleKeyUp(e) {
    switch (e.key.toLowerCase()) {
      case 'a': this.player1.left = false; break;
      case 'd': this.player1.right = false; break;
      case 'w': this.player1.jump = false; break;
      case 'j': this.player1.attack = false; break;
      case 'k': this.player1.defend = false; break;
      case 'l': this.player1.skill = false; break;
      case 'arrowleft': this.player2.left = false; break;
      case 'arrowright': this.player2.right = false; break;
      case 'arrowup': this.player2.jump = false; break;
      case '1': this.player2.attack = false; break;
      case '2': this.player2.defend = false; break;
      case '3': this.player2.skill = false; break;
    }
  }

  getPlayerInput(playerNum) {
    return playerNum === 1 ? this.player1 : this.player2;
  }

  reset() {
    Object.keys(this.player1).forEach(key => this.player1[key] = false);
    Object.keys(this.player2).forEach(key => this.player2[key] = false);
  }
}
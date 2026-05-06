export const GameState = {
  MENU: 'menu',
  SELECT: 'select',
  BATTLE: 'battle',
  RESULT: 'result'
};

export const MechType = {
  FLAME: {
    name: 'flame',
    displayName: '烈焰',
    maxHp: 100,
    attack: 15,
    defense: 0.5,
    speed: 5,
    energy: 100,
    skillCost: 30,
    skillCooldown: 2000,
    attackRange: 70,
    attackType: 'melee',
    colors: {
      primary: '#ff4500',
      secondary: '#ff8c00',
      accent: '#ffcc00',
      dark: '#8b2500'
    }
  },
  FROST: {
    name: 'frost',
    displayName: '寒霜',
    maxHp: 100,
    attack: 10,
    defense: 0.5,
    speed: 4,
    energy: 100,
    skillCost: 20,
    skillCooldown: 1500,
    attackRange: 250,
    attackType: 'ranged',
    colors: {
      primary: '#00bfff',
      secondary: '#87ceeb',
      accent: '#e0ffff',
      dark: '#0077b6'
    }
  }
};
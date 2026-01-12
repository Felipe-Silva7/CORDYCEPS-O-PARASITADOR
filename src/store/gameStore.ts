import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PlayerMode = 'spore' | 'host';

export interface HostStats {
  type: string;
  displayName?: string;
  textureKey?: string;
  maxHp: number;
  speed: number;
  attack: number;
  abilities: string[];
}

export interface PlayerState {
  mode: PlayerMode;
  hp: number;
  maxHp: number;
  fungalControl: number; // 0-100
  currentHost: HostStats | null;
  lives: number;
  maxLives: number;
}

export interface EvolutionState {
  dna: number;
  upgrades: string[];
}

export interface WorldState {
  currentLevel: string;
  unlockedLevels: string[];
  nests: { level: string; x: number; y: number }[];
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  interact: boolean; // E
  attack: boolean; // Space/Click
}

export interface TutorialState {
  active: boolean;
  message: string;
}

interface GameState {
  player: PlayerState;
  evolution: EvolutionState;
  world: WorldState;
  input: InputState;
  tutorial: TutorialState;

  // Actions
  setPlayerMode: (mode: PlayerMode, host?: HostStats | null) => void;
  updateHp: (amount: number) => void;
  updateFungalControl: (amount: number) => void;
  addDna: (amount: number) => void;
  purchaseUpgrade: (upgradeId: string, cost: number) => void;
  unlockLevel: (levelId: string) => void;
  addNest: (level: string, x: number, y: number) => void;
  resetPlayerToSpore: () => void;
  loseLife: () => void;
  resetLives: () => void;
  clearProgress: () => void;
  fullReset: () => void;
  setInput: (input: Partial<InputState>) => void;
  showTutorial: (message: string) => void;
  hideTutorial: () => void;
}

const INITIAL_PLAYER_STATE: PlayerState = {
  mode: 'spore',
  hp: 1,
  maxHp: 1,
  fungalControl: 100,
  currentHost: null,
  lives: 3,
  maxLives: 3,
};

const INITIAL_EVOLUTION_STATE: EvolutionState = {
  dna: 0,
  upgrades: [],
};

const INITIAL_WORLD_STATE: WorldState = {
  currentLevel: 'level1',
  unlockedLevels: ['level1'],
  nests: [],
};

const INITIAL_INPUT_STATE: InputState = {
  up: false,
  down: false,
  left: false,
  right: false,
  interact: false,
  attack: false,
};

const initializer = (set: any, _get: any): GameState => ({
  player: { ...INITIAL_PLAYER_STATE },
  evolution: { ...INITIAL_EVOLUTION_STATE },
  world: { ...INITIAL_WORLD_STATE },
  input: { ...INITIAL_INPUT_STATE },
  tutorial: { active: false, message: '' },

  setPlayerMode: (mode, host = null) =>
    set((state: GameState) => {
      if (mode === 'spore') {
        return {
          player: {
            ...state.player,
            mode: 'spore',
            hp: 1,
            maxHp: 1,
            currentHost: null,
            fungalControl: 100,
          },
        };
      }
      return {
        player: {
          ...state.player,
          mode: 'host',
          hp: host ? host.maxHp : 100,
          maxHp: host ? host.maxHp : 100,
          currentHost: host,
          fungalControl: 100,
        },
      };
    }),

  updateHp: (amount) =>
    set((state: GameState) => {
      const newHp = Math.min(Math.max(state.player.hp + amount, 0), state.player.maxHp);
      return { player: { ...state.player, hp: newHp } };
    }),

  updateFungalControl: (amount) =>
    set((state: GameState) => {
      const newControl = Math.min(Math.max(state.player.fungalControl + amount, 0), 100);
      return { player: { ...state.player, fungalControl: newControl } };
    }),

  addDna: (amount) =>
    set((state: GameState) => ({
      evolution: { ...state.evolution, dna: state.evolution.dna + amount },
    })),

  purchaseUpgrade: (upgradeId, cost) =>
    set((state: GameState) => {
      if (state.evolution.dna >= cost && !state.evolution.upgrades.includes(upgradeId)) {
        return {
          evolution: {
            dna: state.evolution.dna - cost,
            upgrades: [...state.evolution.upgrades, upgradeId],
          },
        };
      }
      return state;
    }),

  unlockLevel: (levelId) =>
    set((state: GameState) => {
      if (!state.world.unlockedLevels.includes(levelId)) {
        return {
          world: {
            ...state.world,
            unlockedLevels: [...state.world.unlockedLevels, levelId],
          },
        };
      }
      return state;
    }),

  addNest: (level, x, y) =>
    set((state: GameState) => ({
      world: {
        ...state.world,
        nests: [...state.world.nests, { level, x, y }],
      },
    })),

  resetPlayerToSpore: () =>
    set((state: GameState) => ({
      player: {
        ...state.player,
        mode: 'spore',
        hp: 1,
        maxHp: 1,
        currentHost: null,
        fungalControl: 100,
      },
    })),

  loseLife: () =>
    set((state: GameState) => {
      const nextLives = Math.max(0, state.player.lives - 1);
      return {
        player: {
          ...state.player,
          lives: nextLives,
        },
      };
    }),

  resetLives: () =>
    set((state: GameState) => ({
      player: {
        ...state.player,
        lives: state.player.maxLives,
      },
    })),

  clearProgress: () => {
    try {
      window.localStorage.removeItem('cordyceps-storage');
    } catch {
    }
    set(
      {
        player: { ...INITIAL_PLAYER_STATE },
        evolution: { ...INITIAL_EVOLUTION_STATE },
        world: { ...INITIAL_WORLD_STATE },
        input: { ...INITIAL_INPUT_STATE },
        tutorial: { active: false, message: '' },
      },
      true
    );
  },

  fullReset: () => {
    try {
      window.localStorage.removeItem('cordyceps-storage');
    } catch {
    }
    set(
      {
        player: { ...INITIAL_PLAYER_STATE },
        evolution: { ...INITIAL_EVOLUTION_STATE },
        world: { ...INITIAL_WORLD_STATE },
        input: { ...INITIAL_INPUT_STATE },
        tutorial: { active: false, message: '' },
      },
      true
    );
  },

  setInput: (input) =>
    set((state: GameState) => ({
      input: { ...state.input, ...input },
    })),

  showTutorial: (message) =>
    set(() => ({
      tutorial: { active: true, message },
    })),

  hideTutorial: () =>
    set(() => ({
      tutorial: { active: false, message: '' },
    })),
});

const shouldPersist = import.meta.env.PROD;

export const useGameStore = create<GameState>()(
  shouldPersist
    ? (persist(initializer as any, {
        name: 'cordyceps-storage',
        partialize: (state: GameState) => ({
          evolution: state.evolution,
          world: state.world,
        }),
      }) as any)
    : (initializer as any)
);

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

export const useGameStore = create<GameState>()(
  persist(
    (set, _get) => ({
      player: { ...INITIAL_PLAYER_STATE },
      evolution: { ...INITIAL_EVOLUTION_STATE },
      world: { ...INITIAL_WORLD_STATE },
      input: { ...INITIAL_INPUT_STATE },
      tutorial: { active: false, message: '' },

      setPlayerMode: (mode, host = null) =>
        set((state) => {
          if (mode === 'spore') {
             return {
                player: {
                    ...state.player,
                    mode: 'spore',
                    hp: 1,
                    maxHp: 1,
                    currentHost: null,
                    fungalControl: 100
                }
             }
          }
          // Host mode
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
        set((state) => {
          const newHp = Math.min(Math.max(state.player.hp + amount, 0), state.player.maxHp);
          // Death logic handled in game loop or by subscriber, but we update state here
          return { player: { ...state.player, hp: newHp } };
        }),

      updateFungalControl: (amount) =>
        set((state) => {
          const newControl = Math.min(Math.max(state.player.fungalControl + amount, 0), 100);
          return { player: { ...state.player, fungalControl: newControl } };
        }),

      addDna: (amount) =>
        set((state) => ({
          evolution: { ...state.evolution, dna: state.evolution.dna + amount },
        })),

      purchaseUpgrade: (upgradeId, cost) =>
        set((state) => {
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
        set((state) => {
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
        set((state) => ({
          world: {
            ...state.world,
            nests: [...state.world.nests, { level, x, y }],
          },
        })),

      resetPlayerToSpore: () =>
        set((state) => ({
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
        set((state) => {
          const nextLives = Math.max(0, state.player.lives - 1);
          return {
            player: {
              ...state.player,
              lives: nextLives,
            },
          };
        }),

      resetLives: () =>
        set((state) => ({
          player: {
            ...state.player,
            lives: state.player.maxLives,
          },
        })),
        
      setInput: (input) =>
        set((state) => ({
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

      fullReset: () => set({
          player: { ...INITIAL_PLAYER_STATE },
          evolution: { ...INITIAL_EVOLUTION_STATE },
          world: { ...INITIAL_WORLD_STATE },
          input: { ...INITIAL_INPUT_STATE },
          tutorial: { active: false, message: '' }
      })
    }),
    {
      name: 'cordyceps-storage', // unique name
      partialize: (state) => ({
        evolution: state.evolution,
        world: state.world,
        // We might want to persist player state if we save exact position, 
        // but for now let's say we respawn at nest/start if we reload page,
        // or maybe we do save player state. The prompt says "save progress".
        // Let's save everything for now.
        player: state.player
      }),
    }
  )
);

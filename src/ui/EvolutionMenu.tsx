import React from 'react';
import { useGameStore } from '../store/gameStore';

const UPGRADES = [
  { id: 'tough_spore', name: 'Esporo Resistente', cost: 5, description: 'Dura mais tempo fora do hospedeiro' },
  { id: 'fast_spore', name: 'Esporo Veloz', cost: 10, description: 'Move-se mais rápido' },
  { id: 'silent_infection', name: 'Infecção Silenciosa', cost: 15, description: 'Inimigos demoram mais para notar' },
  { id: 'dash', name: 'Dash', cost: 20, description: 'Habilidade de esquiva para hospedeiros' },
  { id: 'mind_control', name: 'Domínio Mental', cost: 30, description: 'Controle dura 50% mais' },
];

interface Props {
  onClose: () => void;
}

export const EvolutionMenu: React.FC<Props> = ({ onClose }) => {
  const { evolution, purchaseUpgrade } = useGameStore();

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0,0,0,0.9)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      zIndex: 100
    }}>
      <h1>Evolução Fúngica</h1>
      <div style={{ maxWidth: '760px', padding: '0 16px', opacity: 0.85, textAlign: 'center' }}>
        Ganhe DNA infectando hospedeiros e gaste aqui para evoluir permanentemente.
        <br />
        Dica: se o controle fúngico do hospedeiro zerar, você volta a ser Esporo.
      </div>
      <div style={{ marginBottom: '20px', fontSize: '20px', color: '#ff0' }}>
        DNA Disponível: {evolution.dna}
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '20px',
        maxHeight: '60%',
        overflowY: 'auto',
        padding: '20px'
      }}>
        {UPGRADES.map((upgrade) => {
          const isPurchased = evolution.upgrades.includes(upgrade.id);
          const canAfford = evolution.dna >= upgrade.cost;

          return (
            <div key={upgrade.id} style={{
              border: `1px solid ${isPurchased ? '#0f0' : '#555'}`,
              padding: '15px',
              borderRadius: '8px',
              backgroundColor: isPurchased ? 'rgba(0,255,0,0.1)' : 'rgba(255,255,255,0.05)',
              opacity: isPurchased ? 1 : (canAfford ? 1 : 0.5)
            }}>
              <h3 style={{ margin: '0 0 5px 0' }}>{upgrade.name}</h3>
              <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#aaa' }}>{upgrade.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#ff0' }}>Cost: {upgrade.cost}</span>
                <button
                  disabled={isPurchased || !canAfford}
                  onClick={() => purchaseUpgrade(upgrade.id, upgrade.cost)}
                  style={{
                    padding: '5px 10px',
                    cursor: (isPurchased || !canAfford) ? 'default' : 'pointer',
                    backgroundColor: isPurchased ? '#0f0' : (canAfford ? '#fff' : '#333'),
                    color: isPurchased ? '#000' : '#000',
                    border: 'none',
                    borderRadius: '4px'
                  }}
                >
                  {isPurchased ? 'Adquirido' : 'Evoluir'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button 
        onClick={onClose}
        style={{
          marginTop: '30px',
          padding: '10px 30px',
          fontSize: '18px',
          cursor: 'pointer',
          backgroundColor: '#333',
          color: 'white',
          border: '1px solid white'
        }}
      >
        Voltar ao Jogo
      </button>
    </div>
  );
};

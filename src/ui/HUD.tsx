import React from 'react';
import { useGameStore } from '../store/gameStore';

export const HUD: React.FC = () => {
  const { player, evolution } = useGameStore();

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      padding: '20px',
      pointerEvents: 'none', // Allow clicks to pass through to game
      display: 'flex',
      justifyContent: 'space-between',
      color: 'white',
      fontFamily: 'monospace',
      textShadow: '1px 1px 0 #000'
    }}>
      <div className="left-panel">
        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
          Mode: <span style={{ color: player.mode === 'spore' ? '#0f0' : '#f00' }}>{player.mode.toUpperCase()}</span>
        </div>
        
        {player.mode === 'host' && player.currentHost && (
          <div style={{ marginTop: '10px' }}>
            <div>Hospedeiro: {player.currentHost.displayName ?? player.currentHost.type}</div>
            <div style={{ 
              width: '200px', 
              height: '20px', 
              border: '1px solid white',
              marginTop: '5px',
              position: 'relative'
            }}>
              <div style={{
                width: `${(player.hp / player.maxHp) * 100}%`,
                height: '100%',
                backgroundColor: '#f00',
                transition: 'width 0.2s'
              }} />
              <span style={{ position: 'absolute', top: 0, left: '5px', fontSize: '12px' }}>
                HP: {Math.ceil(player.hp)}/{player.maxHp}
              </span>
            </div>
            
            <div style={{ 
              width: '200px', 
              height: '20px', 
              border: '1px solid white',
              marginTop: '5px',
              position: 'relative'
            }}>
              <div style={{
                width: `${player.fungalControl}%`,
                height: '100%',
                backgroundColor: '#0f0',
                transition: 'width 0.2s'
              }} />
              <span style={{ position: 'absolute', top: 0, left: '5px', fontSize: '12px', color: 'black' }}>
                Control: {Math.ceil(player.fungalControl)}%
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="right-panel">
        <div style={{ fontSize: '24px', color: '#ff0' }}>
          DNA: {evolution.dna}
        </div>
        <div style={{ fontSize: '18px', color: '#fff', marginTop: '6px' }}>
          Vidas: {player.lives}
        </div>
        <div style={{ fontSize: '12px', opacity: 0.7 }}>
          Upgrades: {evolution.upgrades.length}
        </div>
      </div>
    </div>
  );
};

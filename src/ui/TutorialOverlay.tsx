import React from 'react';
import { useGameStore } from '../store/gameStore';

export const TutorialOverlay: React.FC = () => {
  const { tutorial, hideTutorial } = useGameStore();

  if (!tutorial.active) return null;

  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      padding: '15px 20px',
      borderRadius: '8px',
      border: '1px solid #0f0',
      color: 'white',
      maxWidth: '80%',
      textAlign: 'center',
      pointerEvents: 'auto',
      zIndex: 40,
      animation: 'fadeIn 0.5s'
    }}>
      <p style={{ margin: 0, fontSize: '16px' }}>{tutorial.message}</p>
      <button
        onClick={hideTutorial}
        style={{
          marginTop: '10px',
          padding: '6px 12px',
          background: 'rgba(255,255,255,0.1)',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.4)',
          borderRadius: '6px',
          cursor: 'pointer',
          width: '100%'
        }}
      >
        OK
      </button>
    </div>
  );
};

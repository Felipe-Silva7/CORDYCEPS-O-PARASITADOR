import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { phaserConfig } from './phaserConfig';
import { HUD } from '../ui/HUD';
import { EvolutionMenu } from '../ui/EvolutionMenu';
import { MobileControls } from '../ui/MobileControls';
import { TutorialOverlay } from '../ui/TutorialOverlay';

export const Game: React.FC = () => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const pausedScenesRef = useRef<string[]>([]);
  const [showEvolution, setShowEvolution] = useState(false);
  const [phaserReady, setPhaserReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;

    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(phaserConfig);

      const onReady = () => setPhaserReady(true);
      gameRef.current.events.on('phaser-ready', onReady);
      
      // Handle resizing
      const handleResize = () => {
        if (gameRef.current) {
          gameRef.current.scale.resize(window.innerWidth, window.innerHeight);
        }
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        if (gameRef.current) {
          gameRef.current.events.off('phaser-ready', onReady);
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      };
    }
  }, [started]);

  useEffect(() => {
    const mm = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mm.matches);
    update();
    mm.addEventListener('change', update);
    return () => mm.removeEventListener('change', update);
  }, []);

  // Listen for 'M' key to toggle menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'm') {
        setShowEvolution(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const game = gameRef.current;
    if (!started || !game) return;

    if (showEvolution) {
      pausedScenesRef.current = [];
      const activeScenes = game.scene.getScenes(true);
      activeScenes.forEach((s) => {
        if (!s.scene.isPaused()) {
          s.scene.pause();
          pausedScenesRef.current.push(s.scene.key);
        }
      });
      game.input.enabled = false;
      return;
    }

    pausedScenesRef.current.forEach((key) => {
      const s = game.scene.getScene(key);
      if (s && s.scene.isPaused()) {
        s.scene.resume();
      }
    });
    pausedScenesRef.current = [];
    game.input.enabled = true;
  }, [showEvolution, started]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <div id="game-container" style={{ width: '100%', height: '100%' }} />

      {!started && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at center, rgba(0,255,0,0.08), rgba(0,0,0,0.95))',
          color: 'white',
          zIndex: 100,
          padding: '24px',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: isMobile ? '26px' : '44px',
            fontWeight: 800,
            color: '#00ff00',
            marginBottom: '10px'
          }}>
            CORDYCEPS-O-PARASITADOR
          </div>
          <div style={{ opacity: 0.85, marginBottom: '18px', maxWidth: '720px', lineHeight: 1.4 }}>
            Você é um esporo. Procure um hospedeiro, infecte, ganhe DNA e evolua.
            <br />
            {isMobile
              ? 'Celular: D-pad mover • Botão E infectar • MENU/EVOLVE evoluir'
              : 'PC: WASD mover • E infectar • M evoluir'}
          </div>
          <button
            onClick={() => setStarted(true)}
            style={{
              padding: '12px 18px',
              fontSize: '16px',
              background: 'rgba(0,0,0,0.55)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.6)',
              borderRadius: '10px',
              cursor: 'pointer',
              minWidth: '240px'
            }}
          >
            INICIAR
          </button>
        </div>
      )}

      {started && !phaserReady && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at center, rgba(0,255,0,0.08), rgba(0,0,0,0.95))',
          color: 'white',
          zIndex: 80,
          padding: '24px',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: isMobile ? '26px' : '44px',
            fontWeight: 800,
            color: '#00ff00',
            marginBottom: '10px'
          }}>
            CORDYCEPS-O-PARASITADOR
          </div>
          <div style={{ opacity: 0.85, marginBottom: '18px', maxWidth: '720px', lineHeight: 1.4 }}>
            Carregando…
            <br />
            Você é um esporo. Procure um hospedeiro, infecte e evolua com DNA.
          </div>
          <div style={{ opacity: 0.7, fontSize: '14px' }}>
            {isMobile
              ? 'Celular: D-pad para mover • Botão E para infectar • MENU/EVOLVE para evoluir'
              : 'PC: WASD para mover • E para infectar • M para evoluir'}
          </div>
        </div>
      )}
      
      {started && !showEvolution && <HUD />}
      {started && !showEvolution && <MobileControls />}
      {started && !showEvolution && <TutorialOverlay />}
      
      {started && showEvolution && (
        <EvolutionMenu onClose={() => setShowEvolution(false)} />
      )}
      
      {started && !isMobile && (
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          color: '#aaa',
          fontSize: '12px',
          pointerEvents: 'none',
          zIndex: 20,
        }}>
          WASD: mover | E: infectar | M: evoluir
        </div>
      )}
      
      {started && isMobile && !showEvolution && (
        <button
          onClick={() => setShowEvolution(true)}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            padding: '10px 12px',
            background: 'rgba(0,0,0,0.55)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.6)',
            borderRadius: '8px',
            zIndex: 60,
            fontSize: '14px',
          }}
        >
          MENU/EVOLVE
        </button>
      )}
    </div>
  );
};

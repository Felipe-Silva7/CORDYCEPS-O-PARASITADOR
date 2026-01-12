import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

export const MobileControls: React.FC = () => {
  const { setInput } = useGameStore();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Basic mobile detection
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      if (/android/i.test(userAgent) || /iPad|iPhone|iPod/.test(userAgent)) {
        setIsMobile(true);
      } else {
        // Also enable if screen width is small (dev tools testing)
        setIsMobile(window.innerWidth <= 768);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile) return null;

  // Helper to create touch handlers
  const createHandlers = (key: 'up' | 'down' | 'left' | 'right' | 'attack') => ({
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault(); // Prevent scroll/zoom
      setInput({ [key]: true });
    },
    onTouchEnd: (e: React.TouchEvent) => {
      e.preventDefault();
      setInput({ [key]: false });
    },
    onMouseDown: () => setInput({ [key]: true }), // For mouse testing on PC
    onMouseUp: () => setInput({ [key]: false }),
    onMouseLeave: () => setInput({ [key]: false })
  });

  const interactHandlers = {
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault();
      setInput({ interact: true });
      window.setTimeout(() => setInput({ interact: false }), 150);
    },
    onMouseDown: () => {
      setInput({ interact: true });
      window.setTimeout(() => setInput({ interact: false }), 150);
    }
  };

  const btnStyle: React.CSSProperties = {
    width: '56px',
    height: '56px',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    border: '2px solid rgba(255, 255, 255, 0.5)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '22px',
    userSelect: 'none',
    touchAction: 'none'
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: 'calc(env(safe-area-inset-bottom, 0px) + 90px)',
      left: '0',
      width: '100%',
      height: '150px',
      pointerEvents: 'none', // Let clicks pass through empty areas
      zIndex: 50,
      display: 'flex',
      justifyContent: 'space-between',
      padding: '0 20px',
      boxSizing: 'border-box'
    }}>
      {/* D-Pad Area */}
      <div style={{
        pointerEvents: 'auto',
        position: 'relative',
        width: '150px',
        height: '150px',
      }}>
        <div style={{ ...btnStyle, position: 'absolute', top: 0, left: '45px' }} {...createHandlers('up')}>↑</div>
        <div style={{ ...btnStyle, position: 'absolute', bottom: 0, left: '45px' }} {...createHandlers('down')}>↓</div>
        <div style={{ ...btnStyle, position: 'absolute', top: '45px', left: 0 }} {...createHandlers('left')}>←</div>
        <div style={{ ...btnStyle, position: 'absolute', top: '45px', right: 0 }} {...createHandlers('right')}>→</div>
      </div>

      {/* Action Buttons */}
      <div style={{
        pointerEvents: 'auto',
        display: 'flex',
        gap: '20px',
        alignItems: 'flex-end'
      }}>
        <div style={{ ...btnStyle, backgroundColor: 'rgba(255, 0, 0, 0.3)' }} {...interactHandlers}>
          E
        </div>
        {/* <div style={{ ...btnStyle, backgroundColor: 'rgba(0, 0, 255, 0.3)' }} {...createHandlers('attack')}>
          Atk
        </div> */}
      </div>
    </div>
  );
};

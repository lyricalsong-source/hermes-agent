import React, { useCallback, useRef } from 'react';

const FloatingBall: React.FC = () => {
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    dragStart.current = { x: e.screenX, y: e.screenY };
  }, []);

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    window.xiaoming.window.snap();
  }, []);

  const handleClick = useCallback(() => {
    window.xiaoming.window.togglePanel();
  }, []);

  return (
    <div
      className="floating-ball"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      title="小明助手"
    >
      <span className="floating-ball-icon">小</span>
    </div>
  );
};

export default FloatingBall;

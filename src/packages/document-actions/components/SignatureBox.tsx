import { useCallback, useRef, useState } from 'react';
import type { SignaturePosition } from '../types/esign';

interface SignatureBoxProps {
  position: SignaturePosition;
  specimen: string;
  bounds: { width: number; height: number };
  onPositionChange: (position: SignaturePosition) => void;
  onDelete: (id: number) => void;
}

export function SignatureBox({
  position,
  specimen,
  bounds,
  onPositionChange,
  onDelete,
}: SignatureBoxProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const resizeStart = useRef({ x: 0, y: 0, w: 0, h: 0 });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isResizing) return;
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        posX: position.x,
        posY: position.y,
      };

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - dragStart.current.x;
        const deltaY = moveEvent.clientY - dragStart.current.y;

        const newX = Math.max(
          0,
          Math.min(dragStart.current.posX + deltaX, bounds.width - position.width),
        );
        const newY = Math.max(
          0,
          Math.min(dragStart.current.posY + deltaY, bounds.height - position.height),
        );

        onPositionChange({ ...position, x: newX, y: newY });
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [position, bounds, onPositionChange, isResizing],
  );

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      resizeStart.current = {
        x: e.clientX,
        y: e.clientY,
        w: position.width,
        h: position.height,
      };

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - resizeStart.current.x;
        const deltaY = moveEvent.clientY - resizeStart.current.y;

        const newWidth = Math.min(
          bounds.width - position.x,
          Math.max(60, resizeStart.current.w + deltaX),
        );
        const newHeight = Math.min(
          bounds.height - position.y,
          Math.max(30, resizeStart.current.h + deltaY),
        );

        onPositionChange({ ...position, width: newWidth, height: newHeight });
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [position, bounds, onPositionChange],
  );

  return (
    <div
      className="group absolute"
      style={{
        left: position.x,
        top: position.y,
        width: position.width,
        height: position.height,
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Dashed border */}
      <div className="border-brand-600 pointer-events-none absolute inset-0 border-[1.5px] border-dashed" />

      {/* Signature specimen or placeholder */}
      {specimen ? (
        <img
          src={specimen}
          alt="Signature"
          className="pointer-events-none size-full object-contain p-1"
          draggable={false}
        />
      ) : (
        <div className="pointer-events-none flex size-full items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-brand-600">
            <path
              d="M22.5 4.5L27.5 9.5L11.5 25.5L5 27L6.5 20.5L22.5 4.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              transform="scale(0.75)"
            />
            <path
              d="M5 29C8 29 10 27 12 27C14 27 15 29 17 29"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.6"
              transform="scale(0.75)"
            />
          </svg>
        </div>
      )}

      {/* Delete button */}
      <button
        type="button"
        className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-neutral-900 text-white opacity-0 transition-opacity group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(position.id);
        }}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M1 1L9 9M9 1L1 9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Resize handle */}
      <div
        className="bg-brand-600 absolute -bottom-1 -right-1 size-3 cursor-se-resize rounded-sm opacity-0 transition-opacity group-hover:opacity-100"
        onMouseDown={handleResizeMouseDown}
      />
    </div>
  );
}

import { KeyboardEvent, useRef } from 'react';
import { FieldRoom } from '../data/fieldOffice';

export interface FieldOfficeSvgProps {
  rooms: FieldRoom[];
  selectedRoomId: string | null;
  onSelectRoom: (id: string | null) => void;
}

const ROOM_BOXES = [
  { x: 24, y: 58, w: 284, h: 148 },
  { x: 332, y: 58, w: 284, h: 148 },
  { x: 24, y: 226, w: 284, h: 148 },
  { x: 332, y: 226, w: 284, h: 148 },
];

export function FieldOfficeSvg({ rooms, selectedRoomId, onSelectRoom }: FieldOfficeSvgProps) {
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);

  const handleKeyDown = (idx: number, roomId: string, e: KeyboardEvent<SVGGElement>) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    let nextIdx: number | null = null;

    if (e.key === 'ArrowRight') nextIdx = row * 2 + ((col + 1) % 2);
    else if (e.key === 'ArrowLeft') nextIdx = row * 2 + ((col + 1) % 2);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') nextIdx = ((row + 1) % 2) * 2 + col;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRoom(roomId);
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onSelectRoom(null);
      return;
    }

    if (nextIdx !== null && rooms[nextIdx]) {
      e.preventDefault();
      nodeRefs.current[nextIdx]?.focus();
      onSelectRoom(rooms[nextIdx].id);
    }
  };

  return (
    <svg
      className="fo-svg"
      viewBox="0 0 640 400"
      role="group"
      aria-label="Field Office 2D architectural floor plan"
    >
      <defs>
        <filter id="fo-raised" x="-12%" y="-12%" width="124%" height="124%">
          <feDropShadow dx="-4" dy="-4" stdDeviation="4" floodColor="#1E2530" floodOpacity="0.9" />
          <feDropShadow dx="4" dy="4" stdDeviation="5" floodColor="#0A0D12" floodOpacity="0.95" />
        </filter>
        <filter id="fo-pressed" x="-8%" y="-8%" width="116%" height="116%">
          <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#0A0D12" floodOpacity="0.9" />
        </filter>
      </defs>

      <rect x="0" y="0" width="640" height="400" fill="#0E1116" rx="12" />
      <rect x="24" y="16" width="592" height="28" rx="6" fill="#161B22" stroke="#232A34" />
      <text x="320" y="34" textAnchor="middle" fill="#8B949E" fontSize="11" fontFamily="monospace">
        HALL OF FAME WALL · CORRIDOR
      </text>

      {rooms.slice(0, 4).map((room, idx) => {
        const box = ROOM_BOXES[idx];
        const isSelected = selectedRoomId === room.id;
        return (
          <g
            key={room.id}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            className="fo-svg-room"
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`${room.code} ${room.name}`}
            onClick={() => onSelectRoom(room.id)}
            onKeyDown={(e) => handleKeyDown(idx, room.id, e)}
          >
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="14"
              fill={isSelected ? '#12171E' : '#161B22'}
              stroke={isSelected ? '#3FB950' : '#232A34'}
              strokeWidth={isSelected ? 1.5 : 1}
              filter={isSelected ? 'url(#fo-pressed)' : 'url(#fo-raised)'}
            />
            <circle
              cx={box.x + box.w - 22}
              cy={box.y + 24}
              r="5"
              fill={isSelected ? '#3FB950' : room.status === 'shipped' ? '#58A6FF' : '#8B949E'}
            />
            <text
              x={box.x + 18}
              y={box.y + 30}
              fill="#8B949E"
              fontSize="12"
              fontFamily="monospace"
            >
              {room.code}
            </text>
            <text
              x={box.x + 18}
              y={box.y + 66}
              fill="#E6EDF3"
              fontSize="18"
              fontWeight="600"
              fontFamily="sans-serif"
            >
              {room.name}
            </text>
            <text
              x={box.x + 18}
              y={box.y + 94}
              fill="#8B949E"
              fontSize="12"
              fontFamily="sans-serif"
            >
              {room.domain}
            </text>
            <text
              x={box.x + 18}
              y={box.y + 126}
              fill={isSelected ? '#3FB950' : '#58A6FF'}
              fontSize="11"
              fontFamily="monospace"
            >
              {isSelected ? 'ACTIVE BAY' : 'ENTER TO INSPECT'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

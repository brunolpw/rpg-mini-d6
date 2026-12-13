import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DoorOpen,
  Eraser,
  Flame,
  Gem,
  Grid3X3,
  Loader2,
  Maximize2,
  MousePointer2,
  Package,
  PaintBucket,
  Skull,
  Square,
  TreePine,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  RoomMap as RoomMapData,
  RoomMapElement,
  RoomMapToken,
  RosterEntry,
} from '../../api/rooms';

type Tool = 'select' | 'wall' | 'floor' | 'door' | 'object' | 'erase';

const EMPTY_MAP: RoomMapData = {
  cols: 24,
  rows: 16,
  cell: 40,
  elements: [],
  tokens: [],
};

const OBJECT_ICONS = {
  crate: Package,
  chest: Package,
  tree: TreePine,
  rock: Square,
  fire: Flame,
  skull: Skull,
  gem: Gem,
} as const;

type ObjectIcon = keyof typeof OBJECT_ICONS;

const SIZES = [
  { label: '16 × 16', cols: 16, rows: 16 },
  { label: '24 × 16', cols: 24, rows: 16 },
  { label: '24 × 24', cols: 24, rows: 24 },
  { label: '32 × 24', cols: 32, rows: 24 },
  { label: '32 × 32', cols: 32, rows: 32 },
];

const TOOLS: Array<{ id: Tool; label: string; icon: typeof Square }> = [
  { id: 'select', label: 'Selecionar / mover', icon: MousePointer2 },
  { id: 'wall', label: 'Parede', icon: Square },
  { id: 'floor', label: 'Piso', icon: PaintBucket },
  { id: 'door', label: 'Porta', icon: DoorOpen },
  { id: 'object', label: 'Objeto', icon: Package },
  { id: 'erase', label: 'Borracha', icon: Eraser },
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function cellKey(x: number, y: number): string {
  return `${x}:${y}`;
}

function applyTool(
  elements: RoomMapElement[],
  tool: Tool,
  x: number,
  y: number,
  objectIcon: ObjectIcon
): RoomMapElement[] {
  const previous = elements.find((element) => element.x === x && element.y === y);
  const without = elements.filter(
    (element) => !(element.x === x && element.y === y)
  );

  if (tool === 'erase') return without;
  if (tool === 'wall' || tool === 'floor') {
    return [
      ...without,
      { id: `${tool}-${x}-${y}`, type: tool, x, y },
    ];
  }
  if (tool === 'door') {
    return [
      ...without,
      {
        id: `door-${x}-${y}`,
        type: 'door',
        x,
        y,
        dir: previous?.type === 'door' && previous.dir === 'h' ? 'v' : 'h',
      },
    ];
  }
  if (tool === 'object') {
    return [
      ...without,
      { id: `object-${x}-${y}`, type: 'object', x, y, icon: objectIcon },
    ];
  }
  return elements;
}

function freeCell(map: RoomMapData): { x: number; y: number } {
  const occupied = new Set(
    map.tokens.map((token) => cellKey(token.x, token.y))
  );
  for (let y = 0; y < map.rows; y += 1) {
    for (let x = 0; x < map.cols; x += 1) {
      if (!occupied.has(cellKey(x, y))) return { x, y };
    }
  }
  return { x: Math.floor(map.cols / 2), y: Math.floor(map.rows / 2) };
}

interface RoomMapProps {
  map: RoomMapData | null;
  isGm: boolean;
  saving: boolean;
  roster: Record<string, RosterEntry>;
  onSave: (map: RoomMapData) => Promise<void>;
}

export function RoomMap({
  map,
  isGm,
  saving,
  roster,
  onSave,
}: RoomMapProps) {
  const [draft, setDraft] = useState<RoomMapData>(map ?? EMPTY_MAP);
  const [tool, setTool] = useState<Tool>('select');
  const [objectIcon, setObjectIcon] = useState<ObjectIcon>('crate');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedToken, setSelectedToken] = useState<string | null>(null);

  const draftRef = useRef(draft);
  const dirtyRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const paintingRef = useRef<Set<string>>(new Set());
  const panRef = useRef<{
    clientX: number;
    clientY: number;
    x: number;
    y: number;
  } | null>(null);
  const dragTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (dirtyRef.current) return;
    const next = map ?? EMPTY_MAP;
    setDraft(next);
    draftRef.current = next;
  }, [map]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom((value) =>
        Math.max(0.5, Math.min(2.5, value + (event.deltaY < 0 ? 0.1 : -0.1)))
      );
    };
    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, []);

  useEffect(() => {
    if (!selectedToken) return;
    if (!draft.tokens.some((token) => token.id === selectedToken)) {
      setSelectedToken(null);
    }
  }, [draft.tokens, selectedToken]);

  const updateDraft = (next: RoomMapData) => {
    draftRef.current = next;
    setDraft(next);
  };

  const commit = async (next: RoomMapData) => {
    updateDraft(next);
    dirtyRef.current = true;
    try {
      await onSave(next);
    } finally {
      dirtyRef.current = false;
    }
  };

  const cellFromEvent = (clientX: number, clientY: number) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = Math.floor(((clientX - rect.left) / rect.width) * draft.cols);
    const y = Math.floor(((clientY - rect.top) / rect.height) * draft.rows);
    if (x < 0 || y < 0 || x >= draft.cols || y >= draft.rows) return null;
    return { x, y };
  };

  const paintAt = (clientX: number, clientY: number) => {
    const cell = cellFromEvent(clientX, clientY);
    if (!cell) return;
    if (
      (tool === 'door' || tool === 'object') &&
      paintingRef.current.size > 0
    ) {
      return;
    }
    const key = cellKey(cell.x, cell.y);
    if (paintingRef.current.has(key)) return;
    paintingRef.current.add(key);
    updateDraft({
      ...draftRef.current,
      elements: applyTool(
        draftRef.current.elements,
        tool,
        cell.x,
        cell.y,
        objectIcon
      ),
    });
  };

  const handleGridPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== 'select') {
      if (!isGm) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      paintingRef.current = new Set();
      paintAt(event.clientX, event.clientY);
      return;
    }
    panRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      x: pan.x,
      y: pan.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleGridPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== 'select') {
      if (!isGm) return;
      paintAt(event.clientX, event.clientY);
      return;
    }
    if (!panRef.current) return;
    setPan({
      x: panRef.current.x + event.clientX - panRef.current.clientX,
      y: panRef.current.y + event.clientY - panRef.current.clientY,
    });
  };

  const handleGridPointerUp = () => {
    if (tool !== 'select') {
      if (isGm && paintingRef.current.size > 0) {
        void commit(draftRef.current);
      }
      paintingRef.current = new Set();
      return;
    }
    panRef.current = null;
  };

  const moveToken = (tokenId: string, clientX: number, clientY: number) => {
    const cell = cellFromEvent(clientX, clientY);
    if (!cell) return;
    const current = draftRef.current;
    if (
      current.tokens.some(
        (token) =>
          token.id !== tokenId && token.x === cell.x && token.y === cell.y
      )
    ) {
      return;
    }
    updateDraft({
      ...current,
      tokens: current.tokens.map((token) =>
        token.id === tokenId ? { ...token, x: cell.x, y: cell.y } : token
      ),
    });
  };

  const addCharacter = (characterId: string) => {
    const entry = roster[characterId];
    if (!entry) return;
    const position = freeCell(draftRef.current);
    const token: RoomMapToken = {
      id: crypto.randomUUID(),
      kind: 'character',
      ref: characterId,
      name: entry.name,
      color: '#4f46e5',
      ...position,
    };
    void commit({
      ...draftRef.current,
      tokens: [...draftRef.current.tokens, token],
    });
  };

  const addMonster = () => {
    const name = window.prompt('Nome do monstro no mapa:', 'Monstro');
    if (!name?.trim()) return;
    const position = freeCell(draftRef.current);
    void commit({
      ...draftRef.current,
      tokens: [
        ...draftRef.current.tokens,
        {
          id: crypto.randomUUID(),
          kind: 'monster',
          name: name.trim().slice(0, 60),
          color: '#dc2626',
          ...position,
        },
      ],
    });
  };

  const resize = (cols: number, rows: number) => {
    const current = draftRef.current;
    void commit({
      ...current,
      cols,
      rows,
      elements: current.elements.filter(
        (element) => element.x < cols && element.y < rows
      ),
      tokens: current.tokens.filter(
        (token) => token.x < cols && token.y < rows
      ),
    });
  };

  const availableCharacters = useMemo(
    () =>
      Object.entries(roster).filter(
        ([characterId]) =>
          !draft.tokens.some((token) => token.ref === characterId)
      ),
    [draft.tokens, roster]
  );

  const sizeValue = `${draft.cols}x${draft.rows}`;
  const selected = draft.tokens.find((token) => token.id === selectedToken);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Grid3X3 className="h-4 w-4 text-emerald-400" />
            Mapa da mesa
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            {isGm
              ? 'Pinte paredes, portas e objetos e arraste os tokens.'
              : 'Mapa compartilhado pelo mestre. Arraste para navegar e use o zoom.'}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold ${
            saving
              ? 'bg-amber-500/15 text-amber-300'
              : 'bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {saving ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          )}
          {saving ? 'salvando' : 'salvo'}
        </span>
      </div>

      {isGm && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {TOOLS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-pressed={tool === item.id}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-[11px] font-semibold ${
                  tool === item.id
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label.split(' ')[0]}</span>
              </button>
            );
          })}

          {tool === 'object' && (
            <select
              value={objectIcon}
              onChange={(event) => setObjectIcon(event.target.value as ObjectIcon)}
              aria-label="Ícone do objeto"
              className="h-8 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[11px] text-slate-200"
            >
              {Object.keys(OBJECT_ICONS).map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          )}

          <span className="mx-1 hidden h-5 w-px bg-slate-700 sm:block" />

          <select
            value=""
            onChange={(event) => {
              const value = event.target.value;
              if (value === 'monster') addMonster();
              else if (value) addCharacter(value);
              event.currentTarget.value = '';
            }}
            aria-label="Adicionar token"
            className="h-8 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[11px] text-slate-200"
          >
            <option value="">+ token</option>
            {availableCharacters.map(([characterId, entry]) => (
              <option key={characterId} value={characterId}>
                {entry.name}
              </option>
            ))}
            <option value="monster">Monstro…</option>
          </select>

          {selected && (
            <button
              type="button"
              onClick={() => {
                void commit({
                  ...draftRef.current,
                  tokens: draftRef.current.tokens.filter(
                    (token) => token.id !== selected.id
                  ),
                });
                setSelectedToken(null);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-700/60 bg-rose-950/40 px-2 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remover token
            </button>
          )}

          <span className="mx-1 hidden h-5 w-px bg-slate-700 sm:block" />

          <select
            value={sizeValue}
            onChange={(event) => {
              const [cols, rows] = event.target.value
                .split('x')
                .map((value) => Number(value));
              resize(cols, rows);
            }}
            aria-label="Tamanho do grid"
            className="h-8 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[11px] text-slate-200"
          >
            {SIZES.map((size) => (
              <option key={size.label} value={`${size.cols}x${size.rows}`}>
                {size.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (!window.confirm('Limpar todos os elementos do mapa?')) return;
              void commit({ ...draftRef.current, elements: [], tokens: [] });
            }}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/60 px-2 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" /> Limpar
          </button>
        </div>
      )}

      <div
        ref={viewportRef}
        className="relative mt-3 h-[420px] cursor-grab overflow-hidden rounded-xl border border-slate-700 bg-slate-950/60 active:cursor-grabbing"
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          <div
            ref={gridRef}
            onPointerDown={handleGridPointerDown}
            onPointerMove={handleGridPointerMove}
            onPointerUp={handleGridPointerUp}
            onPointerCancel={handleGridPointerUp}
            className="relative touch-none select-none"
            style={{
              width: draft.cols * draft.cell,
              height: draft.rows * draft.cell,
              backgroundColor: '#f8f5ec',
              backgroundImage:
                'linear-gradient(to right, rgba(30,41,59,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.16) 1px, transparent 1px)',
              backgroundSize: `${draft.cell}px ${draft.cell}px`,
            }}
          >
            {draft.elements.map((element) => {
              if (element.type === 'wall') {
                return (
                  <div
                    key={element.id}
                    className="absolute rounded-[2px] bg-slate-700/90 shadow-inner"
                    style={{
                      left: element.x * draft.cell,
                      top: element.y * draft.cell,
                      width: (element.w ?? 1) * draft.cell,
                      height: (element.h ?? 1) * draft.cell,
                    }}
                  />
                );
              }
              if (element.type === 'floor') {
                return (
                  <div
                    key={element.id}
                    className="absolute rounded-[2px]"
                    style={{
                      left: element.x * draft.cell,
                      top: element.y * draft.cell,
                      width: (element.w ?? 1) * draft.cell,
                      height: (element.h ?? 1) * draft.cell,
                      backgroundColor: element.color ?? '#dbeafe',
                      opacity: 0.8,
                    }}
                  />
                );
              }
              if (element.type === 'door') {
                return (
                  <div
                    key={element.id}
                    className="absolute"
                    style={{
                      left: element.x * draft.cell,
                      top: element.y * draft.cell,
                      width: draft.cell,
                      height: draft.cell,
                    }}
                  >
                    <div
                      className="absolute rounded-full bg-amber-700"
                      style={
                        element.dir === 'v'
                          ? {
                              left: '50%',
                              top: 4,
                              bottom: 4,
                              width: 4,
                              transform: 'translateX(-50%)',
                            }
                          : {
                              top: '50%',
                              left: 4,
                              right: 4,
                              height: 4,
                              transform: 'translateY(-50%)',
                            }
                      }
                    />
                  </div>
                );
              }
              if (element.type === 'object') {
                const Icon =
                  OBJECT_ICONS[(element.icon as ObjectIcon) ?? 'crate'] ??
                  Package;
                return (
                  <div
                    key={element.id}
                    className="absolute flex items-center justify-center text-slate-700"
                    style={{
                      left: element.x * draft.cell,
                      top: element.y * draft.cell,
                      width: draft.cell,
                      height: draft.cell,
                    }}
                    title={element.label}
                  >
                    <Icon
                      style={{
                        width: draft.cell * 0.6,
                        height: draft.cell * 0.6,
                      }}
                    />
                  </div>
                );
              }
              return (
                <div
                  key={element.id}
                  className="absolute flex items-center justify-center px-1 text-center text-[10px] font-semibold leading-tight text-slate-700"
                  style={{
                    left: element.x * draft.cell,
                    top: element.y * draft.cell,
                    width: draft.cell,
                    height: draft.cell,
                  }}
                >
                  {element.text}
                </div>
              );
            })}

            {draft.tokens.map((token) => {
              const size = draft.cell * 0.76;
              const offset = (draft.cell - size) / 2;
              return (
                <div
                  key={token.id}
                  role="button"
                  tabIndex={isGm ? 0 : -1}
                  title={token.name}
                  onPointerDown={(event) => {
                    if (!isGm) return;
                    event.stopPropagation();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    dragTokenRef.current = token.id;
                    setSelectedToken(token.id);
                  }}
                  onPointerMove={(event) => {
                    if (!isGm || dragTokenRef.current !== token.id) return;
                    moveToken(token.id, event.clientX, event.clientY);
                  }}
                  onPointerUp={(event) => {
                    if (!isGm || dragTokenRef.current !== token.id) return;
                    event.stopPropagation();
                    dragTokenRef.current = null;
                    void commit(draftRef.current);
                  }}
                  className={`absolute flex items-center justify-center rounded-full border-2 text-[11px] font-extrabold text-white shadow-lg ${
                    selectedToken === token.id
                      ? 'border-amber-300 ring-2 ring-amber-300/50'
                      : 'border-white/70'
                  }`}
                  style={{
                    left: token.x * draft.cell + offset,
                    top: token.y * draft.cell + offset,
                    width: size,
                    height: size,
                    backgroundColor: token.color ?? '#4f46e5',
                    cursor: isGm ? 'grab' : 'default',
                  }}
                >
                  {initials(token.name)}
                </div>
              );
            })}
          </div>
        </div>

        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/90 p-1">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.5, value - 0.15))}
            aria-label="Diminuir zoom"
            className="rounded p-1 text-slate-300 hover:bg-slate-800"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-9 text-center text-[10px] font-mono text-slate-400">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2.5, value + 0.15))}
            aria-label="Aumentar zoom"
            className="rounded p-1 text-slate-300 hover:bg-slate-800"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            aria-label="Centralizar mapa"
            className="rounded p-1 text-slate-300 hover:bg-slate-800"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

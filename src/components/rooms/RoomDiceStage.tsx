import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Dices, X } from 'lucide-react';

export interface DiceStageRoll {
  id: string;
  actor: string;
  mode: string;
  dice: number[];
  kept: number[];
  dropped?: number;
  total: number;
  tag?: string | null;
  tagKind?: string | null;
}

interface RoomDiceStageProps {
  roll: DiceStageRoll;
  onClose: () => void;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [[0.3, 0.3], [0.7, 0.7]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]],
  5: [[0.3, 0.3], [0.7, 0.3], [0.5, 0.5], [0.3, 0.7], [0.7, 0.7]],
  6: [[0.3, 0.25], [0.7, 0.25], [0.3, 0.5], [0.7, 0.5], [0.3, 0.75], [0.7, 0.75]],
};

function faceTexture(value: number, ink: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.CanvasTexture(canvas);

  context.fillStyle = '#f8fafc';
  context.fillRect(0, 0, size, size);
  context.fillStyle = ink;

  const radius = size * 0.075;
  for (const [x, y] of PIP_POSITIONS[value] ?? []) {
    context.beginPath();
    context.arc(x * size, y * size, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function hueFor(text: string): string {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 360;
  }
  return `hsl(${hash} 70% 42%)`;
}

function orientationFor(value: number): [number, number, number] {
  switch (value) {
    case 1:
      return [0, -Math.PI / 2, 0];
    case 2:
      return [Math.PI / 2, 0, 0];
    case 3:
      return [0, 0, 0];
    case 4:
      return [0, Math.PI, 0];
    case 5:
      return [-Math.PI / 2, 0, 0];
    case 6:
      return [0, Math.PI / 2, 0];
    default:
      return [0, 0, 0];
  }
}

interface DieProps {
  value: number;
  index: number;
  count: number;
  ink: string;
  dropped: boolean;
  delay: number;
}

function Die({ value, index, count, ink, dropped, delay }: DieProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const startedAt = useRef<number | null>(null);

  const textures = useMemo(() => {
    const faces = [1, 6, 2, 5, 3, 4];
    return faces.map((face) => faceTexture(face, ink));
  }, [ink]);

  useEffect(
    () => () => {
      for (const texture of textures) texture.dispose();
    },
    [textures]
  );

  const start = useMemo(
    () =>
      new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      ),
    []
  );

  const target = useMemo(() => {
    const [x, y, z] = orientationFor(value);
    return new THREE.Euler(x + 0.16, y + Math.PI * 4, z - 0.1);
  }, [value]);

  const spacing = count <= 1 ? 0 : count === 2 ? 1.8 : 1.65;
  const offset = (index - (count - 1) / 2) * spacing;

  useFrame((state) => {
    if (!mesh.current) return;
    if (startedAt.current === null) {
      startedAt.current = state.clock.elapsedTime + delay;
    }
    const started = startedAt.current;

    const progress = Math.min(
      1,
      Math.max(0, (state.clock.elapsedTime - started) / 1.25)
    );
    const eased = 1 - Math.pow(1 - progress, 3);

    mesh.current.rotation.x = start.x + (target.x - start.x) * eased;
    mesh.current.rotation.y = start.y + (target.y - start.y) * eased;
    mesh.current.rotation.z = start.z + (target.z - start.z) * eased;

    const bounce = progress < 0.9 ? Math.sin(progress * Math.PI) * 0.14 : 0;
    mesh.current.scale.setScalar((dropped ? 0.82 : 1) * (1 + bounce));
  });

  return (
    <mesh
      ref={mesh}
      position={[offset, dropped ? -0.35 : 0, dropped ? -0.3 : 0]}
    >
      <boxGeometry args={[1.35, 1.35, 1.35]} />
      {textures.map((texture, face) => (
        <meshStandardMaterial
          key={face}
          attach={`material-${face}`}
          map={texture}
          roughness={0.42}
          metalness={0.05}
          transparent
          opacity={dropped ? 0.28 : 1}
        />
      ))}
    </mesh>
  );
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = () => setReduced(media.matches);
    media.addEventListener?.('change', listener);
    return () => media.removeEventListener?.('change', listener);
  }, []);

  return reduced;
}

function DiceChips({ roll }: { roll: DiceStageRoll }) {
  const droppedIndex =
    roll.dropped !== undefined ? roll.dice.indexOf(roll.dropped) : -1;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {roll.dice.map((die, index) => (
        <span
          key={`${roll.id}-${index}`}
          className={`flex h-8 w-8 items-center justify-center rounded-md border text-sm font-extrabold ${
            index === droppedIndex
              ? 'border-slate-700 bg-slate-900 text-slate-600 line-through'
              : 'border-slate-600 bg-slate-950 text-slate-100'
          }`}
        >
          {die}
        </span>
      ))}
    </div>
  );
}

export default function RoomDiceStage({ roll, onClose }: RoomDiceStageProps) {
  const reducedMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(onClose, reducedMotion ? 3200 : 5200);
    return () => {
      document.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [onClose, reducedMotion]);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Rolagem de ${roll.actor}`}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-indigo-700/60 bg-slate-900 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-4 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Dices className="h-4 w-4" aria-hidden="true" />
              Rolagem na mesa
            </p>
            <p className="mt-0.5 truncate text-sm font-bold text-slate-100">
              {roll.actor} · {roll.mode}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar animação de dados"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {reducedMotion ? (
          <div className="flex h-44 items-center justify-center bg-slate-950/40 px-4">
            <DiceChips roll={roll} />
          </div>
        ) : (
          <div className="h-56 bg-gradient-to-b from-slate-950 to-indigo-950/50 sm:h-64">
            <Suspense fallback={null}>
              <Canvas
                camera={{ position: [0, 1.3, 7.8], fov: 42 }}
                dpr={[1, 2]}
                gl={{ antialias: true, alpha: true }}
              >
                <ambientLight intensity={0.95} />
                <directionalLight position={[4, 6, 8]} intensity={1.5} />
                <directionalLight position={[-5, -3, 4]} intensity={0.5} />
                {roll.dice.map((value, index) => (
                  <Die
                    key={`${roll.id}-${index}`}
                    value={value}
                    index={index}
                    count={roll.dice.length}
                    ink={hueFor(roll.actor)}
                    dropped={
                      roll.dropped !== undefined &&
                      index === roll.dice.indexOf(roll.dropped)
                    }
                    delay={index * 0.08}
                  />
                ))}
              </Canvas>
            </Suspense>
          </div>
        )}

        <div className="space-y-2 px-4 py-3">
          <DiceChips roll={roll} />
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="font-bold text-slate-100">
              Total: {roll.total}
            </span>
            {roll.tag && (
              <span className="rounded border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-200">
                {roll.tag}
              </span>
            )}
          </div>
          <p className="text-center text-[11px] text-slate-500">
            A animação reproduz o resultado já calculado pelo servidor.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}

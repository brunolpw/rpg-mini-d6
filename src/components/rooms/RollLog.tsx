import {
  Dices,
  MessageSquare,
  RotateCcw,
  ShoppingBag,
  Swords,
} from 'lucide-react';
import type { RosterEntry, RoomEvent } from '../../api/rooms';

interface RollLogProps {
  events: RoomEvent[];
  roster: Record<string, RosterEntry>;
  onReplay?: (event: RoomEvent) => void;
}

const TAG_STYLES: Record<string, string> = {
  chaotic_crit: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  crit: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  chaotic_fail: 'border-rose-500/50 bg-rose-600/20 text-rose-200',
  fail: 'border-red-500/50 bg-red-500/15 text-red-200',
  feat: 'border-sky-500/50 bg-sky-500/15 text-sky-200',
};

function timeOf(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function systemText(
  payload: Record<string, unknown>,
  roster: Record<string, RosterEntry>
): string {
  const type = String(payload.type ?? '');
  const name = typeof payload.name === 'string' ? payload.name : '';

  if (type === 'character') {
    return payload.action === 'join'
      ? `${name} entrou na mesa`
      : `${name} saiu da mesa`;
  }

  if (type === 'initiative') {
    if (payload.action === 'start') return 'Iniciativa rolada — combate começou';
    if (payload.action === 'end') return 'Combate encerrado';
    const characterId = String(payload.characterId ?? '');
    const entry = roster[characterId];
    const target = entry?.name ?? 'próximo personagem';
    return payload.action === 'next'
      ? `Turno de ${target}`
      : `Turno voltou para ${target}`;
  }

  if (type === 'damage') {
    const parts: string[] = [];
    if (Number(payload.pvDelta)) {
      parts.push(`${Number(payload.pvDelta) > 0 ? '+' : ''}${payload.pvDelta} PV`);
    }
    if (Number(payload.ppDelta)) {
      parts.push(`${Number(payload.ppDelta) > 0 ? '+' : ''}${payload.ppDelta} PP`);
    }
    if (payload.addCondition) parts.push(`condição: ${payload.addCondition}`);
    if (payload.removeCondition) {
      parts.push(`sem ${payload.removeCondition}`);
    }
    return `${name}: ${parts.join(', ') || 'ficha atualizada'}`;
  }

  return 'Acontecimento na mesa';
}

export function RollLog({ events, roster, onReplay }: RollLogProps) {
  const visible = [...events].reverse().slice(0, 60);

  if (visible.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
        Nada por aqui ainda. Role os dados ou mande uma mensagem.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {visible.map((event) => {
        const payload = event.payload ?? {};

        if (event.kind === 'roll') {
          const dice = Array.isArray(payload.dice)
            ? (payload.dice as number[])
            : [];
          const dropped =
            typeof payload.dropped === 'number' ? payload.dropped : null;
          const tag = typeof payload.tag === 'string' ? payload.tag : null;
          const tagKind =
            typeof payload.tagKind === 'string' ? payload.tagKind : '';
          const actor =
            typeof payload.actor === 'string' ? payload.actor : 'Alguém';

          return (
            <li
              key={event.seq}
              className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="flex min-w-0 items-center gap-1.5">
                  <Dices className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span className="truncate font-semibold text-slate-200">
                    {actor}
                  </span>
                  <span className="shrink-0">
                    · {String(payload.mode ?? '3d6')}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 font-mono">
                  {onReplay && (
                    <button
                      type="button"
                      onClick={() => onReplay(event)}
                      aria-label="Rever rolagem em 3D"
                      className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-indigo-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {timeOf(event.createdAt)}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {dice.map((die, index) => (
                  <span
                    key={`${event.seq}-${index}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs font-bold ${
                      dropped !== null && die === dropped
                        ? 'border-slate-800 bg-slate-950 text-slate-600 line-through'
                        : 'border-slate-700 bg-slate-950 text-slate-100'
                    }`}
                  >
                    {die}
                  </span>
                ))}
                <span className="ml-1 text-sm font-bold text-slate-100">
                  {Number(payload.total) >= 0 ? '+' : ''}
                  {String(payload.total)}
                </span>
                {tag && (
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      TAG_STYLES[tagKind] ?? 'border-slate-700 text-slate-300'
                    }`}
                  >
                    {tag}
                  </span>
                )}
              </div>
            </li>
          );
        }

        if (event.kind === 'npc-shop') {
          const action = typeof payload.action === 'string' ? payload.action : '';
          if (
            (action === 'buy' || action === 'sell') &&
            typeof payload.itemName === 'string'
          ) {
            const characterName =
              typeof payload.characterName === 'string'
                ? payload.characterName
                : 'Alguém';
            const shopName =
              typeof payload.shopName === 'string' ? payload.shopName : 'loja';
            const qty = Math.max(1, Number(payload.qty) || 1);
            const total = Math.max(0, Number(payload.total) || 0);
            return (
              <li
                key={event.seq}
                className="flex items-center gap-2 px-1 text-[11px] text-amber-200/80"
              >
                <ShoppingBag className="h-3 w-3 shrink-0 text-amber-400" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-semibold text-amber-200">
                    {characterName}
                  </span>{' '}
                  {action === 'buy' ? 'comprou' : 'vendeu'}{' '}
                  <span className="font-semibold text-amber-200">
                    {payload.itemName}
                  </span>{' '}
                  ×{qty} por {total} PO em {shopName}
                </span>
                <span className="shrink-0 font-mono">
                  {timeOf(event.createdAt)}
                </span>
              </li>
            );
          }

          return (
            <li
              key={event.seq}
              className="flex items-center gap-2 px-1 text-[11px] text-slate-500"
            >
              <ShoppingBag className="h-3 w-3 shrink-0 text-slate-500" />
              <span className="min-w-0 flex-1 truncate">
                Lojas da mesa atualizadas
              </span>
              <span className="shrink-0 font-mono">
                {timeOf(event.createdAt)}
              </span>
            </li>
          );
        }

        if (event.kind === 'shop') {
          const name = String(payload.name ?? 'Criação');
          const author =
            typeof payload.authorSignature === 'string'
              ? payload.authorSignature
              : '';
          const characterName =
            typeof payload.characterName === 'string'
              ? payload.characterName
              : null;

          return (
            <li
              key={event.seq}
              className="flex items-center gap-2 px-1 text-[11px] text-amber-200/80"
            >
              <ShoppingBag className="h-3 w-3 shrink-0 text-amber-400" />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-semibold text-amber-200">{name}</span>{' '}
                {author && <span className="font-mono">{author}</span>}{' '}
                {characterName
                  ? `foi para a mochila de ${characterName}`
                  : 'foi adicionado à campanha'}
              </span>
              <span className="shrink-0 font-mono">
                {timeOf(event.createdAt)}
              </span>
            </li>
          );
        }

        if (event.kind === 'chat') {
          return (
            <li
              key={event.seq}
              className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="flex min-w-0 items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate font-semibold text-sky-200">
                    {String(payload.name ?? 'Jogador')}
                  </span>
                </span>
                <span className="shrink-0 font-mono">
                  {timeOf(event.createdAt)}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-200">
                {String(payload.text ?? '')}
              </p>
            </li>
          );
        }

        return (
          <li
            key={event.seq}
            className="flex items-center gap-2 px-1 text-[11px] text-slate-500"
          >
            <Swords className="h-3 w-3 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              {systemText(payload, roster)}
            </span>
            <span className="shrink-0 font-mono">{timeOf(event.createdAt)}</span>
          </li>
        );
      })}
    </ul>
  );
}

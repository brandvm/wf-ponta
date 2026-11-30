// PROTOTYPE-ONLY: /design/variables — every variable as Webflow will hold
// it, in kit's Variables panel (collections, a column per mode, aliases,
// find, rename, new, delete). An edit saves design/variables.json through
// the dev server, which regenerates src/css/variables.css: every open
// prototype page picks the change up at once.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Text, VariablesPanel, type Collection, type Variable } from '@weftly/components';
import { fromKit, resolve, toKit, type WfCollection } from './convert';

const TYPE = { Color: 'color', Size: 'size', Number: 'number', Percentage: 'percentage', FontFamily: 'font' } as const;

export function App() {
  const [all, setAll] = useState<WfCollection[] | null>(null);
  const [status, setStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [error, setError] = useState('');
  const timer = useRef<number>(0);

  useEffect(() => {
    fetch('/__variables').then((r) => r.json()).then(setAll).catch((e) => { setStatus('error'); setError(String(e)); });
  }, []);

  const save = useCallback((next: WfCollection[]) => {
    window.clearTimeout(timer.current);
    setStatus('saving');
    timer.current = window.setTimeout(async () => {
      const res = await fetch('/__variables', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
      if (res.ok) { setStatus('saved'); setError(''); } else { setStatus('error'); setError(await res.text()); }
    }, 300);
  }, []);

  if (!all) return <div className="vr-shell"><p className="vr-note">{error || 'Loading variables…'}</p></div>;

  const collections: Collection[] = toKit(all);
  // Variables in the other collections, for aliases across collections (Webflow's way).
  const external = (c: Collection, mode: string): Variable[] =>
    all.filter((o) => o.collection !== c.id).flatMap((o) =>
      o.variables.map((v) => ({ name: `${o.collection}/${v.name}`, type: TYPE[v.type], value: resolve(all, o, v, mode), group: o.collection })),
    );
  const count = all.reduce((n, c) => n + c.variables.length, 0);

  return (
    <div className="vr-shell">
      <header className="vr-head">
        <div>
          <Text className="vr-title">Variables</Text>
          <p className="vr-note">{count} variables in {all.length} collections — as they will be in Webflow. Edits save to design/variables.json and restyle the prototype at once.</p>
        </div>
        <span className="vr-status" data-status={status}>{status === 'saving' ? 'Saving…' : status === 'error' ? `Not saved: ${error}` : 'Saved'}</span>
        <Button variant="ghost" icon="arrow-left" onClick={() => { location.href = '/design/style-guide'; }}>Style guide</Button>
      </header>
      <main className="vr-main">
        <VariablesPanel
          collections={collections}
          external={external}
          defaultCollection="Colors"
          onChange={(edited) => {
            const next = fromKit(all, edited);
            setAll(next);
            save(next);
          }}
        />
      </main>
    </div>
  );
}

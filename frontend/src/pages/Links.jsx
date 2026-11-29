import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Link2, Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { Button, Card, Empty, ErrorBox, Spinner, inputClass } from "../components/ui";

const publicUrl = (code) => `${window.location.origin}/t/${code}`;

export default function Links() {
  const [links, setLinks] = useState(null);
  const [name, setName] = useState("");
  const [dest, setDest] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(null);

  const load = () => api.get("/links").then((r) => setLinks(r.data.links)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const { data } = await api.post("/links", { name, destinationUrl: dest });
      setLinks((l) => [data.link, ...l]); setName(""); setDest("");
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }

  async function toggle(l) {
    try { const { data } = await api.patch(`/links/${l.id}`, { active: !l.active }); setLinks((ls) => ls.map((x) => x.id === l.id ? { ...x, ...data.link, visits: x.visits, uniqueVisitors: x.uniqueVisitors } : x)); }
    catch (err) { setError(errorMessage(err)); }
  }

  async function remove(l) {
    if (!window.confirm(`Delete "${l.name}" and all of its ${l.visits} recorded visits? This cannot be undone.`)) return;
    try { await api.delete(`/links/${l.id}`); setLinks((ls) => ls.filter((x) => x.id !== l.id)); }
    catch (err) { setError(errorMessage(err)); }
  }

  async function copy(l) {
    try { await navigator.clipboard.writeText(publicUrl(l.code)); setCopied(l.id); setTimeout(() => setCopied(null), 1500); }
    catch { window.prompt("Copy this link:", publicUrl(l.code)); }
  }

  return <>
    <div><h1 className="text-2xl font-bold tracking-tight">Tracking links</h1>
      <p className="mt-1 text-sm text-slate-500">Visitors see a consent notice first. Nothing is recorded unless they agree.</p></div>

    <Card>
      <form onSubmit={create} className="grid gap-3 p-5 md:grid-cols-[1fr_1.4fr_auto]">
        <input className={inputClass} required maxLength={80} placeholder="Link name (e.g. Portfolio)" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass} type="url" placeholder="Destination URL (optional, https://…)" value={dest} onChange={(e) => setDest(e.target.value)} />
        <Button type="submit" disabled={busy}><Plus size={18} /> Create link</Button>
      </form>
    </Card>

    <ErrorBox message={error} />

    <Card>
      {!links ? <Spinner /> : links.length === 0
        ? <Empty icon={Link2} title="No links created" text="Create your first tracking link above." />
        : <ul className="divide-y divide-slate-100">{links.map((l) =>
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2 truncate font-medium text-slate-800">{l.name}
                <span className={`rounded-full px-2 py-0.5 text-xs ${l.active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>{l.active ? "Active" : "Paused"}</span></p>
              <p className="truncate text-xs text-slate-400">{publicUrl(l.code)}{l.destinationUrl && <> → {l.destinationUrl}</>}</p>
              <p className="mt-1 text-xs text-slate-500">{l.visits} consented visits · {l.uniqueVisitors} unique</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => copy(l)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">{copied === l.id ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy</>}</button>
              <a href={publicUrl(l.code)} target="_blank" rel="noreferrer" aria-label="Open consent page" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ExternalLink size={16} /></a>
              <button onClick={() => toggle(l)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">{l.active ? "Pause" : "Resume"}</button>
              <button onClick={() => remove(l)} aria-label="Delete link" className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          </li>)}</ul>}
    </Card>
  </>;
}

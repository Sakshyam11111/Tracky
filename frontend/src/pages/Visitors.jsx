import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { Card, Empty, ErrorBox, Spinner, inputClass } from "../components/ui";

function describeAgent(ua = "") {
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Unknown browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "unknown OS";
  return `${browser} · ${os}`;
}

export default function Visitors() {
  const [links, setLinks] = useState([]);
  const [linkId, setLinkId] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api.get("/links").then((r) => setLinks(r.data.links)).catch(() => {}); }, []);
  useEffect(() => {
    setData(null);
    api.get("/analytics/visits", { params: { page, link: linkId || undefined } })
      .then((r) => setData(r.data)).catch((e) => setError(errorMessage(e)));
  }, [page, linkId]);

  return <>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-bold tracking-tight">Visitors</h1>
        <p className="mt-1 text-sm text-slate-500">Visits recorded after consent. IP addresses are stored only as anonymous hashes.</p></div>
      <select className={`${inputClass} max-w-56`} value={linkId} onChange={(e) => { setLinkId(e.target.value); setPage(1); }} aria-label="Filter by link">
        <option value="">All links</option>
        {links.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>
    </div>
    <ErrorBox message={error} />
    <Card>
      {!data ? <Spinner /> : data.visits.length === 0
        ? <Empty icon={Users} title="No visits yet" text="Visits appear here once someone opens a link and agrees to the notice." />
        : <>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
              <tr><th className="px-5 py-3 font-semibold">Visitor</th><th className="px-5 py-3 font-semibold">Link</th><th className="px-5 py-3 font-semibold">Device</th><th className="px-5 py-3 font-semibold">Country</th><th className="px-5 py-3 font-semibold">Consented</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">{data.visits.map((v) =>
              <tr key={v.id}>
                <td className="px-5 py-3 font-mono text-xs text-slate-500">{v.visitorId}</td>
                <td className="px-5 py-3 text-slate-800">{v.link?.name ?? "Deleted link"}</td>
                <td className="px-5 py-3 text-slate-500">{describeAgent(v.userAgent)}</td>
                <td className="px-5 py-3 text-slate-500">{v.country ?? "—"}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-500">{new Date(v.consentedAt).toLocaleString()}</td>
              </tr>)}</tbody>
          </table></div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            <span>{data.total} total · page {data.page} of {data.pages}</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={18} /></button>
              <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={18} /></button>
            </div>
          </div></>}
    </Card>
  </>;
}

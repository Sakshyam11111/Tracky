import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Globe, Link2, MousePointerClick, Plus, Users } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { Card, Empty, ErrorBox, Spinner, StatCard } from "../components/ui";

function DailyChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.visits));
  return <div className="p-5">
    <div className="flex h-40 items-end gap-2" role="img" aria-label="Consented visits per day, last 14 days">
      {data.map((d) => <div key={d.date} className="group flex h-full flex-1 flex-col justify-end" title={`${d.date}: ${d.visits}`}>
        <div className="rounded-t-md bg-blue-500 transition-colors group-hover:bg-blue-600" style={{ height: `${(d.visits / max) * 100}%`, minHeight: d.visits ? 4 : 2, opacity: d.visits ? 1 : 0.2 }} />
      </div>)}
    </div>
    <div className="mt-2 flex justify-between text-xs text-slate-400"><span>{data[0].date.slice(5)}</span><span>{data.at(-1).date.slice(5)}</span></div>
  </div>;
}

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [links, setLinks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/analytics/overview"), api.get("/links")])
      .then(([o, l]) => { setStats(o.data); setLinks(l.data.links.slice(0, 5)); })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <Spinner />;

  return <>
    <section className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-bold tracking-tight">Dashboard</h1><p className="mt-1 text-sm text-slate-500">A clear view of your consent-based visitor analytics.</p></div>
      <Link to="/links" className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"><Plus size={18} /> Create new link</Link>
    </section>

    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total links" value={stats.totalLinks} detail={`${stats.activeLinks} active`} icon={Link2} />
      <StatCard title="Consented visits" value={stats.totalVisits} detail="Only recorded after visitor consent" icon={MousePointerClick} />
      <StatCard title="Unique visitors" value={stats.uniqueVisitors} detail="Counted from anonymised hashes" icon={Users} />
      <StatCard title="Countries" value={stats.countries} detail="From CDN country header, if available" icon={Globe} />
    </section>

    <Card>
      <div className="border-b border-slate-100 p-5"><h2 className="font-semibold">Visits, last 14 days</h2></div>
      <DailyChart data={stats.daily} />
    </Card>

    <Card>
      <div className="border-b border-slate-100 p-5"><h2 className="font-semibold">Recent tracking links</h2></div>
      {links.length === 0
        ? <Empty icon={Link2} title="No links created" text="Create a tracking link to start collecting consented visits." />
        : <ul className="divide-y divide-slate-100">{links.map((l) =>
          <li key={l.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0"><p className="truncate font-medium text-slate-800">{l.name}</p><p className="text-xs text-slate-400">/t/{l.code}</p></div>
            <p className="shrink-0 text-sm text-slate-500">{l.visits} visits</p>
          </li>)}</ul>}
    </Card>
  </>;
}

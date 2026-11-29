import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Activity, ShieldCheck } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { Button, ErrorBox, Spinner } from "../components/ui";

export default function Consent() {
  const { code } = useParams();
  const [info, setInfo] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | unavailable | declined | done
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/public/links/${encodeURIComponent(code)}`)
      .then((r) => { setInfo(r.data); setState("ready"); })
      .catch(() => setState("unavailable"));
  }, [code]);

  async function accept() {
    setBusy(true); setError("");
    try {
      const { data } = await api.post(`/public/links/${encodeURIComponent(code)}/consent`, { consent: true });
      if (data.destinationUrl) window.location.assign(data.destinationUrl); else setState("done");
    } catch (e) { setError(errorMessage(e)); setBusy(false); }
  }

  const retention = info?.retentionDays > 0 ? `deleted automatically after ${info.retentionDays} days` : "kept until the link owner deletes it";

  return <div className="flex min-h-screen items-center justify-center p-6">
    <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3"><div className="rounded-xl bg-blue-600 p-2 text-white"><Activity size={22} /></div><span className="text-xl font-bold tracking-tight">Trackly</span></div>
      {state === "loading" && <Spinner />}
      {state === "unavailable" && <p className="text-slate-600">This link is not available.</p>}
      {state === "declined" && <><h1 className="text-lg font-semibold">No problem</h1><p className="text-sm text-slate-600">Nothing was recorded. You can close this tab.</p></>}
      {state === "done" && <><h1 className="text-lg font-semibold">Thank you</h1><p className="text-sm text-slate-600">Your visit was recorded.</p></>}
      {state === "ready" && <>
        <div><h1 className="text-lg font-semibold">{info.name}</h1>
          <p className="mt-2 text-sm text-slate-600">The owner of this link would like to record your visit{info.destinationHost && <>, then send you to <b>{info.destinationHost}</b></>}.</p></div>
        <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="flex items-center gap-2 font-medium text-slate-800"><ShieldCheck size={17} /> If you agree, we record:</p>
          <ul className="list-disc space-y-1 pl-9"><li>an anonymous hash of your IP address (the address itself is not stored)</li><li>your browser and device type</li><li>your approximate country, if available</li><li>the time you agreed</li></ul>
          <p className="pt-1 text-xs text-slate-500">Records are {retention}. If you decline, nothing is recorded.</p>
        </div>
        <ErrorBox message={error} />
        <div className="flex gap-3">
          <Button onClick={accept} disabled={busy} className="flex-1">{busy ? "Please wait…" : "I agree"}</Button>
          <button onClick={() => setState("declined")} disabled={busy} className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Decline</button>
        </div>
      </>}
    </div>
  </div>;
}

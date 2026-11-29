export function StatCard({ title, value, detail, icon: Icon }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-5 flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <span className="rounded-xl bg-blue-50 p-2 text-blue-600"><Icon size={19} /></span>
    </div>
    <p className="text-3xl font-bold tracking-tight text-slate-900">{value}</p>
    <p className="mt-2 text-xs text-slate-400">{detail}</p>
  </div>;
}

export const Card = ({ children, className = "" }) =>
  <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</section>;

export const Empty = ({ icon: Icon, title, text }) =>
  <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
    <div className="mb-3 rounded-2xl bg-slate-100 p-3 text-slate-500"><Icon size={23} /></div>
    <p className="font-medium text-slate-700">{title}</p>
    <p className="mt-1 max-w-sm text-sm text-slate-400">{text}</p>
  </div>;

export const Spinner = () => <div className="flex justify-center py-14"><div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" /></div>;

export const ErrorBox = ({ message }) => message
  ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p> : null;

export const Button = ({ className = "", ...p }) =>
  <button {...p} className={`flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 ${className}`} />;

export const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

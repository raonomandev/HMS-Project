import { ArrowUpRight } from "lucide-react";

type Props = { label: string; value: string; note: string; icon: React.ReactNode; tone?: string };

export default function StatCard({label,value,note,icon,tone="blue"}: Props) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}>{icon}</div>
    <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small><b>+{note}</b> vs last month</small></div>
    <ArrowUpRight className="stat-arrow" size={18}/>
  </div>;
}
type Tone = "positive" | "negative" | "neutral";

const toneClass: Record<Tone, string> = {
  positive: "text-emerald-600",
  negative: "text-red-600",
  neutral: "text-slate-900",
};

interface StatCardProps {
  label: string;
  value: string;
  tone?: Tone;
}

export default function StatCard({
  label,
  value,
  tone = "neutral",
}: StatCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-bold ${toneClass[tone]}`}>{value}</p>
    </div>
  );
}

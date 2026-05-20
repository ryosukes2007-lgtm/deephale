type AiAdviceCardProps = {
  message: string;
};

export function AiAdviceCard({ message }: AiAdviceCardProps) {
  return (
    <div className="rounded-2xl border border-cyan/25 bg-gradient-to-br from-cyan/10 to-navy-light/40 px-4 py-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="rounded-md bg-cyan/20 px-2 py-0.5 text-[10px] font-medium tracking-wide text-cyan">
          AI
        </span>
        <p className="text-xs text-cyan/55">ひとことアドバイス</p>
      </div>
      <p className="text-sm leading-relaxed text-cyan/90">{message}</p>
      <p className="mt-2 text-[10px] text-cyan/35">※ 記録に基づく提案（v1 スタブ）</p>
    </div>
  );
}

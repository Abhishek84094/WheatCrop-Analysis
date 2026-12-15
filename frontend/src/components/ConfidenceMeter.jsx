import { ShieldAlert, ShieldCheck } from 'lucide-react'

export default function ConfidenceMeter({
  confidencePct,
  thresholdPct = 75,
  abstained,
}) {
  const clamped = Math.max(0, Math.min(100, Number(confidencePct) || 0))
  const isSafe = !abstained && clamped >= thresholdPct

  const fillClass = isSafe
    ? 'bg-gradient-to-r from-[#3A844E] to-[#2D6A3E]'
    : 'bg-gradient-to-r from-[#D49424] to-[#B7791F]'

  return (
    <div className="rounded-xl border border-[#E4DCC9] bg-[#FAF7EF] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isSafe ? (
            <ShieldCheck className="h-4.5 w-4.5 text-[#2D6A3E]" />
          ) : (
            <ShieldAlert className="h-4.5 w-4.5 text-[#B7791F]" />
          )}
          <span className="text-sm font-bold text-[#241E17]">
            How sure is the AI?
          </span>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
            isSafe
              ? 'bg-[#E3F2E7] text-[#1D4E2B]'
              : 'bg-[#FEF3DB] text-[#8A5A00]'
          }`}
        >
          {clamped.toFixed(1)}% sure —{' '}
          {isSafe ? 'Passed safety check' : `Below ${thresholdPct}% safety line`}
        </span>
      </div>

      <div className="relative mt-4 mb-5">
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#E6DFCF]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${fillClass}`}
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* 75% safety threshold marker */}
        <div
          className="absolute -top-1 flex flex-col items-center -translate-x-1/2"
          style={{ left: `${thresholdPct}%` }}
        >
          <div className="h-5.5 w-0.5 bg-[#4B4132]" />
          <span className="mt-0.5 whitespace-nowrap text-[11px] font-bold text-[#5D5345]">
            {thresholdPct}% Safe Line
          </span>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[#5D5345]">
        {isSafe
          ? `Confidence is above the ${thresholdPct}% safety threshold, meaning the visual pattern strongly matched this condition.`
          : `Any leaf below ${thresholdPct}% certainty is automatically held back so the app avoids risky guesses on blurry or mixed photos.`}
      </p>
    </div>
  )
}

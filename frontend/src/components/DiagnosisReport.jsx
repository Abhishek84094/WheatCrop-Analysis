import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Eye,
  HelpCircle,
  Layers,
  Leaf,
  Loader2,
  ScanSearch,
  ShieldAlert,
  Sprout,
} from 'lucide-react'
import ConfidenceMeter from './ConfidenceMeter'
import SeverityScaleCard from './SeverityScaleCard'

const STATUS_THEMES = {
  healthy: {
    box: 'border-[#B4DABF] bg-gradient-to-br from-[#EDF7EF] to-[#E2F2E6]',
    badge: 'bg-[#2D6A3E] text-white',
    title: 'text-[#163D22]',
    Icon: CheckCircle2,
    iconColor: 'text-[#2D6A3E]',
  },
  alert: {
    box: 'border-[#F0C1B2] bg-gradient-to-br from-[#FDF1ED] to-[#FCE6DF]',
    badge: 'bg-[#B93815] text-white',
    title: 'text-[#732008]',
    Icon: ShieldAlert,
    iconColor: 'text-[#B93815]',
  },
  warning: {
    box: 'border-[#EED296] bg-gradient-to-br from-[#FEF7E6] to-[#FCEED0]',
    badge: 'bg-[#B7791F] text-white',
    title: 'text-[#6E4506]',
    Icon: AlertTriangle,
    iconColor: 'text-[#B7791F]',
  },
  uncertain: {
    box: 'border-[#D4C7AC] bg-gradient-to-br from-[#F7F3EA] to-[#EFE8D7]',
    badge: 'bg-[#5D5345] text-white',
    title: 'text-[#2F271D]',
    Icon: HelpCircle,
    iconColor: 'text-[#7A6332]',
  },
}

export default function DiagnosisReport({
  result,
  isAnalyzing,
  errorMessage,
  serverReady,
}) {
  const [viewMode, setViewMode] = useState('side-by-side')
  const [showOtherSeverity, setShowOtherSeverity] = useState(false)
  const [showAllScores, setShowAllScores] = useState(false)

  useEffect(() => {
    setShowOtherSeverity(false)
    setShowAllScores(false)
    setViewMode('side-by-side')
  }, [result?.filename, result?.confidence, result?.predicted_class])

  if (errorMessage) {
    return (
      <div className="rounded-2xl border border-[#ECC3B6] bg-[#FDF1ED] p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#B93815]" />
          <div>
            <h3 className="text-base font-extrabold text-[#732008]">
              Could not check that leaf photo
            </h3>
            <p className="mt-1 text-sm text-[#8F290C]">{errorMessage}</p>
          </div>
        </div>
      </div>
    )
  }

  if (isAnalyzing) {
    return (
      <div className="flex min-h-[460px] flex-col items-center justify-center rounded-2xl border border-[#E4DCC9] bg-white p-8 text-center shadow-xs">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EBF5ED] text-[#2D6A3E]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h3 className="mt-4 text-lg font-extrabold text-[#241E17]">
          Inspecting wheat leaf...
        </h3>
        <p className="mt-1 max-w-sm text-sm text-[#5D5345]">
          Checking leaf health, Yellow Rust severity, and creating the visual highlight map.
        </p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="rounded-2xl border border-[#E4DCC9] bg-white p-6 shadow-xs sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#2D6A3E]">
          Step 2
        </span>
        <h2 className="mt-1 text-xl font-extrabold text-[#241E17]">
          Your Wheat Leaf Report Appears Here
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5D5345]">
          Choose a photo from your phone or click any built-in sample wheat leaf on the left to test the AI Leaf Doctor immediately.
        </p>

        {!serverReady && (
          <div className="mt-4 rounded-xl border border-[#F0C1B2] bg-[#FDF1ED] p-4 text-sm text-[#7D220A]">
            <p className="font-extrabold">Local AI Server Is Not Running Yet</p>
            <p className="mt-1 text-xs leading-relaxed">
              Start the FastAPI backend inside{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">
                Wheat_Crop_Analysis/backend
              </code>{' '}
              (port 8000) so photos can be analyzed live.
            </p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E6DFCF] bg-[#FAF7EF] p-4">
            <Sprout className="h-5 w-5 text-[#2D6A3E]" />
            <h3 className="mt-2 text-sm font-extrabold text-[#241E17]">
              Plain-English Crop Check
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5D5345]">
              Separates Healthy leaves, Yellow Rust, Septoria Leaf Blotch, and other stress clearly.
            </p>
          </div>
          <div className="rounded-xl border border-[#E6DFCF] bg-[#FAF7EF] p-4">
            <ShieldAlert className="h-5 w-5 text-[#B7791F]" />
            <h3 className="mt-2 text-sm font-extrabold text-[#241E17]">
              75% Safety Guarantee
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5D5345]">
              If confidence falls below 75%, WheatSense refuses to guess and asks for a clearer photo or expert review.
            </p>
          </div>
          <div className="rounded-xl border border-[#E6DFCF] bg-[#FAF7EF] p-4">
            <Eye className="h-5 w-5 text-[#C2410C]" />
            <h3 className="mt-2 text-sm font-extrabold text-[#241E17]">
              See Where AI Looked
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5D5345]">
              Color highlights verify whether the model focused on real leaf spots instead of dirt or borders.
            </p>
          </div>
          <div className="rounded-xl border border-[#E6DFCF] bg-[#FAF7EF] p-4">
            <Layers className="h-5 w-5 text-[#2D6A3E]" />
            <h3 className="mt-2 text-sm font-extrabold text-[#241E17]">
              0–5 Rust Severity Level
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5D5345]">
              Shows how far Yellow Rust spots have spread from Resistant (Immune) to Severe (S).
            </p>
          </div>
        </div>
      </div>
    )
  }

  const theme = STATUS_THEMES[result.status_level] || STATUS_THEMES.warning
  const StatusIcon = theme.Icon
  const isYellowRust = result.predicted_class === 'yellow_rust' && !result.abstained

  return (
    <div className="space-y-4">
      {/* Main Result Card */}
      <div className="rounded-2xl border border-[#E4DCC9] bg-white p-5 shadow-xs sm:p-6">
        <div className={`rounded-xl border p-4 sm:p-5 ${theme.box}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <StatusIcon className={`mt-0.5 h-7 w-7 shrink-0 ${theme.iconColor}`} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${theme.badge}`}
                  >
                    {result.short_badge}
                  </span>
                  <span className="text-xs font-semibold text-[#5D5345]">
                    {result.filename}
                  </span>
                </div>
                <h2 className={`mt-1.5 text-xl font-extrabold sm:text-2xl ${theme.title}`}>
                  {result.farmer_title}
                </h2>
              </div>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#2D251C]">
            {result.summary}
          </p>
        </div>

        {/* Confidence Safety Meter */}
        <div className="mt-4">
          <ConfidenceMeter
            confidencePct={result.confidence_pct}
            thresholdPct={result.confidence_threshold_pct}
            abstained={result.abstained}
          />
        </div>

        {/* Conditional Edge / Border Focus Warning */}
        {result.focus_warning && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#EBD29B] bg-[#FEF6E3] p-3.5 text-xs leading-relaxed text-[#7B5108]">
            <ScanSearch className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#B7791F]" />
            <div>
              <span className="font-extrabold">Photo Framing Tip: </span>
              {result.focus_warning}
            </div>
          </div>
        )}

        {/* Interactive Photo & Where AI Looked Viewer */}
        <div className="mt-5 rounded-xl border border-[#E4DCC9] bg-[#FAF7EF] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#241E17]">
                See Where the AI Looked
              </h3>
              <p className="text-xs text-[#5D5345]">
                Check that the bright spots cover leaf symptoms rather than soil edges
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-[#DFD5C0] bg-white p-1">
              {[
                { id: 'side-by-side', label: 'Side by Side' },
                { id: 'heatmap', label: 'Where AI Looked' },
                { id: 'original', label: 'Leaf Photo' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    viewMode === tab.id
                      ? 'bg-[#2D6A3E] text-white shadow-xs'
                      : 'text-[#5D5345] hover:bg-[#F4EFE2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`mt-3 grid gap-3 ${
              viewMode === 'side-by-side' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(viewMode === 'side-by-side' || viewMode === 'original') && (
              <div className="overflow-hidden rounded-xl border border-[#DCD2BC] bg-[#1F1A14] p-2">
                <img
                  src={
                    viewMode === 'side-by-side'
                      ? result.images.model_view_url
                      : result.images.uploaded_preview_url
                  }
                  alt="Wheat leaf photo"
                  className="mx-auto h-56 w-full object-contain"
                />
                <div className="mt-1.5 text-center text-[11px] font-bold text-[#E6DEC9]">
                  {viewMode === 'side-by-side'
                    ? 'Leaf Photo (AI Square Frame)'
                    : 'Your Leaf Photo'}
                </div>
              </div>
            )}

            {(viewMode === 'side-by-side' || viewMode === 'heatmap') && (
              <div className="overflow-hidden rounded-xl border border-[#DCD2BC] bg-[#1F1A14] p-2">
                <img
                  src={result.images.gradcam_overlay_url}
                  alt="Grad-CAM visual highlight"
                  className="mx-auto h-56 w-full object-contain"
                />
                <div className="mt-1.5 text-center text-[11px] font-bold text-[#E6DEC9]">
                  Where the AI Looked Most
                </div>
              </div>
            )}
          </div>

          {viewMode !== 'original' && (
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-[#5D5345]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                Red / Yellow = Areas AI checked most
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                Blue = Background ignored
              </span>
            </div>
          )}
        </div>

        {/* 6-Stage Yellow Rust Severity Meter */}
        {result.severity && (
          <div className="mt-4">
            {isYellowRust ? (
              <SeverityScaleCard severity={result.severity} />
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setShowOtherSeverity((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E4DCC9] bg-[#FAF7EF] px-4 py-3 text-left text-xs font-extrabold text-[#4B4132] transition hover:bg-[#F3ECE0] cursor-pointer"
                >
                  <span>
                    Optional: Check 0–5 Yellow Rust Severity Estimate ({result.severity.stage_label})
                  </span>
                  {showOtherSeverity ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showOtherSeverity && (
                  <div className="mt-2">
                    <SeverityScaleCard severity={result.severity} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Field Guidance: Signs & Next Steps */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#E4DCC9] bg-[#FCFBF7] p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#241E17]">
              <Leaf className="h-4.5 w-4.5 text-[#2D6A3E]" />
              <span>What to Check With Your Eyes</span>
            </div>
            <ul className="mt-2.5 space-y-2">
              {result.what_to_look_for.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#4E4438]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88617]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#CFE2D4] bg-[#F2F9F4] p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4E2B]">
              <ClipboardList className="h-4.5 w-4.5 text-[#2D6A3E]" />
              <span>Recommended Next Steps</span>
            </div>
            <ol className="mt-2.5 space-y-2">
              {result.recommended_actions.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#24412C]"
                >
                  <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#2D6A3E] text-[10px] font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Collapsible Full 4-Condition Breakdown */}
        <div className="mt-4 border-t border-[#ECE5D5] pt-4">
          <button
            type="button"
            onClick={() => setShowAllScores((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-bold text-[#5D5345] hover:text-[#241E17] cursor-pointer"
          >
            <span>See how all 4 wheat conditions scored</span>
            {showAllScores ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showAllScores && (
            <div className="mt-3 space-y-2">
              {result.class_scores.map((item) => (
                <div key={item.class_id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-[#3C3327]">
                    <span>{item.label}</span>
                    <span>{item.probability_pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE3D2]">
                    <div
                      className={`h-full rounded-full ${
                        item.is_top ? 'bg-[#2D6A3E]' : 'bg-[#B9AD95]'
                      }`}
                      style={{ width: `${item.probability_pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

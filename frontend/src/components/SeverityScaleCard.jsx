import { useState } from 'react'
import { AlertCircle, Eye, EyeOff, Gauge } from 'lucide-react'

const TONE_STYLES = {
  green: {
    pill: 'bg-[#E5F4E9] text-[#1D4E2B] border-[#B4DABF]',
    bar: 'bg-[#2D6A3E]',
  },
  lime: {
    pill: 'bg-[#ECF6DF] text-[#3B6215] border-[#C5DF9E]',
    bar: 'bg-[#65A30D]',
  },
  yellow: {
    pill: 'bg-[#FEF6DC] text-[#855A06] border-[#EED484]',
    bar: 'bg-[#CA8A04]',
  },
  amber: {
    pill: 'bg-[#FEF0D9] text-[#924E06] border-[#F0C684]',
    bar: 'bg-[#D97706]',
  },
  orange: {
    pill: 'bg-[#FDECE4] text-[#9A3412] border-[#F1B89E]',
    bar: 'bg-[#EA580C]',
  },
  red: {
    pill: 'bg-[#FCE8E6] text-[#991B1B] border-[#F0B4AE]',
    bar: 'bg-[#B91C1C]',
  },
}

export default function SeverityScaleCard({ severity }) {
  const [showStripCam, setShowStripCam] = useState(false)

  if (!severity) return null

  const tone = TONE_STYLES[severity.tone] || TONE_STYLES.amber
  const stages = severity.stages || []

  return (
    <div className="rounded-xl border border-[#E4DCC9] bg-[#FAF7EF] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="h-4.5 w-4.5 text-[#8A5A00]" />
          <div>
            <h4 className="text-sm font-extrabold text-[#241E17]">
              Yellow Rust Severity Scale (0–5)
            </h4>
            <p className="text-xs text-[#5D5345]">
              How widespread rust stripes appear along the leaf
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${tone.pill}`}
        >
          <span>
            {severity.stage_label} ({severity.stage_code})
          </span>
          <span className="opacity-75">· {severity.confidence_pct}%</span>
        </span>
      </div>

      {/* 6-step visual progress meter */}
      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {stages.map((st) => {
          const isActive = st.code === severity.stage_code
          const stTone = TONE_STYLES[st.tone] || TONE_STYLES.amber
          return (
            <div
              key={st.code}
              className={`rounded-lg border px-2 py-2 text-center transition ${
                isActive
                  ? `${stTone.pill} ring-2 ring-[#241E17]/20 shadow-xs`
                  : 'border-[#E6DFCF] bg-white text-[#726656]'
              }`}
            >
              <div
                className={`mx-auto mb-1.5 h-2 w-full rounded-full ${
                  isActive ? stTone.bar : 'bg-[#EAE3D2]'
                }`}
              />
              <div className="text-[11px] font-extrabold leading-tight">
                {st.label}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold opacity-75">
                {st.code}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-3 text-sm font-semibold text-[#2E261C]">
        {severity.plain_description}
      </p>

      {severity.framing_note && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#EAD4A1] bg-[#FEF7E5] p-2.5 text-xs text-[#7B5108]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{severity.framing_note}</span>
        </div>
      )}

      {severity.gradcam_strip_url && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowStripCam((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D6A3E] hover:underline cursor-pointer"
          >
            {showStripCam ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Hide leaf strip severity highlight</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>See leaf strip highlight used for severity</span>
              </>
            )}
          </button>

          {showStripCam && (
            <div className="mt-2 overflow-hidden rounded-lg border border-[#DCD2BC] bg-[#1F1A14] p-2">
              <img
                src={severity.gradcam_strip_url}
                alt="Yellow Rust strip severity highlight"
                className="w-full rounded object-contain"
              />
              <p className="mt-1.5 text-[11px] text-[#DED5C4]">
                Bright red zones highlight the rust pustules along the stretched leaf strip.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

import { useRef, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  SearchCheck,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react'

export default function LeafInputPanel({
  samples,
  previewUrl,
  previewLabel,
  selectedSampleId,
  hasFile,
  isAnalyzing,
  serverReady,
  onSelectFile,
  onSelectSample,
  onRunAnalysis,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      onSelectFile(file)
    }
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer?.files?.[0]
    if (file) {
      onSelectFile(file)
    }
  }

  const canAnalyze = (hasFile || Boolean(selectedSampleId)) && serverReady && !isAnalyzing

  return (
    <div className="space-y-4">
      {/* Main Upload & Preview Card */}
      <div className="rounded-2xl border border-[#E4DCC9] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#2D6A3E]">
              Step 1
            </span>
            <h2 className="text-lg font-extrabold text-[#241E17]">
              Upload or Pick a Wheat Leaf
            </h2>
          </div>
          {previewUrl && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-bold text-[#2D6A3E] hover:underline cursor-pointer"
            >
              Change Photo
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload wheat leaf photo"
        />

        {!previewUrl ? (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                fileInputRef.current?.click()
              }
            }}
            className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-9 text-center transition cursor-pointer ${
              isDragging
                ? 'border-[#2D6A3E] bg-[#EBF5ED]'
                : 'border-[#D7CCB5] bg-[#FAF7EF] hover:border-[#2D6A3E]/70 hover:bg-[#F4EFE2]'
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F1E8] text-[#2D6A3E]">
              <Camera className="h-7 w-7" />
            </div>
            <p className="mt-3 text-base font-extrabold text-[#241E17]">
              Tap to choose or take a leaf photo
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5D5345]">
              Drag and drop a JPG or PNG photo here, or use a built-in example leaf below.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2D6A3E] px-4 py-2 text-sm font-bold text-white shadow-xs">
              <Upload className="h-4 w-4" />
              <span>Choose Leaf Photo</span>
            </span>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-[#DFD5C0] bg-[#1F1A14]">
              <img
                src={previewUrl}
                alt={previewLabel || 'Selected wheat leaf'}
                className="h-60 w-full object-contain"
              />
              <div className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                {previewLabel || 'Leaf Photo Ready'}
              </div>
            </div>

            <button
              type="button"
              onClick={onRunAnalysis}
              disabled={!canAnalyze}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-extrabold shadow-sm transition cursor-pointer ${
                canAnalyze
                  ? 'bg-[#2D6A3E] text-white hover:bg-[#225330]'
                  : 'bg-[#D7D0C0] text-[#6E6456] cursor-not-allowed'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Checking leaf spots &amp; rust...</span>
                </>
              ) : (
                <>
                  <SearchCheck className="h-5 w-5" />
                  <span>Check This Leaf Now</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Quick Sample Picker */}
        <div className="mt-6 border-t border-[#ECE5D5] pt-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6D5F4D]">
            <Sparkles className="h-3.5 w-3.5 text-[#C88617]" />
            <span>Or try a built-in wheat leaf</span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {samples.map((sample) => {
              const isSelected = selectedSampleId === sample.id && !hasFile
              return (
                <button
                  key={sample.id}
                  type="button"
                  disabled={!serverReady || isAnalyzing}
                  onClick={() => onSelectSample(sample)}
                  className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition cursor-pointer disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#2D6A3E] bg-[#EBF5ED] ring-1 ring-[#2D6A3E]'
                      : 'border-[#E4DCC9] bg-[#FCFBF7] hover:border-[#CBBFA6] hover:bg-[#F5EFE2]'
                  }`}
                >
                  <img
                    src={sample.image_url}
                    alt={sample.title}
                    className="h-11 w-11 shrink-0 rounded-lg border border-[#E4DCC9] object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-extrabold text-[#241E17]">
                      {sample.title}
                    </div>
                    <div className="truncate text-[11px] text-[#665B4B]">
                      {sample.subtitle}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 3-Step Photo Tips Card */}
      <div className="rounded-2xl border border-[#E4DCC9] bg-[#F5EFE1] p-4">
        <h3 className="text-sm font-extrabold text-[#241E17]">
          3 Tips for a Clear Field Photo
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl bg-white/85 p-3 border border-[#E6DEC9]">
            <ImagePlus className="h-4.5 w-4.5 text-[#2D6A3E]" />
            <div className="mt-1.5 text-xs font-extrabold text-[#241E17]">
              One close leaf
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[#5D5345]">
              Fill most of the photo with a single affected wheat leaf.
            </p>
          </div>
          <div className="rounded-xl bg-white/85 p-3 border border-[#E6DEC9]">
            <Sun className="h-4.5 w-4.5 text-[#C88617]" />
            <div className="mt-1.5 text-xs font-extrabold text-[#241E17]">
              Soft daylight
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[#5D5345]">
              Natural daylight works best; avoid harsh camera flash glare.
            </p>
          </div>
          <div className="rounded-xl bg-white/85 p-3 border border-[#E6DEC9]">
            <CheckCircle2 className="h-4.5 w-4.5 text-[#2D6A3E]" />
            <div className="mt-1.5 text-xs font-extrabold text-[#241E17]">
              Minimal soil
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[#5D5345]">
              Keep bare dirt and busy backgrounds out of the corners.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

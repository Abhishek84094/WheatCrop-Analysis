import { RotateCcw, Wifi, WifiOff } from 'lucide-react'

function WheatStalkMark() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className="h-7 w-7 text-[#F9F6EE]"
      aria-hidden="true"
    >
      <path
        d="M18 31V11"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 11C18 7.8 20.5 5.2 23.5 5C23.3 8.2 21.1 10.7 18 11Z"
        fill="#F4C152"
      />
      <path
        d="M18 14.5C15 14 12.6 11.7 12.3 8.5C15.3 8.8 17.6 11.1 18 14.5Z"
        fill="#F4C152"
      />
      <path
        d="M18 18.5C18.3 15.2 20.7 12.8 23.8 12.6C23.5 15.8 21.2 18.2 18 18.5Z"
        fill="#F9D67A"
      />
      <path
        d="M18 21.5C14.8 21.2 12.4 18.8 12.2 15.6C15.3 15.9 17.7 18.3 18 21.5Z"
        fill="#F9D67A"
      />
      <path
        d="M18 26.5C21.5 26 24.4 24.1 26 21.3C22.4 21.4 19.6 23.2 18 26.5Z"
        fill="#A7DFB5"
      />
      <path
        d="M18 27.5C14.5 27 11.6 25.1 10 22.3C13.6 22.4 16.4 24.2 18 27.5Z"
        fill="#A7DFB5"
      />
    </svg>
  )
}

export default function HeaderBar({ serverHealth, hasResult, onReset }) {
  const isReady = Boolean(serverHealth?.disease_model_loaded)

  return (
    <header className="border-b border-[#E4DCC9] bg-[#FDFBF5]/90 backdrop-blur-sm sticky top-0 z-20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2D6A3E] to-[#1D4E2B] shadow-sm">
            <WheatStalkMark />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-[#241E17]">
                WheatSense
              </span>
              <span className="rounded-full bg-[#FEF4DB] px-2.5 py-0.5 text-xs font-bold text-[#8A5A00] border border-[#EED394]">
                Leaf Doctor
              </span>
            </div>
            <p className="text-xs text-[#5D5345]">
              Fast wheat leaf disease &amp; Yellow Rust check
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isReady ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BBDCC4] bg-[#EBF5ED] px-3 py-1.5 text-xs font-bold text-[#1D4E2B]">
              <span className="h-2 w-2 rounded-full bg-[#2D6A3E] animate-pulse" />
              <Wifi className="h-3.5 w-3.5" />
              <span>AI Model Ready</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ECC3B6] bg-[#FDF0EC] px-3 py-1.5 text-xs font-bold text-[#9A2F12]">
              <WifiOff className="h-3.5 w-3.5" />
              <span>Model Server Offline</span>
            </div>
          )}

          {hasResult && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9CEB8] bg-white px-3 py-1.5 text-xs font-bold text-[#3C3327] shadow-xs transition hover:bg-[#F5EFE2] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Check Another Leaf</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

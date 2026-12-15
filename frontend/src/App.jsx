import { useEffect, useState } from 'react'
import { ShieldCheck, Wheat } from 'lucide-react'
import {
  analyzeLeafUpload,
  analyzeSampleLeaf,
  fetchHealth,
  fetchSamples,
} from './api/wheatsense'
import HeaderBar from './components/HeaderBar'
import LeafInputPanel from './components/LeafInputPanel'
import DiagnosisReport from './components/DiagnosisReport'

export default function App() {
  const [serverHealth, setServerHealth] = useState(null)
  const [samples, setSamples] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedSampleId, setSelectedSampleId] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [previewLabel, setPreviewLabel] = useState('')
  const [result, setResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadInitialState() {
      try {
        const [health, sampleData] = await Promise.all([
          fetchHealth(),
          fetchSamples(),
        ])
        if (!active) return
        setServerHealth(health)
        setSamples(sampleData?.samples || [])
      } catch {
        if (!active) return
        setServerHealth(null)
      }
    }

    loadInitialState()
    return () => {
      active = false
    }
  }, [])

  // Clean up object URLs when switching uploaded files
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const serverReady = Boolean(serverHealth?.disease_model_loaded)

  const handleSelectFile = (file) => {
    setErrorMessage('')
    setResult(null)
    setSelectedSampleId(null)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setPreviewLabel(file.name)
  }

  const handleSelectSample = async (sample) => {
    setErrorMessage('')
    setSelectedFile(null)
    setSelectedSampleId(sample.id)
    setPreviewUrl(sample.image_url)
    setPreviewLabel(`Sample: ${sample.title}`)
    setIsAnalyzing(true)

    try {
      const analysis = await analyzeSampleLeaf(sample.id)
      setResult(analysis)
    } catch (err) {
      setErrorMessage(err.message || 'Could not run sample check.')
      setResult(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleRunAnalysis = async () => {
    setErrorMessage('')
    setIsAnalyzing(true)

    try {
      const analysis = selectedFile
        ? await analyzeLeafUpload(selectedFile)
        : await analyzeSampleLeaf(selectedSampleId)
      setResult(analysis)
    } catch (err) {
      setErrorMessage(err.message || 'Could not analyze the wheat leaf.')
      setResult(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setSelectedSampleId(null)
    setPreviewUrl('')
    setPreviewLabel('')
    setResult(null)
    setErrorMessage('')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <HeaderBar
        serverHealth={serverHealth}
        hasResult={Boolean(result || previewUrl)}
        onReset={handleReset}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Farmer-Friendly Hero Intro */}
        <section className="mb-6 rounded-2xl border border-[#E4DCC9] bg-gradient-to-r from-[#265A35] via-[#2D6A3E] to-[#3B7745] p-5 text-[#F9F6EE] shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#FDE39B]">
                <Wheat className="h-3.5 w-3.5" />
                <span>Wheat Crop Field Assistant</span>
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Check Your Wheat Leaves for Yellow Rust &amp; Disease
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E7F2E9]">
                Upload a clear close-up photo of one wheat leaf to check for Yellow Rust,
                Septoria spots, or crop stress — complete with a visual highlight map and
                Yellow Rust severity level.
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-white/20 bg-black/15 p-3.5 text-xs text-[#EEF6EF] md:max-w-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-[#FDE39B]">
                <ShieldCheck className="h-4 w-4" />
                <span>Built-in Safety Check</span>
              </div>
              <p className="mt-1 leading-relaxed">
                Works best on close-up single leaves. If certainty drops below{' '}
                <strong>75%</strong>, WheatSense stops and asks you to verify with a clearer photo or crop advisor.
              </p>
            </div>
          </div>
        </section>

        {/* Two-Column Farmer Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <LeafInputPanel
              samples={samples}
              previewUrl={previewUrl}
              previewLabel={previewLabel}
              selectedSampleId={selectedSampleId}
              hasFile={Boolean(selectedFile)}
              isAnalyzing={isAnalyzing}
              serverReady={serverReady}
              onSelectFile={handleSelectFile}
              onSelectSample={handleSelectSample}
              onRunAnalysis={handleRunAnalysis}
            />
          </div>

          <div className="lg:col-span-7">
            <DiagnosisReport
              result={result}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              serverReady={serverReady}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E4DCC9] bg-[#F5F0E3] py-4 text-center text-xs text-[#665B4B]">
        WheatSense Leaf Doctor · Advisory tool only — always confirm major field spraying decisions with a local agronomist.
      </footer>
    </div>
  )
}

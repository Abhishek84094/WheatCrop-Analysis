const API_BASE = ''

async function parseJsonOrThrow(response) {
  let payload = null
  try {
    payload = await response.json()
  } catch {
    // non-JSON fallback
  }
  if (!response.ok) {
    const message =
      payload?.detail ||
      payload?.message ||
      `Request failed (${response.status}). Please try again.`
    throw new Error(message)
  }
  return payload
}

export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/api/health`)
  return parseJsonOrThrow(response)
}

export async function fetchSamples() {
  const response = await fetch(`${API_BASE}/api/samples`)
  return parseJsonOrThrow(response)
}

export async function analyzeLeafUpload(file) {
  const formData = new FormData()
  formData.append('file', file)
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    body: formData,
  })
  return parseJsonOrThrow(response)
}

export async function analyzeSampleLeaf(sampleId) {
  const formData = new FormData()
  formData.append('sample_id', sampleId)
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    body: formData,
  })
  return parseJsonOrThrow(response)
}

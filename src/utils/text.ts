let gbkEncodeMap: Map<string, number[]> | null = null

const hasTextDecoder = typeof TextDecoder !== 'undefined'

const getGbkEncodeMap = () => {
  if (gbkEncodeMap) return gbkEncodeMap

  gbkEncodeMap = new Map<string, number[]>()
  if (!hasTextDecoder) return gbkEncodeMap

  const decoder = new TextDecoder('gbk')

  for (let code = 0; code <= 0x7f; code++) {
    gbkEncodeMap.set(String.fromCharCode(code), [code])
  }

  for (let lead = 0x81; lead <= 0xfe; lead++) {
    for (let trail = 0x40; trail <= 0xfe; trail++) {
      if (trail === 0x7f) continue
      const bytes = [lead, trail]
      const decoded = decoder.decode(new Uint8Array(bytes))
      if (decoded && decoded !== '\uFFFD' && !gbkEncodeMap.has(decoded)) {
        gbkEncodeMap.set(decoded, bytes)
      }
    }
  }

  return gbkEncodeMap
}

const looksLikeBetterText = (source: string, candidate: string) => {
  if (!candidate || candidate === source) return false
  if (candidate.includes('\uFFFD')) return false
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(candidate)) return false

  const sourceReplacementCount = (source.match(/\uFFFD/g) || []).length
  const candidateReplacementCount = (candidate.match(/\uFFFD/g) || []).length
  if (candidateReplacementCount > sourceReplacementCount) return false

  const suspiciousChars = /[ÃÂÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ�]|[鎶曟爣涓�]/g
  const sourceSuspiciousCount = (source.match(suspiciousChars) || []).length
  const candidateSuspiciousCount = (candidate.match(suspiciousChars) || []).length

  return sourceReplacementCount > candidateReplacementCount || sourceSuspiciousCount > candidateSuspiciousCount
}

export const repairMojibakeText = (value: string): string => {
  if (!value || !hasTextDecoder) return value

  const bytes: number[] = []
  const encodeMap = getGbkEncodeMap()

  for (const char of value) {
    const encoded = encodeMap.get(char)
    if (!encoded) return value
    bytes.push(...encoded)
  }

  try {
    const candidate = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes))
    return looksLikeBetterText(value, candidate) ? candidate : value
  } catch {
    return value
  }
}


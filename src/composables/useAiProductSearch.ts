import { ref } from 'vue'
import type { PanelSpec, InverterSpec, BatterySpec } from '@/types'

export type ProductType = 'panel' | 'inverter' | 'battery'

interface AiSearchState {
  loading: boolean
  error: string
  results: any[]
}

const PROMPTS: Record<ProductType, string> = {
  panel: `You are a solar equipment database. The user is searching for a solar panel.
Return a JSON array of up to 5 matching solar panels with these exact fields:
[{ "brand": string, "model": string, "wattage": number, "voc": number, "vmp": number, "isc": number, "imp": number, "efficiency": number }]

Rules:
- wattage in Watts, voc/vmp in Volts, isc/imp in Amps, efficiency as percentage (e.g. 21.3)
- Use real, accurate manufacturer specifications from datasheets
- If you're not sure about exact specs, provide your best estimate based on typical values for that product line
- Return ONLY the JSON array, no other text`,

  inverter: `You are a solar equipment database. The user is searching for a solar/hybrid inverter.
Return a JSON array of up to 5 matching inverters with these exact fields:
[{ "brand": string, "model": string, "ratedPower": number, "maxPvInput": number, "systemVoltage": number, "mpptCount": number, "maxVperMppt": number, "maxIperMppt": number, "maxPvPerMppt": number, "acOutput": number }]

Rules:
- ratedPower/maxPvInput/maxPvPerMppt/acOutput in Watts, systemVoltage/maxVperMppt in Volts, maxIperMppt in Amps
- Use real, accurate manufacturer specifications
- If you're not sure about exact specs, provide your best estimate based on typical values for that product line
- Return ONLY the JSON array, no other text`,

  battery: `You are a solar equipment database. The user is searching for a solar battery.
Return a JSON array of up to 5 matching batteries with these exact fields:
[{ "brand": string, "model": string, "voltage": number, "capacityAh": number, "capacityWh": number, "dod": number }]

Rules:
- voltage in Volts, capacityAh in Amp-hours, capacityWh in Watt-hours, dod as decimal (e.g. 0.90)
- Use real, accurate manufacturer specifications
- If you're not sure about exact specs, provide your best estimate based on typical values for that product line
- Return ONLY the JSON array, no other text`,
}

async function queryClaudeApi(systemPrompt: string, userQuery: string): Promise<string> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('Claude API key not configured. Add VITE_ANTHROPIC_API_KEY to your .env file.')

  const response = await fetch('/api/claude/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userQuery }],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`API error: ${response.status} - ${err}`)
  }

  const data = await response.json()
  return data.content?.[0]?.text || ''
}

function parseJsonResponse(text: string): any[] {
  // Extract JSON array from response (handle markdown code blocks)
  const match = text.match(/\[[\s\S]*\]/)
  if (!match) return []
  try {
    return JSON.parse(match[0])
  } catch {
    return []
  }
}

export function useAiProductSearch(type: ProductType) {
  const state = ref<AiSearchState>({ loading: false, error: '', results: [] })

  async function search(query: string) {
    if (!query.trim()) {
      state.value = { loading: false, error: '', results: [] }
      return
    }

    state.value = { loading: true, error: '', results: [] }

    try {
      const prompt = PROMPTS[type]
      const responseText = await queryClaudeApi(prompt, query)
      const results = parseJsonResponse(responseText)

      if (results.length === 0) {
        state.value = { loading: false, error: 'No results found. Try a different search term.', results: [] }
      } else {
        state.value = { loading: false, error: '', results }
      }
    } catch (e: any) {
      state.value = { loading: false, error: e.message || 'Search failed', results: [] }
    }
  }

  function clear() {
    state.value = { loading: false, error: '', results: [] }
  }

  return { state, search, clear }
}

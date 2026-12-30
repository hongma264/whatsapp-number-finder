const apiOrigin = 'https://998sms.top'
const pageSize = 12

export const countries = ['US', 'UK', 'HK']
export const numberTypes = ['all', 'physical-sim', 'esim', 'virtual', 'unknown']

function declaredType(description) {
  // Treat only an explicit leading label as evidence. Carriers and prefixes do not identify the SIM type.
  const label = typeof description === 'string'
    ? description.split(/[，,。；;\r\n]/u, 1)[0].trim()
      .replace(/^(?:号码类型|号源类型|number type)\s*[:：]\s*/iu, '')
      .replace(/^(?:美国|英国|香港|united states|united kingdom|hong kong|us|uk|hk)\s*/iu, '')
    : ''

  if (/^(?:实卡|实体(?:SIM)?卡|physical sim)(?:号码|号| numbers?)?$/iu.test(label)) return 'physical-sim'
  if (/^esim(?:号码|号| numbers?)?$/iu.test(label)) return 'esim'
  if (/^(?:虚拟号码|虚拟卡|voip(?: numbers?)?|virtual numbers?)$/iu.test(label)) return 'virtual'
  return 'unknown'
}

async function readJson(path, request, signal) {
  const response = await request(new URL(path, apiOrigin), {
    credentials: 'omit',
    headers: { Accept: 'application/json' },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`The public catalog returned HTTP ${response.status}`)
  return response.json()
}

export async function findWhatsAppNumbers({ country = 'US', type = 'all', page = 1, signal } = {}, request = fetch) {
  if (!countries.includes(country) || !numberTypes.includes(type) || !Number.isSafeInteger(page) || page < 1) {
    throw new Error('Choose a supported country and type, and a positive page number.')
  }

  const catalog = await readJson(`/api/projects/catalog?country=${country}`, request, signal)
  if (!Array.isArray(catalog)) throw new Error('The public catalog returned an unexpected response.')

  const projects = catalog.filter(project => project && project.country === country
    && project.is_visible === true && project.is_enabled === true
    && Number.isSafeInteger(project.id) && project.id > 0
    && typeof project.name === 'string' && /\bwhatsapp\b/iu.test(project.name))
    .map(project => {
      const hasValidity = Number.isSafeInteger(project.validity_days_min) && project.validity_days_min > 0
        && Number.isSafeInteger(project.validity_days) && project.validity_days >= project.validity_days_min

      return {
        id: project.id,
        name: project.name,
        country,
        type: declaredType(project.description),
        priceUsdt: Number.isFinite(project.price) && project.price >= 0 ? project.price : null,
        validityDays: hasValidity ? { min: project.validity_days_min, max: project.validity_days } : null,
      }
    })
    .filter(project => type === 'all' || project.type === type)

  const pages = Math.max(1, Math.ceil(projects.length / pageSize))
  const currentPage = Math.min(page, pages)
  const slice = projects.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  let inventory = {}
  let inventoryAvailable = true

  if (slice.length) {
    const query = new URLSearchParams(slice.map(project => ['project_id', String(project.id)]))
    try {
      inventory = await readJson(`/api/projects/inventory?${query}`, request, signal)
      if (!inventory || typeof inventory !== 'object' || Array.isArray(inventory)) throw new Error('Invalid inventory')
    } catch (error) {
      if (signal?.aborted) throw error
      inventory = {}
      inventoryAvailable = false
    }
  }

  return {
    country,
    type,
    page: currentPage,
    pages,
    total: projects.length,
    inventoryAvailable,
    projects: slice.map(project => {
      const stock = inventory[project.id]?.stock
      return { ...project, stock: Number.isSafeInteger(stock) && stock >= 0 ? stock : null }
    }),
  }
}

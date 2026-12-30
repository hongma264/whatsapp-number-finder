import { countries, numberTypes, findWhatsAppNumbers } from './whatsapp-catalog.js?v=1'

const labels = {
  en: {
    title: 'WhatsApp Number Finder',
    intro: 'Compare country, number type, reference price, stock, and validity before ordering.',
    filters: 'Find available projects', country: 'Country or region', type: 'Number type',
    US: 'United States', UK: 'United Kingdom', HK: 'Hong Kong', all: 'All types',
    'physical-sim': 'Physical SIM', esim: 'eSIM', virtual: 'Virtual number', unknown: 'Type unconfirmed',
    search: 'Check availability', source: 'Number types come from project labels. Unlabeled projects are marked unconfirmed.',
    results: 'Results', previous: 'Previous', next: 'Next',
    orderNote: 'Check the final price and validity at checkout. Verification eligibility depends on WhatsApp’s rules.',
    register: 'Sign up to see purchase options', price: 'Reference price', stock: 'Available stock',
    validity: 'Listed validity', unavailable: 'Unavailable', days: 'days',
    loading: 'Checking price and stock…', empty: 'No matching projects. Try another country or choose All types.',
    failed: 'The catalog could not be loaded. Try again in a moment.',
    partial: 'Stock could not be loaded. Project details are shown below.',
    count: (total, page, pages) => `${total} matching project${total === 1 ? '' : 's'} · Page ${page} of ${pages}`,
  },
  zh: {
    title: 'WhatsApp 号码查询',
    intro: '下单前比较地区、号码类型、参考价、库存和有效期。',
    filters: '查询项目', country: '国家或地区', type: '号码类型',
    US: '美国', UK: '英国', HK: '香港', all: '全部类型',
    'physical-sim': '实卡', esim: 'eSIM', virtual: '虚拟号码', unknown: '类型未确认',
    search: '查询价格和库存', source: '号码类型以项目明示的标签为准。未标注的项目会显示「类型未确认」。',
    results: '查询结果', previous: '上一页', next: '下一页',
    orderNote: '下单前请核对购买页的最终报价和可选有效期。号码能否用于验证由 WhatsApp 规则决定。',
    register: '注册后查看购买选项', price: '参考单价', stock: '可售库存',
    validity: '标示有效期', unavailable: '暂不可查', days: '天',
    loading: '正在查询价格和库存…', empty: '未找到匹配的项目。可以切换地区或选择「全部类型」。',
    failed: '目前无法读取项目，请稍后重试。', partial: '暂时无法读取库存。下方仍可查看项目资料。',
    count: (total, page, pages) => `找到 ${total} 个项目 · 第 ${page} / ${pages} 页`,
  },
}

const locationUrl = new URL(window.location.href)
const chinese = locationUrl.searchParams.get('lang') === 'zh'
const language = chinese ? 'zh' : 'en'
const locale = chinese ? 'zh-CN' : 'en'
const copy = labels[language]
const numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 })
const countryInput = document.querySelector('#country')
const typeInput = document.querySelector('#type')
const status = document.querySelector('#status')
const cards = document.querySelector('#cards')
const pagination = document.querySelector('#pages')
const previous = document.querySelector('#previous')
const next = document.querySelector('#next')
let resultPage = 1
let activeRequest

document.documentElement.lang = locale
document.title = `${copy.title} | 998SMS`
document.querySelectorAll('[data-copy]').forEach(el => { el.textContent = copy[el.dataset.copy] })
document.querySelector('#register').href = `/auth/register?source=sms-guide-${language}`

const languageLink = document.querySelector('#language')
const alternate = new URL(locationUrl)
if (chinese) alternate.searchParams.delete('lang')
else alternate.searchParams.set('lang', 'zh')
languageLink.href = alternate.href
languageLink.lang = chinese ? 'en' : 'zh-CN'
languageLink.textContent = chinese ? 'English' : '中文'

const presetCountry = locationUrl.searchParams.get('country')
const presetType = locationUrl.searchParams.get('type')
if (countries.includes(presetCountry)) countryInput.value = presetCountry
if (numberTypes.includes(presetType)) typeInput.value = presetType
let selection = { country: countryInput.value, type: typeInput.value }

function makeCard(project) {
  const article = document.createElement('article')
  article.className = 'result'
  const title = document.createElement('h3')
  title.textContent = project.name
  const badge = document.createElement('p')
  badge.className = 'badge'
  badge.textContent = `${copy[project.country]} · ${copy[project.type]}`
  const facts = document.createElement('dl')
  const validity = project.validityDays
  const days = validity && (validity.min === validity.max ? validity.min : `${validity.min}–${validity.max}`)

  for (const [label, value] of [
    [copy.price, project.priceUsdt === null ? copy.unavailable : `${numberFormat.format(project.priceUsdt)} USDT`],
    [copy.stock, project.stock === null ? copy.unavailable : numberFormat.format(project.stock)],
    [copy.validity, validity ? `${days} ${copy.days}` : copy.unavailable],
  ]) {
    const item = document.createElement('div')
    const term = document.createElement('dt')
    term.textContent = label
    const detail = document.createElement('dd')
    detail.textContent = value
    item.append(term, detail)
    facts.append(item)
  }
  article.append(title, badge, facts)
  return article
}

async function refresh(page = 1) {
  activeRequest?.abort()
  const request = new AbortController()
  activeRequest = request
  cards.replaceChildren()
  pagination.hidden = true
  status.textContent = copy.loading

  try {
    const result = await findWhatsAppNumbers({ ...selection, page, signal: request.signal })
    if (request.signal.aborted) return
    resultPage = result.page
    cards.append(...result.projects.map(makeCard))
    status.textContent = result.total === 0 ? copy.empty : copy.count(result.total, result.page, result.pages)
    if (!result.inventoryAvailable) status.textContent += ` ${copy.partial}`
    pagination.hidden = result.pages === 1
    previous.disabled = result.page <= 1
    next.disabled = result.page >= result.pages
  } catch {
    if (!request.signal.aborted) status.textContent = copy.failed
  }
}

document.querySelector('#filters').addEventListener('submit', event => {
  event.preventDefault()
  selection = { country: countryInput.value, type: typeInput.value }
  const url = new URL(window.location.href)
  const alternateUrl = new URL(languageLink.href)
  for (const link of [url, alternateUrl]) {
    link.searchParams.set('country', selection.country)
    link.searchParams.set('type', selection.type)
  }
  languageLink.href = alternateUrl.href
  window.history.replaceState(null, '', url)
  refresh()
})
previous.addEventListener('click', () => refresh(resultPage - 1))
next.addEventListener('click', () => refresh(resultPage + 1))
refresh()

import { parseArgs } from 'node:util'
import { countries, numberTypes, findWhatsAppNumbers } from './whatsapp-catalog.js'

try {
  const { values } = parseArgs({
    options: {
      country: { type: 'string', default: 'US' },
      type: { type: 'string', default: 'all' },
      page: { type: 'string', default: '1' },
      help: { type: 'boolean', short: 'h' },
    },
  })

  if (values.help) {
    console.log(`node lookup.mjs [--country ${countries.join('|')}] [--type ${numberTypes.join('|')}] [--page 1]`)
  } else {
    const result = await findWhatsAppNumbers({
      country: values.country.toUpperCase(), type: values.type, page: Number(values.page),
    })
    console.log(JSON.stringify(result, null, 2))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

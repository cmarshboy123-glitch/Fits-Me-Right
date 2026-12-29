// npm run check:business (also runs by itself before every build)
// Stops the site being built, and so published, while the business details on the Privacy and Terms pages are
// missing, still a blank from the template, or don't agree. It can't tell whether the name is the registered one:
// check that against the California Secretary of State's record. It reads files only; it sends nothing anywhere.
import { readFile } from 'node:fs/promises'
import * as policy from '../src/data/privacyPolicy.js'

export function businessProblems({ LEGAL_NAME, BUSINESS_TYPE, POLICY_EFFECTIVE, POLICY_UPDATED, policySections }, termsSource) {
  const problems = []
  const name = String(LEGAL_NAME || '').trim()
  if (!name || /[[\]]/.test(name)) problems.push('LEGAL_NAME: put in the corporation’s exact registered name.')
  if (!/\bcorporation\b/i.test(BUSINESS_TYPE || '')) problems.push('BUSINESS_TYPE: the business is a corporation, but this says something else.')
  for (const [label, date] of [['POLICY_EFFECTIVE', POLICY_EFFECTIVE], ['POLICY_UPDATED', POLICY_UPDATED]]) {
    if (!/^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(date || '') || Number.isNaN(Date.parse(date))) problems.push(`${label}: needs a real date, like December 27, 2026.`)
  }
  const text = JSON.stringify(policySections || [])
  const blanks = [...new Set(text.replaceAll(name || '\0', '').match(/\[[A-Z][A-Za-z, ]+\]/g) || [])]
  if (blanks.length) problems.push(`Privacy policy: still has blanks to fill in: ${blanks.join(' ')}`)
  if (name && text.split(name).length - 1 < 2) problems.push('Privacy policy: the opening and the contact section must both name the corporation.')
  if (/sole propriet/i.test(text + termsSource)) problems.push('Privacy or Terms: still says sole proprietor.')
  if (!termsSource.includes('operated by ${LEGAL_NAME}, ${BUSINESS_TYPE}')) problems.push('Terms: “Who runs Fits Me Right” must use LEGAL_NAME and BUSINESS_TYPE.')
  return problems
}

const terms = await readFile(new URL('../src/data/legalPages.js', import.meta.url), 'utf8')
const problems = businessProblems(policy, terms)
if (problems.length) {
  console.error(`\nBusiness details are not ready, so the site was not built:\n${problems.map((line) => `  - ${line}`).join('\n')}\nFix them in src/data/privacyPolicy.js (and legalPages.js for the Terms).\n`)
  process.exit(1)
}
console.log(`Business details OK: ${policy.LEGAL_NAME}, ${policy.BUSINESS_TYPE}.`)

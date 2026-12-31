// The privacy policy shown on the Privacy page: the owner's own text of December 25, 2026, word for word, at the
// owner's request (December 27, 2026). Only its blanks are filled in (company, brand, emails, website, dates).
// Do not reword it without the owner's OK. If the site starts doing something the policy does not cover, tell the owner.
// Change POLICY_UPDATED whenever the policy text changes. No street address is shown, at the owner's request (December 2026).

// NOT READY TO PUBLISH: put the corporation's exact registered name here first (the owner has to supply it).
export const LEGAL_NAME = '[LEGAL COMPANY NAME]'
export const BUSINESS_TYPE = 'a California corporation'
export const POLICY_EFFECTIVE = 'December 26, 2026'
export const POLICY_UPDATED = 'December 27, 2026'
const BRAND_NAME = 'Fits Me Right'
const WEBSITE_URL = 'fitsmeright.com'
const CONTACT_EMAIL = 'hello@fitsmeright.com'

export const policySections = [
  { h: '', blocks: [
    { text: `${LEGAL_NAME}, ${BUSINESS_TYPE}, doing business as ${BRAND_NAME} ("Company," "we," "us," or "our"), respects your privacy and is committed to protecting the personal information of visitors, customers, and clients who use our website and fashion concierge services.` },
    { text: 'This Privacy Policy explains how we collect, use, disclose, store, and protect personal information when you visit our website, communicate with us, purchase our services, or otherwise interact with our business.' },
    { text: 'By accessing our website or using our services, you acknowledge that you have read this Privacy Policy.' },
  ] },
  { h: '1. INFORMATION WE COLLECT', blocks: [
    { text: 'We may collect the following categories of personal information:' },
    { sub: 'A. Personal Identification Information' },
    { list: [
      'Full name.',
      'Email address.',
      'Telephone number.',
      'Billing and shipping addresses.',
      'Date of birth, if voluntarily provided.',
      'Other contact information.',
    ] },
    { sub: 'B. Fashion and Lifestyle Preferences' },
    { list: [
      'Clothing and footwear sizes.',
      'Body measurements voluntarily provided.',
      'Preferred designers, brands, and retailers.',
      'Personal style preferences.',
      'Wardrobe requirements and shopping preferences.',
      'Budget and spending preferences.',
      'Photographs voluntarily provided for styling or fashion consultation purposes.',
      'Special requests relating to wardrobe, events, or personal shopping.',
    ] },
    { sub: 'C. Transaction and Payment Information' },
    { list: [
      'Services requested and purchased.',
      'Purchase history.',
      'Order details.',
      'Billing information.',
      'Payment status and transaction records.',
    ] },
    { text: 'Payments may be processed through independent third-party payment processors. We generally do not store complete credit or debit card numbers or security codes on our own systems.' },
    { sub: 'D. Website and Technical Information' },
    { text: 'When you access our website, we may automatically collect:' },
    { list: [
      'Internet Protocol (IP) address.',
      'Browser and device information.',
      'Operating system.',
      'Website usage information.',
      'Pages visited and time spent on our website.',
      'Referral sources.',
      'Cookies and similar tracking technologies.',
    ] },
    { sub: 'E. Communications' },
    { text: 'We may retain information contained in emails, text messages, website inquiries, consultation requests, and other communications between you and our Company.' },
  ] },
  { h: '2. HOW WE USE YOUR INFORMATION', blocks: [
    { text: 'We collect and use personal information for legitimate business purposes, including:' },
    { list: [
      'Providing personal styling and fashion concierge services.',
      'Understanding your fashion preferences and individual requirements.',
      'Sourcing clothing, footwear, accessories, and designer merchandise.',
      'Identifying suitable products and shopping opportunities.',
      'Processing orders and coordinating purchases.',
      'Arranging shipping, delivery, exchanges, and returns.',
      'Communicating regarding appointments, consultations, and services.',
      'Processing payments and maintaining transaction records.',
      'Providing customer support.',
      'Improving our website, services, and customer experience.',
      'Sending promotional materials, newsletters, and special offers where permitted.',
      'Preventing fraud, unauthorized transactions, and misuse of our services.',
      'Complying with applicable legal and regulatory obligations.',
    ] },
  ] },
  { h: '3. SHARING AND DISCLOSURE OF INFORMATION', blocks: [
    { text: 'We do not sell your personal information for monetary consideration.' },
    { text: 'We may disclose personal information when reasonably necessary to provide our services or operate our business, including to:' },
    { sub: 'A. Service Providers' },
    { text: 'Third-party companies that provide:' },
    { list: [
      'Payment processing.',
      'Website hosting.',
      'Customer relationship management.',
      'Email and communication services.',
      'Shipping and delivery.',
      'Scheduling and appointment management.',
      'Website analytics and technical support.',
    ] },
    { sub: 'B. Retailers, Designers, and Vendors' },
    { text: 'When you authorize us to source or purchase merchandise, we may share relevant information with retailers, designers, boutiques, suppliers, or other vendors to fulfill your request.' },
    { sub: 'C. Professional and Legal Advisors' },
    { text: 'We may disclose information to attorneys, accountants, insurers, and other professional advisors when reasonably necessary for business operations or legal compliance.' },
    { sub: 'D. Legal Requirements' },
    { text: 'We may disclose information where required by law, court order, governmental request, or to protect our legal rights, property, business, or customers.' },
    { text: 'We do not authorize third parties receiving personal information to use it for unrelated purposes beyond the services they are engaged to provide, subject to applicable law.' },
  ] },
  { h: '4. COOKIES AND TRACKING TECHNOLOGIES', blocks: [
    { text: 'Our website may use cookies, pixels, analytics tools, and similar technologies to:' },
    { list: [
      'Improve website functionality.',
      'Understand visitor behavior.',
      'Remember preferences.',
      'Analyze website traffic.',
      'Improve marketing and advertising performance.',
    ] },
    { text: 'You may adjust your browser settings to restrict or disable cookies. Certain website features may not function properly if cookies are disabled.' },
    { text: 'Where legally required, we will obtain appropriate consent for non-essential tracking technologies.' },
    { text: 'If our website uses third-party advertising or analytics technologies that constitute the sale or sharing of personal information under applicable California law, we will provide the legally required disclosures and opt-out mechanisms.' },
  ] },
  { h: '5. CALIFORNIA PRIVACY RIGHTS', blocks: [
    { text: 'California residents may have certain rights under the California Consumer Privacy Act, as amended by the California Privacy Rights Act ("CCPA"), where applicable.' },
    { text: 'These rights may include:' },
    { list: [
      'Right to Know: Request information about the categories and specific pieces of personal information we collect, use, and disclose.',
      'Right to Delete: Request deletion of personal information, subject to applicable legal exceptions.',
      'Right to Correct: Request correction of inaccurate personal information.',
      'Right to Opt Out: Direct a business not to sell or share personal information, where applicable.',
      'Right to Limit: Request limitations on certain uses or disclosures of sensitive personal information, where applicable.',
      'Right to Non-Discrimination: Exercise applicable privacy rights without unlawful discrimination.',
    ] },
    { text: 'To submit a privacy request, contact:' },
    { lines: [`Email: ${CONTACT_EMAIL}`, 'Subject Line: California Privacy Request'] },
    { text: 'We may take reasonable steps to verify your identity before processing certain requests.' },
    { text: 'We will respond within the timeframes required by applicable law.' },
    { text: 'Where applicable, we recognize legally required opt-out preference signals, including Global Privacy Control (GPC).' },
  ] },
  { h: '6. INFORMATION SECURITY', blocks: [
    { text: 'We implement reasonable administrative, technical, and physical safeguards designed to protect personal information against unauthorized access, disclosure, alteration, and destruction.' },
    { text: 'However, no method of electronic transmission or storage is completely secure. Accordingly, we cannot guarantee absolute security of information transmitted through the internet.' },
  ] },
  { h: '7. DATA RETENTION', blocks: [
    { text: 'We retain personal information only for as long as reasonably necessary to:' },
    { list: [
      'Provide requested services.',
      'Maintain customer and transaction records.',
      'Resolve disputes.',
      'Enforce agreements.',
      'Satisfy accounting, tax, and legal requirements.',
      'Protect our legitimate business interests.',
    ] },
    { text: 'Retention periods may vary depending on the nature of the information and the purpose for which it was collected.' },
  ] },
  { h: '8. THIRD-PARTY WEBSITES', blocks: [
    { text: 'Our website may contain links to third-party websites, including designer brands, retailers, payment providers, and shipping companies.' },
    { text: 'We are not responsible for the privacy practices, security, content, or policies of third-party websites. Your interactions with those websites are governed by their respective terms and privacy policies.' },
  ] },
  { h: '9. CHILDREN\'S PRIVACY', blocks: [
    { text: 'Our services and website are intended for individuals who are at least 18 years old.' },
    { text: 'We do not knowingly collect personal information directly from children under 13. If we become aware that we have collected such information without appropriate authorization, we will take reasonable steps to delete it as required by law.' },
  ] },
  { h: '10. MARKETING COMMUNICATIONS', blocks: [
    { text: 'You may receive promotional emails or communications from us if you have subscribed, requested information, or otherwise consented where required.' },
    { text: 'You may unsubscribe from promotional emails at any time by using the unsubscribe link included in the communication.' },
    { text: 'Even if you opt out of promotional communications, we may continue sending transactional or service-related communications, including order confirmations and appointment notifications.' },
  ] },
  { h: '11. CHANGES TO THIS PRIVACY POLICY', blocks: [
    { text: 'We reserve the right to modify or update this Privacy Policy at any time to reflect changes in our business practices, website functionality, or applicable laws.' },
    { text: 'Any revisions will be posted on this page with an updated effective date.' },
  ] },
  { h: '12. CONTACT INFORMATION', blocks: [
    { text: 'For questions, concerns, or requests regarding this Privacy Policy, please contact:' },
    { lines: [`${LEGAL_NAME}`, `${BRAND_NAME}`, 'California, United States', `Email: ${CONTACT_EMAIL}`, `Website: ${WEBSITE_URL}`] },
  ] },
]

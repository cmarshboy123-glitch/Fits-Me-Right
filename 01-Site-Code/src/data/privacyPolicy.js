// The formal privacy policy shown at the top of the Privacy page, above the description of how the site works
// today (legalPages.js). It follows the 12 sections of the owner's draft of December 25, 2026, with the parts that
// did not match the site (payments, orders, analytics, marketing emails) rewritten to what the site really does.
// If the site changes, update this file and legalPages.js in the same change.
// Change POLICY_UPDATED whenever the policy text changes. No street address is shown, at the owner's request (December 2026).

export const LEGAL_NAME = 'Charmane Marshall'
export const BUSINESS_TYPE = 'a sole proprietor'
export const POLICY_EFFECTIVE = 'December 26, 2026'
export const POLICY_UPDATED = 'December 26, 2026'
const BRAND_NAME = 'Fits Me Right'
const WEBSITE_URL = 'fitsmeright.com'
const CONTACT_EMAIL = 'hello@fitsmeright.com'

export const policySections = [
  { h: '', blocks: [
    { text: `${LEGAL_NAME}, ${BUSINESS_TYPE}, doing business as ${BRAND_NAME} ("Company," "we," "us," or "our"), respects your privacy and is committed to protecting the personal information of the visitors, account holders, and stylists who use our website.` },
    { text: 'This Privacy Policy explains how we collect, use, disclose, store, and protect personal information when you visit our website, create an account, ask a stylist for help, communicate with us, or otherwise interact with our business.' },
    { text: 'We help you find clothing sold by other stores. We do not sell products, take orders, or process payments.' },
    { text: 'By accessing our website or using our services, you acknowledge that you have read this Privacy Policy.' },
  ] },
  { h: '1. INFORMATION WE COLLECT', blocks: [
    { text: 'You can use our website without an account. Depending on the features you choose to use, we may collect the following categories of personal information:' },
    { sub: 'A. Account Information' },
    { list: [
      'Email address.',
      'A scrambled form (hash) of your password. We never store the password itself.',
      'Records of the devices you are signed in on and of password reset links you request.',
    ] },
    { sub: 'B. Fashion and Lifestyle Preferences' },
    { list: [
      'If you have an account: your wishlist and your Look Book, including the looks, purchases, sizes, prices, ratings, and notes you type into it.',
      'If you ask a stylist for help: the request you write, including the name you want to be called and anything you choose to add about your body type, sizes, likes and dislikes, budget, and occasion.',
      'The notes a stylist writes to you.',
      'If you apply as a stylist: the profile you write, including your name, introduction, specialties, location, website, and pricing note.',
    ] },
    { sub: 'C. Transaction and Payment Information' },
    { text: 'We do not collect any. Purchases happen on the store’s own website, and we never see your card details. The purchases in your Look Book are only what you choose to record there yourself.' },
    { sub: 'D. Website and Technical Information' },
    { text: 'When you access our website, the companies that host it automatically receive:' },
    { list: [
      'Internet Protocol (IP) address.',
      'Browser and device information.',
      'The page or file requested.',
    ] },
    { text: 'If you run a search that needs live web results, our server also receives the words you typed. We do not attach your name or account to them.' },
    { sub: 'E. Communications' },
    { text: 'We may retain emails and other messages you send us.' },
  ] },
  { h: '2. HOW WE USE YOUR INFORMATION', blocks: [
    { text: 'We use personal information for legitimate business purposes, including:' },
    { list: [
      'Providing your account and keeping your Look Book and wishlist available on your devices.',
      'Passing your request to the stylist you choose, and their notes back to you.',
      'Reviewing stylist applications and showing approved stylist profiles.',
      'Finding products that match a live web search.',
      'Sending service emails, such as password reset links and updates about consultations.',
      'Answering your questions.',
      'Preventing fraud, password guessing, and misuse of our website.',
      'Complying with applicable legal and regulatory obligations.',
    ] },
  ] },
  { h: '3. SHARING AND DISCLOSURE OF INFORMATION', blocks: [
    { text: 'We do not sell or rent your personal information.' },
    { text: 'We may disclose personal information when reasonably necessary to provide our services or operate our business, including to:' },
    { sub: 'A. Service Providers' },
    { text: 'Third-party companies that provide:' },
    { list: [
      'Website, server, and database hosting.',
      'Email delivery.',
      'Live web search results, which receive the words you searched for.',
    ] },
    { sub: 'B. Stylists' },
    { text: 'If you ask a stylist for help, that stylist can read your request. If they accept, they can also see the looks, purchases, and wishlist in your Look Book until the consultation ends or you stop sharing. We never show them your email address. Stylists are independent, and we ask them not to copy or keep your details elsewhere.' },
    { sub: 'C. Retailers' },
    { text: 'We do not send retailers your account information. Product photos load from retailers’ own servers, and your shopping bag, wishlist, recently viewed list, and shared-piece pages may check prices, sizes, and stock with them, so they can see your IP address and browser. When you click through to a store, that store’s own privacy policy applies.' },
    { sub: 'D. Professional and Legal Advisors' },
    { text: 'We may disclose information to attorneys, accountants, insurers, and other professional advisors when reasonably necessary for business operations or legal compliance.' },
    { sub: 'E. Legal Requirements' },
    { text: 'We may disclose information where required by law, court order, governmental request, or to protect our legal rights, property, business, or customers.' },
  ] },
  { h: '4. COOKIES AND TRACKING TECHNOLOGIES', blocks: [
    { text: 'Our website uses browser storage, which is similar to cookies, to:' },
    { list: [
      'Keep your wishlist, shopping bag, recently viewed pieces, Look Book, and style profiles on your device.',
      'Keep you signed in, if you have an account.',
      'Remember your cookie choice.',
    ] },
    { text: 'We do not use analytics tools, tracking pixels, or advertising cookies today. Analytics, advertising, and affiliate cookies stay off unless you allow them.' },
    { text: 'You can change your choice at any time with “Cookie settings” at the bottom of every page. You can also clear or block storage in your browser settings, but certain website features may then not function properly.' },
  ] },
  { h: '5. CALIFORNIA PRIVACY RIGHTS', blocks: [
    { text: 'California residents may have certain rights under the California Consumer Privacy Act, as amended by the California Privacy Rights Act ("CCPA"), where applicable.' },
    { text: 'These rights may include:' },
    { list: [
      'Right to Know: Request information about the categories and specific pieces of personal information we collect, use, and disclose.',
      'Right to Delete: Request deletion of personal information, subject to applicable legal exceptions.',
      'Right to Correct: Request correction of inaccurate personal information.',
      'Right to Opt Out: Direct a business not to sell or share personal information, where applicable.',
      'Right to Limit: Request limitations on certain uses or disclosures of sensitive personal information, where applicable.',
      'Right to Non-Discrimination: Exercise applicable privacy rights without unlawful discrimination.',
    ] },
    { text: 'To submit a privacy request, contact:' },
    { lines: [`Email: ${CONTACT_EMAIL}`, 'Subject Line: California Privacy Request'] },
    { text: 'We may take reasonable steps to verify your identity before processing certain requests.' },
    { text: 'We will respond within the timeframes required by applicable law.' },
  ] },
  { h: '6. INFORMATION SECURITY', blocks: [
    { text: 'We implement reasonable safeguards designed to protect personal information against unauthorized access, disclosure, alteration, and destruction.' },
    { text: 'However, no method of electronic transmission or storage is completely secure. Accordingly, we cannot guarantee absolute security of information transmitted through the internet.' },
  ] },
  { h: '7. DATA RETENTION', blocks: [
    { text: 'We keep account information, including your Look Book, wishlist, and consultations, until you delete your account. You can do that yourself from your account page, and it removes them from our database straight away. Database backups held by our hosting provider expire on their own schedule.' },
    { text: 'We may keep emails and other records for as long as reasonably necessary to answer you, resolve disputes, and meet legal requirements.' },
  ] },
  { h: '8. THIRD-PARTY WEBSITES', blocks: [
    { text: 'Our website contains links to third-party websites, including designer brands and retailers.' },
    { text: 'We are not responsible for the privacy practices, security, content, or policies of third-party websites. Your interactions with those websites are governed by their respective terms and privacy policies.' },
  ] },
  { h: '9. CHILDREN\'S PRIVACY', blocks: [
    { text: 'Our services and website are intended for individuals who are at least 18 years old.' },
    { text: 'We do not knowingly collect personal information directly from children under 13. If we become aware that we have collected such information without appropriate authorization, we will take reasonable steps to delete it as required by law.' },
  ] },
  { h: '10. MARKETING COMMUNICATIONS', blocks: [
    { text: 'We do not send marketing emails. We send only service emails, such as password reset links and updates about consultations.' },
  ] },
  { h: '11. CHANGES TO THIS PRIVACY POLICY', blocks: [
    { text: 'We reserve the right to modify or update this Privacy Policy at any time to reflect changes in our business practices, website functionality, or applicable laws.' },
    { text: 'Any revisions will be posted on this page with an updated effective date.' },
  ] },
  { h: '12. CONTACT INFORMATION', blocks: [
    { text: 'For questions, concerns, or requests regarding this Privacy Policy, please contact:' },
    { lines: [LEGAL_NAME, BRAND_NAME, 'California, United States', `Email: ${CONTACT_EMAIL}`, `Website: ${WEBSITE_URL}`] },
  ] },
]

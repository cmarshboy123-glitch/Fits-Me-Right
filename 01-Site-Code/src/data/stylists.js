// Words and choices for the stylist pages. The server (03-Server-Code/src/routes/stylists.js) checks the same
// lists, so change both together. Body types are the Fit Guide's.
import { fitGuide } from './fitGuide'

export const SPECIALTIES = ['Everyday wardrobe', 'Workwear', 'Weddings & events', 'Black tie', 'Capsule wardrobe', 'Plus size', 'Petite', 'Tall', 'Menswear', 'Tailoring', 'Thrift & vintage', 'Styling on a budget', 'Travel packing']
export const BODY_TYPES = { Women: fitGuide.Women.map((entry) => entry.type), Men: fitGuide.Men.map((entry) => entry.type) }
export const DRESSES = ['Women', 'Men']
export const BUDGETS = [['', 'No set budget'], ['budget', 'Under $60 a piece'], ['treat', '$60 to $179 a piece'], ['splurge', '$180 and up']]
export const budgetLabel = (value) => BUDGETS.find(([key]) => key === value)?.[1] || ''

export const PROFILE_STATUS = {
  pending: ['Waiting for review', 'Thanks for applying. Your profile is hidden from shoppers until we’ve read it, usually within a few days. We’ll email you when it’s live.'],
  approved: ['Live', 'Your profile is listed on the stylists page and shoppers can ask you for help.'],
  paused: ['Paused', 'Your profile is hidden from shoppers for now. Write to us if you have questions.'],
  declined: ['Not listed', 'We weren’t able to list your profile. You can edit it below and send it again.'],
}

export const CONSULTATION_STATUS = {
  requested: 'Waiting for a reply',
  active: 'Active: Look Book shared',
  declined: 'Declined',
  ended: 'Ended',
}

export const ENDED_BY = { shopper: 'by the shopper', stylist: 'by the stylist', owner: 'by Fits Me Right' }

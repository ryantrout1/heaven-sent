// The two text boxes, exactly as the phone companies are told them, and as the engine keeps them with the client's yes.
// The Privacy and Terms pages say the same. Changing one of these means telling the phone companies.
import { BUSINESS_NAME } from '../site.mjs';

const STOP = 'Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.';

/** About their own visits: how to prepare, a reminder, a change, aftercare, and how it went. */
export const VISIT_TEXTS = `Text me about my visits with ${BUSINESS_NAME}: confirmations, how to prepare, reminders, aftercare and a request to review my visit. ${STOP}`;

/** Open times and specials, apart from the first, never needed to book. */
export const OFFER_TEXTS = `Also text me now and then about open times and specials at ${BUSINESS_NAME}. Consent is not a condition of purchase. ${STOP}`;

export const TEXT_NOTE = 'Both are optional, and you can book without them. Your mobile number and your yes to texts are never sold or shared with anyone for marketing.';

import { hasFarePromo } from '../lib/fares.ts'

const PROMO_FARES =
  "Fares are 50% off for travel until 18 January 2027. For the full Lagos to Ibadan run, that makes First Class ₦6,500, Business Class ₦3,250 and Standard Class ₦1,800 for an adult. The regular fares are ₦13,000, ₦6,500 and ₦3,600. Shorter journeys cost less. The NRC payment page shows the final price."

/** Mirrored into FAQPage schema, which requires the answers stay visible. */
export const getFaq = (date: string) => [
  {
    q: "How far in advance can I book the Lagos-Ibadan train?",
    a: "About three days. The NRC site opens booking on a rolling window, and in practice you can book today and roughly the next two days. Schedules for later dates are visible on the timetable, but those dates are not yet open for booking, which is why searching further ahead shows no seats.",
  },
  {
    q: "How much is a Lagos to Ibadan train ticket?",
    a: hasFarePromo(date) ? PROMO_FARES : "For the full Lagos to Ibadan run, First Class is ₦13,000, Business Class ₦6,500 and Standard Class ₦3,600 for an adult. Shorter journeys cost less: Abeokuta to Ibadan is ₦6,000, ₦3,000 and ₦2,000. Children pay less in Standard only.",
  },
  {
    q: "How long does the Lagos to Ibadan train take?",
    a: "About 2 hours 30 minutes end to end, between Mobolaji Johnson Station in Ebute Metta and Obafemi Awolowo Station in Moniya, calling at up to nine stations.",
  },
  {
    q: "Why are tickets always sold out?",
    a: "A date only becomes bookable when it enters the rolling three-day window, and popular services are taken within hours of opening. Tickets cannot be cancelled after payment, but NRC sometimes releases more seats for a date that has sold out. The best way to get one is to be there the moment your date opens, or to set an alert in case more seats are released.",
  },
  {
    q: "Is this the official NRC booking site?",
    a: "No. This is an independent tool that watches the official Nigerian Railway Corporation site and emails you when seats appear. All bookings happen on nrc.gsds.ng.",
  },
]

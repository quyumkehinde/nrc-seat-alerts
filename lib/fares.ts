/**
 * Government-approved festive discount. NRC's API has kept returning regular
 * fares while it runs, so the cut is applied here, by travel date.
 *
 * Only fares listed as regular are halved: if NRC starts returning discounted
 * fares itself, they pass through untouched instead of being halved twice.
 */
export const FARE_PROMO = {
  from: '2026-12-17',
  until: '2027-01-18',
  multiplier: 0.5,
  regularFares: {
    'First Class': [13000, 9000, 6000],
    'Business Class': [6500, 4500, 3000],
    'Standard Class': [3600, 3000, 2000],
  } as Record<string, number[]>,
}

export const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export const hasFarePromo = (travelDate: string): boolean =>
  travelDate >= FARE_PROMO.from && travelDate <= FARE_PROMO.until

/** What a passenger should pay on that date, given the fare NRC returned. */
export const fareOn = (
  listed: number,
  coachClass: string,
  travelDate: string
): number =>
  hasFarePromo(travelDate) &&
  FARE_PROMO.regularFares[coachClass]?.includes(listed)
    ? listed * FARE_PROMO.multiplier
    : listed

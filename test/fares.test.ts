import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FARE_PROMO, fareOn } from '../lib/fares.ts'

const standard = (date: string) => fareOn(3600, 'Standard Class', date)

test('festive discount covers its first and last day only', () => {
  assert.equal(standard('2026-12-16'), 3600)
  assert.equal(standard('2026-12-17'), 1800)
  assert.equal(standard('2027-01-18'), 1800)
  assert.equal(standard('2027-01-19'), 3600)
})

test('a fare NRC has already discounted is not halved again', () => {
  for (const [coachClass, fares] of Object.entries(FARE_PROMO.regularFares)) {
    for (const fare of fares) {
      const once = fareOn(fare, coachClass, '2026-12-25')
      assert.equal(once, fare / 2)
      assert.equal(fareOn(once, coachClass, '2026-12-25'), once)
    }
  }
})

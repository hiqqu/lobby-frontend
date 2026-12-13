import { describe, it, expect } from 'vitest'
import { toMinutes, formatMinutes, mergeRanges, findFreeRanges } from '@/utils/time'

describe('toMinutes', () => {
  it('Testet die toMinutes Funktion, ob Uhrzeiten akkurat in Minuten umgerechnet werden: 08:30', () => {
    expect(toMinutes('08:30')).toBe(510)
  })
  it('Testet die toMinutes Funktion, ob Uhrzeiten akkurat in Minuten umgerechnet werden: 00:00', () => {
    expect(toMinutes('00:00')).toBe(0)
  })
})

describe('formatMinutes', () => {
  it('Testet die formatMinutes Funktion, ob Minuten akkurat in Uhrzeiten umgerechnet werden: 08:30', () => {
    expect(formatMinutes(510)).toBe('08:30')
  })

  it('Testet die formatMinutes Funktion, ob Minuten akkurat in Uhrzeiten umgerechnet werden: 00:00', () => {
    expect(formatMinutes(0)).toBe('00:00')
  })
})

describe('mergeRanges', () => {
  it('Testet die mergeRanges Funktion, ob überlappende Zeitblöcke zu einem Block verschmolzen werden', () => {
    expect(
      mergeRanges([
        { start: 480, end: 840 },
        { start: 780, end: 960 },
      ]),
    ).toEqual([{ start: 480, end: 960 }])
  })

  it('Testet die mergeRanges Funktion, ob unsortierte und getrennte Zeitblöcke sortiert und getrennt bleiben', () => {
    expect(
      mergeRanges([
        { start: 840, end: 960 },
        { start: 480, end: 600 },
      ]),
    ).toEqual([
      { start: 480, end: 600 },
      { start: 840, end: 960 },
    ])
  })

  it('Testet die mergeRanges Funktion beim Randfall eines leeren Arrays', () => {
    expect(mergeRanges([])).toEqual([])
  })
})

describe('findFreeRanges', () => {
  it('Testet die findFreeRanges Funktion, ob freie Zeitslots vor und nach einem belegten Block gefunden werden', () => {
    expect(findFreeRanges([{ start: 600, end: 720 }], 480, 1320, 120)).toEqual([{ start: 480, end: 600 }, { start: 720, end: 1320 }])
  })

  it('Testet die findFreeRanges Funktion, ob zu kurze Lücken unterhalb der Mindestdauer ignoriert werden', () => {
    expect(findFreeRanges([{ start: 540, end: 1320 }], 480, 1320, 120)).toEqual([])
  })
})

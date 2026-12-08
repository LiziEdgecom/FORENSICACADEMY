import { describe, expect, it } from 'vitest'
import { initialRoadmap } from './data'

describe('initial study roadmap', () => {
  it('starts with the requested forensic-first focus', () => {
    expect(initialRoadmap[0].title).toBe('Computer Forensics')
    expect(initialRoadmap[0].lessons[0].status).toBe('in-progress')
  })

  it('includes all 22 requested study areas', () => {
    expect(initialRoadmap).toHaveLength(22)
    expect(initialRoadmap.some(section => section.title === 'SOC & Security Operations')).toBe(true)
  })

  it('uses unique ids and valid durations for every lesson', () => {
    const lessons = initialRoadmap.flatMap(section => section.lessons)
    expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(lessons.length)
    expect(lessons.every(lesson => lesson.minutes > 0)).toBe(true)
  })
})

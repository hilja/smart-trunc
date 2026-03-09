/**
 * Truncates a string to a certain length and slap "…" at the end if truncation
 * happened. Takes a number or a options object as the second param.
 */
export function trunc(
  string: string,
  opts: { length: number; omission: string } | number
): string {
  string = string.trim()
  const length = typeof opts === 'number' ? opts : opts.length
  const omission = typeof opts === 'number' ? '…' : opts.omission

  return (
    string.slice(0, length).trim() + (length < string.length ? omission : '')
  )
}

export function smartTrunc(
  string: string,
  {
    length,
    omission = '…',
    pos = 'end',
    trim = true,
  }: {
    length: number
    omission?: string
    pos?: number | 'mid' | 'end' | 'start'
    trim?: boolean
  }
) {
  omission = length < string.length ? omission : ''

  const trimFn = (str: string) => (trim ? str.trim() : str)
  string = trimFn(string)

  if (string.length <= length) return string

  if (pos === 'start') {
    return omission + trimFn(string.substring(length))
  }

  if (typeof pos === 'number') {
    const first = string.slice(0, pos)
    const rest = string.slice(pos, string.length)
    return (
      trimFn(first) + omission + trimFn(rest.substring(length - first.length))
    )
  }

  if (pos === 'mid') {
    const half = Math.round(length / 2)
    const first = string.slice(0, half)
    const rest = string.slice(half, string.length)
    return trimFn(first) + omission + trimFn(rest.substring(rest.length - half))
  }

  // If none of the options match then it’s a normal truncation
  return trunc(string, { length, omission })
}

if (import.meta.vitest) {
  describe('trunc', () => {
    it('should truncated string from the end with ellipses', () => {
      expect(trunc('123456', 3)).toBe('123…')
    })

    it('should truncated a string with ellipses if opts object given', () => {
      expect(trunc('123456', { length: 3, omission: '…' })).toBe('123…')
    })

    it('should truncated a string with custom omission character', () => {
      expect(trunc('123456', { length: 3, omission: '-' })).toBe('123-')
    })

    it('should return a string without ellipses if string length is less than or same as the truncate amount', () => {
      expect(trunc('123', 3)).toBe('123')
      expect(trunc('123', 100)).toBe('123')
      expect(trunc('123', { length: 3, omission: '…' })).toBe('123')
      expect(trunc('123', { length: 100, omission: '…' })).toBe('123')
    })
  })

  describe('smartTrunc', () => {
    const str = 'No fate but what we make' // 24

    it('should return a string without ellipses if string length is less than or same as the truncate amount', () => {
      expect(smartTrunc('123', { length: 3 })).toBe('123')
      expect(smartTrunc('123', { length: 4 })).toBe('123')
    })

    it('should truncate word from the end', () => {
      expect(smartTrunc(str, { length: 13 })).toBe('No fate but w…')
    })

    it('should truncate word from the given index', () => {
      expect(smartTrunc(str, { length: 18, pos: 8 })).toBe('No fate…e make')
    })

    it('should truncate word from the middle', () => {
      expect(smartTrunc(str, { length: 16, pos: 'mid' })).toBe(
        'No fate…we make'
      )
    })

    it('should not trim', () => {
      expect(smartTrunc(str, { length: 16, pos: 'mid', trim: false })).toBe(
        'No fate … we make'
      )
    })

    it('should truncate from the beginning', () => {
      expect(smartTrunc(str, { length: 8, pos: 'start' })).toBe(
        '…but what we make'
      )
    })

    it('should use custom omission string', () => {
      expect(smartTrunc(str, { length: 8, omission: '-' })).toBe('No fate-')
    })
  })
}

import { describe, expect, test }  from '@jest/globals'
import convert, {
  parseHeader1,
  updateRecordInfoWithHeader2,
  parseRecordLine
} from '../src/convert'


describe('simple test', () => {
    
  const vmstatOut = `procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0      0 61687568 279624 1501644 0    0     2     4  146    0  0  0 100 0  0  0
 0  0      0 62290228 309568 1501692 0    0     2     4  145    0  0  0 100 0  0  0`

  const vmstatLines = vmstatOut.split("\n")


  test('parse header', () => {
    const items = parseHeader1(vmstatLines[0]) 
    expect(items.length).toEqual(6)
    expect(items.map(item => item.name)).toEqual(
      expect.arrayContaining([
      'procs', 'memory', 'swap', 'io', 'system', 'cpu']))
  })
  test('parse header 2', () => {
    const recInfoItems = parseHeader1(vmstatLines[0]) 
    updateRecordInfoWithHeader2(recInfoItems, vmstatLines[1])

    const subItems = [
      ['r', 'b'],
      ['swpd', 'free', 'buff', 'cache'],
      ['si', 'so'],
      ['bo', 'bi'],
      ['in', 'cs'],
      ['us', 'sy', 'id', 'wa', 'gu']
    ]

    recInfoItems.forEach((recInfoItem, idx) => {
      expect(recInfoItem.subItems.map(item => item.name)).toEqual(
        expect.arrayContaining(subItems[idx]))
    })
  })
  test('parse record line', () => {
    const recInfoItems = parseHeader1(vmstatLines[0]) 
    updateRecordInfoWithHeader2(recInfoItems, vmstatLines[1])
    const recValues = parseRecordLine(recInfoItems, vmstatLines[2])
    const expectedValues = [
      [0, 0],
      [0, 61687568, 279624, 1501644],
      [0, 0],
      [2, 4],
      [146, 0],
      [0, 0, 100, 0, 0, 0]
    ]
    expect(recValues).toEqual(expectedValues)
  })
  test('parse output', () => {
    const expected = [
      {
        category: 'procs',
        name: 'r',
        value: 0
      },
      {
        category: 'procs',
        name: 'b',
        value: 0
      },
      { 
        category: 'memory',
        name: 'swpd',
        value: 0
      },
      {
        category: 'memory',
        name: 'free',
        value: 61687568
      },
      {
        category: 'memory',
        name: 'buff',
        value: 279624
      },
      {
        category: 'memory',
        name: 'cache',
        value: 1501644 
      },
      {
        category: 'swap',
        name: 'si',
        value: 0
      },
      {
        category: 'swap',
        name: 'so',
        value: 0
      },
      {
        category: 'io',
        name: 'bi',
        value: 2
      },
      {
        category: 'io',
        name: 'bo',
        value: 4 
      },
      {
        category: 'system',
        name: 'in',
        value: 146
      },
      {
        category: 'system',
        name: 'cs',
        value: 0
      },
      {
        category: 'cpu',
        name: 'us',
        value: 0
      },
      {
        category: 'cpu',
        name: 'sy',
        value: 0
      },
      {
        category: 'cpu',
        name: 'id',
        value: 100
      },
      {
        category: 'cpu',
        name: 'wa',
        value: 0
      },
      {
        category: 'cpu',
        name: 'st',
        value: 0
      },
      {
        category: 'cpu',
        name: 'gu',
        value: 0
      }
    ]
    const converted = convert(vmstatOut)
    expect(converted.average).toEqual(expected)
  })
})

// vi: se ts=2 sw=2 et:

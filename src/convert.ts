
/**
 * vmstat single record
 */
export type VmstatItem = {
  /**
   * proc, memory, swap, io, system or cpu
   */
  category: string 
  /**
   * r, b, swapd, free, buff, cache, si, so, bi, bo, in, cs, us, sy, id, wa...
   * name
   */
  name: string

  /**
   * value
   */
  value: number
}


export type VmstatResponse = {
 
  /**
   * average vmstat result
   */
  average: VmstatItem[]
  
  /**
   * vmstats lines
   */
  stats: VmstatItem[][]
}

/**
 * each item meta infomation
 */
export type ItemInfo = {
  /**
   * item meta name
   */
  name: string

  /**
   * character counts
   */
  width: number
}

/**
 * each item meta infomation
 */
export type RecordInfo = {

  /**
   * item meta name
   */
  name: string

  /**
   * character counts
   */
  width: number

  /**
   * sub items
   */
  subItems: ItemInfo[]
}


/**
 * parse 1st header line 
 */
export function parseHeader1(headerLine: string): RecordInfo[] {
  const result = []

  const namePattern = /-*(\w+)-*/
  headerLine.split(' ').forEach((elem) => {
    const matches = elem.match(namePattern)
    if (matches) {
      result.push({
        name: matches[1],
        width: elem.length,
        subItems: [] 
      }) 
    }
  })
  return result
}

/**
 * parse 2nd header line 
 */
export function updateRecordInfoWithHeader2(
  recInfo: RecordInfo[],
  line: string): RecordInfo[] {

  const subItemStr = splitWithRecordInfo(recInfo, line)

  for (let idx = 0;
       idx < Math.min(subItemStr.length, recInfo.length); idx++) {
    recInfo[idx].subItems = parseSubItem(subItemStr[idx])
  }
  return recInfo 
}




/**
 * parse subitem
 */
export function parseSubItem(line: string): ItemInfo[] {
  const result: ItemInfo[] = [] 

  const regEx = /\s*(\w+)/g
  do {
    const match = regEx.exec(line)
    if (match) {
      result.push({
        name: match[1],
        width: match[0].length
      })
    } else {
      break
    }
  } while(true)
  return result
}


/**
 * split with item info
 */
export function splitWithItemInfo(
  itemInfo : ItemInfo[],
  statLine: string): string[] {
  const result: string[]  = []
  let startIdx = 0
  for (let idx = 0; idx < itemInfo.length; idx++) {
    const endIdx = startIdx + itemInfo[idx].width 
    if (endIdx <= statLine.length) {
      result.push(statLine.slice(startIdx, endIdx))
    } else {
      break
    }
    startIdx = endIdx
  }
  return result
}

/**
 * split with record info
 */
export function splitWithRecordInfo(
  itemInfo : RecordInfo[],
  statLine: string): string[] {
  const result: string[]  = []
  let startIdx = 0
  for (let idx = 0; idx < itemInfo.length; idx++) {
    const endIdx = startIdx + itemInfo[idx].width 
    if (endIdx <= statLine.length) {
      result.push(statLine.slice(startIdx, endIdx))
    } else {
      break
    }
    startIdx = endIdx + 1
  }
  return result
}

/**
 * parse record line
 */
export function
parseRecordLine(
  headerInfo: RecordInfo[],
  recordLine: string): number[][] {
  const result: number[][] = []
  const recordItems = recordLine.trim().split(/\s+/)
  let recIdx = 0
  headerInfo.forEach(headerItem => {
    result.push(
      recordItems.slice(
        recIdx, recIdx + headerItem.subItems.length).map(
          recItem => parseInt(recItem)))
  
    recIdx += headerItem.subItems.length
  })
  return result
}


/**
 * convert numbers to VmstatItem array
 */
export function valuesToVmstatInfo(
  headerInfo: RecordInfo[],
  values: number[][]): VmstatItem[] {

  const result: VmstatItem[] = []

  for (let idx0 = 0;
    idx0 < Math.min(headerInfo.length, values.length); idx0++) {
    const itemValues = values[idx0]
    const headerSubItems = headerInfo[idx0].subItems 
    for (let idx1 = 0;
      idx1 < Math.min(itemValues.length, headerSubItems.length); idx1++) {
      result.push({
        category: headerInfo[idx0].name,
        name: headerSubItems[idx1].name,
        value: itemValues[idx1]
      })
    }
  } 
  return result
}



/**
 * convert vmstat output to json
 */
export default function
convert(vmstat: string) : VmstatResponse {
  const statLines = vmstat.split("\n")

  const result = {
    average: [],
    stats: []
  } 

  if (statLines.length > 0) {
    const headerInfo = parseHeader1(statLines[0])
    if (statLines.length > 1) {
      updateRecordInfoWithHeader2(headerInfo, statLines[1])
      if (statLines.length > 2) {
        const values = parseRecordLine(headerInfo, statLines[2])
        result.average = valuesToVmstatInfo(headerInfo, values)
      }
      if (statLines.length > 3) {
        statLines.slice(3).forEach(statStr => {
          result.stats.push(valuesToVmstatInfo(
            headerInfo, parseRecordLine(headerInfo, statStr)))
        })
      }
    }
  }

  return result
}


// vi: se ts=2 sw=2 et:

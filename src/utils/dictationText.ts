import { TranscriptDeduplicator } from '@/services/TranscriptDeduplicator'

export interface TextSelectionRange {
  start: number
  end: number
}

export interface DictatedContentResult {
  content: string
  caretOffset: number
}

/**
 * Splits existing editor text around the user's cursor/selection, or at the end
 * when no explicit cursor position has been set.
 */
export function splitContentForDictation(
  text: string,
  selection?: TextSelectionRange | null
): { prefix: string; suffix: string } {
  var safeText = text || ''
  if (!selection) {
    return { prefix: safeText, suffix: '' }
  }

  var clampedStart = Math.max(0, Math.min(selection.start, safeText.length))
  var clampedEnd = Math.max(0, Math.min(selection.end, safeText.length))
  var from = Math.min(clampedStart, clampedEnd)
  var to = Math.max(clampedStart, clampedEnd)

  return {
    prefix: safeText.slice(0, from),
    suffix: safeText.slice(to),
  }
}

/**
 * Composes the full editor text for an active dictation session, placing both
 * committed segments and live interim speech directly into the insertion range.
 */
export function composeDictatedText(
  prefix: string,
  committed: string,
  interim: string,
  suffix: string
): DictatedContentResult {
  var dictated = TranscriptDeduplicator.join(committed, interim)
  if (!dictated) {
    return {
      content: prefix + suffix,
      caretOffset: prefix.length,
    }
  }

  var leadingSep = !prefix || /\s$/.test(prefix) ? '' : ' '
  var trailingSep = !suffix || /^\s/.test(suffix) ? '' : ' '
  var inserted = leadingSep + dictated

  return {
    content: prefix + inserted + trailingSep + suffix,
    caretOffset: prefix.length + inserted.length,
  }
}

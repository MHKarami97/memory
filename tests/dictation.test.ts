import test from 'node:test'
import assert from 'node:assert/strict'
import { DictationSession } from '../src/services/DictationSession'
import { TranscriptDeduplicator } from '../src/services/TranscriptDeduplicator'
import { composeDictatedText, splitContentForDictation } from '../src/utils/dictationText'

class MockSpeechRecognition {
  static instances: MockSpeechRecognition[] = []
  lang = ''
  continuous = false
  interimResults = false
  maxAlternatives = 1
  onresult: ((event: any) => void) | null = null
  onerror: ((event: any) => void) | null = null
  onend: (() => void) | null = null
  stopped = false
  aborted = false

  constructor() {
    MockSpeechRecognition.instances.push(this)
  }

  start(): void {}

  stop(): void {
    this.stopped = true
  }

  abort(): void {
    this.aborted = true
  }

  emitResult(resultIndex: number, items: Array<{ transcript: string; isFinal: boolean }>): void {
    var results: any = items.map((item) => {
      var entry: any = [{ transcript: item.transcript }]
      entry.isFinal = item.isFinal
      return entry
    })
    this.onresult?.({ resultIndex, results })
  }

  emitEnd(): void {
    this.onend?.()
  }

  emitError(error: string): void {
    this.onerror?.({ error })
  }
}

test('DictationSession flushes unfinalized interim text when stopped before isFinal', () => {
  MockSpeechRecognition.instances = []
  var segments: string[] = []
  var interims: string[] = []
  var ended = false

  var session = new DictationSession(MockSpeechRecognition as any, {
    onSegment: (seg) => segments.push(seg),
    onInterim: (text) => interims.push(text),
    onEnd: () => {
      ended = true
    },
  })

  session.start()
  var rec = MockSpeechRecognition.instances[0]
  rec.emitResult(0, [{ transcript: 'امروز هوا خیلی خوب بود', isFinal: false }])
  assert.equal(interims.at(-1), 'امروز هوا خیلی خوب بود')
  assert.deepEqual(segments, [])

  session.stop()
  rec.emitEnd()

  assert.deepEqual(segments, ['امروز هوا خیلی خوب بود'])
  assert.equal(interims.at(-1), '')
  assert.equal(ended, true)
})

test('DictationSession does not duplicate interim text if browser emits isFinal after stop()', () => {
  MockSpeechRecognition.instances = []
  var segments: string[] = []

  var session = new DictationSession(MockSpeechRecognition as any, {
    onSegment: (seg) => segments.push(seg),
  })

  session.start()
  var rec = MockSpeechRecognition.instances[0]
  rec.emitResult(0, [{ transcript: 'سلام دنیا', isFinal: false }])

  session.stop()
  rec.emitResult(0, [{ transcript: 'سلام دنیا', isFinal: true }])
  rec.emitEnd()

  assert.deepEqual(segments, ['سلام دنیا'])
})

test('DictationSession flushes pending interim before auto-restart on unexpected onend', () => {
  MockSpeechRecognition.instances = []
  var segments: string[] = []

  var session = new DictationSession(MockSpeechRecognition as any, {
    onSegment: (seg) => segments.push(seg),
  })

  session.start()
  var rec = MockSpeechRecognition.instances[0]
  rec.emitResult(0, [{ transcript: 'جمله اول نیمه‌تمام', isFinal: false }])
  rec.emitEnd()

  assert.deepEqual(segments, ['جمله اول نیمه‌تمام'])
  session.stop()
})

test('DictationSession joins multiple interim results with spaces', () => {
  MockSpeechRecognition.instances = []
  var interims: string[] = []

  var session = new DictationSession(MockSpeechRecognition as any, {
    onInterim: (text) => interims.push(text),
  })

  session.start()
  var rec = MockSpeechRecognition.instances[0]
  rec.emitResult(0, [
    { transcript: 'سلام', isFinal: false },
    { transcript: 'دوست من', isFinal: false },
  ])

  assert.equal(interims.at(-1), 'سلام دوست من')
  session.stop()
  rec.emitEnd()
})

test('DictationSession flushes pending interim on fatal error', () => {
  MockSpeechRecognition.instances = []
  var segments: string[] = []
  var errors: string[] = []

  var session = new DictationSession(MockSpeechRecognition as any, {
    onSegment: (seg) => segments.push(seg),
    onError: (err) => errors.push(err),
  })

  session.start()
  var rec = MockSpeechRecognition.instances[0]
  rec.emitResult(0, [{ transcript: 'متن قبل از خطا', isFinal: false }])
  rec.emitError('audio-capture')

  assert.equal(errors.length, 1)
  assert.deepEqual(segments, ['متن قبل از خطا'])
})

test('TranscriptDeduplicator.acceptSynthetic deduplicates already committed suffix', () => {
  var dedupe = new TranscriptDeduplicator()
  assert.equal(dedupe.accept(0, 'امروز رفتم'), 'امروز رفتم')
  assert.equal(dedupe.acceptSynthetic('امروز رفتم پارک'), 'پارک')
  assert.equal(dedupe.acceptSynthetic('پارک', Date.now()), '')
})

test('composeDictatedText and splitContentForDictation insert at cursor, selection, or end', () => {
  var endSplit = splitContentForDictation('خاطره من', null)
  var endResult = composeDictatedText(endSplit.prefix, 'امروز', 'خوش گذشت', endSplit.suffix)
  assert.equal(endResult.content, 'خاطره من امروز خوش گذشت')
  assert.equal(endResult.caretOffset, 'خاطره من امروز خوش گذشت'.length)

  var midSplit = splitContentForDictation('خط اول\n\nخط سوم', { start: 7, end: 7 })
  var midResult = composeDictatedText(midSplit.prefix, 'خط دوم', '', midSplit.suffix)
  assert.equal(midResult.content, 'خط اول\nخط دوم\nخط سوم')
  assert.equal(midResult.caretOffset, 'خط اول\nخط دوم'.length)

  var selSplit = splitContentForDictation('سلام جهان من', { start: 5, end: 9 })
  var selResult = composeDictatedText(selSplit.prefix, '', 'دوست', selSplit.suffix)
  assert.equal(selResult.content, 'سلام دوست من')
  assert.equal(selResult.caretOffset, 'سلام دوست'.length)
})

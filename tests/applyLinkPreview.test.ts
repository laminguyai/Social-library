import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  applyLinkPreview,
  hintTitleForDraft,
} from '../src/lib/applyLinkPreview.ts'

const hint = 'BAZTgLVrJc'
const preview = {
  title: '阿德 (@st66_kr) • Instagram reel',
  description: '目前首爾烤豬肉第一名',
}

function draftFromHint(hintTitle: string) {
  return {
    title: hintTitleForDraft(hintTitle),
    place: '待補地點',
    area: '待補地區',
    note: '',
  }
}

describe('applyLinkPreview', () => {
  it('replaces the URL hint title after a successful OG read', () => {
    const next = applyLinkPreview(draftFromHint(hint), preview, hint)
    assert.equal(next.title, preview.title)
    assert.equal(next.note, preview.description)
  })

  it('keeps a title the user already edited', () => {
    const draft = { ...draftFromHint(hint), title: '我改過的標題' }
    const next = applyLinkPreview(draft, preview, hint)
    assert.equal(next.title, '我改過的標題')
  })
})

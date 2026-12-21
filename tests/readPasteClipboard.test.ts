import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { readPasteClipboard } from '../src/lib/readPasteClipboard.ts'

function clipboard(flavors: Record<string, string>) {
  return {
    getData(type: string) {
      return flavors[type] ?? ''
    },
  }
}

describe('readPasteClipboard', () => {
  it('reads text/plain when the paste event exposes it', () => {
    const result = readPasteClipboard(
      clipboard({ 'text/plain': ' https://www.instagram.com/share/BAZTgLVrJc ' }),
    )
    assert.deepEqual(result, {
      kind: 'text',
      text: 'https://www.instagram.com/share/BAZTgLVrJc',
    })
  })

  it('reads text/uri-list when iOS paste leaves text/plain empty', () => {
    const result = readPasteClipboard(
      clipboard({
        'text/plain': '',
        'text/uri-list': '# comment\nhttps://www.instagram.com/share/BAZTgLVrJc\n',
      }),
    )
    assert.deepEqual(result, {
      kind: 'text',
      text: 'https://www.instagram.com/share/BAZTgLVrJc',
    })
  })

  it('asks for the native insert fallback when the paste exposes no URL', () => {
    assert.deepEqual(readPasteClipboard(null), { kind: 'native-fallback' })
    assert.deepEqual(readPasteClipboard(clipboard({})), { kind: 'native-fallback' })
  })
})

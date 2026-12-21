export type ClipboardReader = {
  getData(type: string): string
}

export type PasteRead =
  | { kind: 'text'; text: string }
  | { kind: 'native-fallback' }

export function readPasteClipboard(data: ClipboardReader | null): PasteRead {
  if (!data) return { kind: 'native-fallback' }

  const plain = data.getData('text/plain')?.trim() ?? ''
  if (plain) return { kind: 'text', text: plain }

  const uriList = data.getData('text/uri-list') ?? ''
  const line = uriList
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .find((entry) => entry && !entry.startsWith('#'))
  if (line) return { kind: 'text', text: line }

  return { kind: 'native-fallback' }
}

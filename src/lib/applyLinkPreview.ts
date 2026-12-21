import type { LinkPreview } from './fetchPreview'

export type PreviewDraftFields = {
  title: string
  place: string
  area: string
  note: string
  thumb?: string
}

const AUTO_TITLES = new Set(['新收藏', 'IG 新收藏', 'Threads 新收藏'])

export function hintTitleForDraft(hintTitle: string): string {
  return hintTitle.slice(0, 40) || '新收藏'
}

export function applyLinkPreview<T extends PreviewDraftFields>(
  draft: T,
  preview: LinkPreview,
  hintTitle: string,
): T {
  const autoTitle = hintTitleForDraft(hintTitle)
  const shouldReplaceTitle =
    !draft.title.trim() ||
    draft.title === autoTitle ||
    AUTO_TITLES.has(draft.title)

  return {
    ...draft,
    title: shouldReplaceTitle && preview.title ? preview.title : draft.title,
    place:
      (draft.place === '待補地點' || !draft.place.trim()) && preview.place
        ? preview.place
        : draft.place,
    area:
      (draft.area === '待補地區' || !draft.area.trim()) && preview.area
        ? preview.area
        : draft.area,
    note: !draft.note.trim() && preview.description ? preview.description : draft.note,
    thumb: draft.thumb ?? preview.image,
  }
}

import type { ImageMetadata } from 'astro';
import type { GuideEntry } from './guides';

/** Resolve the visual used by a guide card while keeping `cover` compatible. */
export function resolveGuideCardImage(entry: GuideEntry): ImageMetadata | undefined {
	return entry.data.cardImage ?? entry.data.thumbnail ?? entry.data.cover;
}

export function guideCardImageAlt(entry: GuideEntry): string {
	return entry.data.imageAlt ?? entry.data.title;
}

/** Stable partition: image-bearing cards first, preserving authored order. */
export function sortGuidesByCardImage(entries: readonly GuideEntry[]): GuideEntry[] {
	return [...entries].sort(
		(a, b) => Number(!resolveGuideCardImage(a)) - Number(!resolveGuideCardImage(b)),
	);
}

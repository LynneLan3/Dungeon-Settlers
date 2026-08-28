/**
 * This file is generated from site-spec.yaml.
 * Do not edit directly.
 * Run npm run site:generate instead.
 */
import type { GameConfig } from './game-types';

export const siteConfig: GameConfig = {
	name: "Dungeon Settlers",
	shortName: "Dungeon Settlers",
	title: "Dungeon Settlers Guide & Wiki",
	description: "Dungeon Settlers guides built around verified player questions.",
	tagline: "Fast answers for the questions players need before they commit time or resources.",
	siteUrl: "https://dungeon-settlers-game.vercel.app",
	siteMode: "standalone",
	hubPath: "/",
	hubTitle: "Dungeon Settlers Guide & Wiki",
	locale: "en",
	releaseStatus: "pre-release",
	releaseDate: "2026-09-04",
	developer: "CanOpener",
	publisher: "CanOpener, WhisperGames",
	platforms: ["PC"],
	accentColor: "#d79b16",
	accentForeground: "#111111",
	heroImage: "hero/main.jpg",
	heroAlt: "Dungeon Settlers high-resolution official Steam gameplay artwork",
	heroPosition: "center",
	disclaimer: "Unofficial fan guide.",
	portal: {
		primaryCta: {
			label: "Start Here",
			href: "/food-and-mood/",
		},
		secondaryCta: {
			label: "Browse All Guides",
			href: "#browse-guides",
		},
		startHere: [
			{
				title: "Dungeon Settlers Food & Mood — Stop Starvation Early",
				description: "How to stabilize food, avoid starvation, and understand mood/diet tradeoffs using current pre-EA evidence.",
				href: "/food-and-mood/",
				image: "evidence/shot-1.jpg",
				label: "Start Here",
			},
			{
				title: "Dungeon Settlers Recruitment — Is More Than 4 Settlers Worth It?",
				description: "Explain the four-member dungeon limit and the practical reasons to keep extra recruits.",
				href: "/recruitment/",
				image: "evidence/shot-2.jpg",
				label: "Guide",
			},
			{
				title: "Dungeon Settlers Escape Combat — Portal & Extraction Rules",
				description: "Explain why the portal may fail during combat and what current evidence says about emergency extraction.",
				href: "/escape-combat/",
				image: "evidence/shot-3.jpg",
				label: "Guide",
			},
			{
				title: "Dungeon Settlers Clay — Where to Find It & Why It Feels Scarce",
				description: "Explain current clay sources, floor progression, trader caveats, and the demo-to-EA version boundary.",
				href: "/clay/",
				image: "evidence/shot-4.jpg",
				label: "Guide",
			},
		],
		evidence: {
			title: "Dungeon Settlers Gameplay",
			description: "Official Steam screenshots.",
			items: [
				{
					image: "evidence/shot-1.jpg",
					alt: "Dungeon Settlers gameplay screenshot 1",
					caption: "Official gameplay screenshot 1",
					href: "/food-and-mood/",
				},
				{
					image: "evidence/shot-2.jpg",
					alt: "Dungeon Settlers gameplay screenshot 2",
					caption: "Official gameplay screenshot 2",
					href: "/recruitment/",
				},
				{
					image: "evidence/shot-3.jpg",
					alt: "Dungeon Settlers gameplay screenshot 3",
					caption: "Official gameplay screenshot 3",
					href: "/escape-combat/",
				},
			],
		},
		showRecentlyUpdated: true,
		maxRecent: 3,
	},
	categories: [
		{
			id: "guides",
			label: "Guides",
			description: "Task-focused guides.",
			icon: "rocket",
			order: 1,
			image: "evidence/shot-1.jpg",
		},
		{
			id: "reference",
			label: "Reference",
			description: "Verified factual reference.",
			icon: "information",
			order: 2,
			image: "evidence/shot-2.jpg",
		},
	],
	pages: [
		{
			id: "food-and-mood",
			slug: "food-and-mood",
			role: "core",
			assetType: "article",
			intents: ["food-and-mood"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
		{
			id: "recruitment",
			slug: "recruitment",
			role: "core",
			assetType: "article",
			intents: ["recruitment"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
		{
			id: "escape-combat",
			slug: "escape-combat",
			role: "core",
			assetType: "article",
			intents: ["escape-combat"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
		{
			id: "clay",
			slug: "clay",
			role: "core",
			assetType: "article",
			intents: ["clay"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
		{
			id: "dungeon-floor-management",
			slug: "dungeon-floor-management",
			role: "supporting",
			assetType: "article",
			intents: ["dungeon-floor-management"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
		{
			id: "release-date",
			slug: "release-date",
			role: "supporting",
			assetType: "article",
			intents: ["release-date"],
			relations: [
			],
			sources: [
			],
			evidence: [
			],
		},
	],
	routes: [
		{
			id: "start-here",
			eyebrow: "Player Route",
			title: "Start Here",
			description: "The main problem-solving guides, in a practical reading order.",
			href: "/routes/start-here/",
			pages: [
				{
					pageId: "food-and-mood",
					href: "/food-and-mood/",
					title: "Dungeon Settlers Food & Mood — Stop Starvation Early",
					description: "How to stabilize food, avoid starvation, and understand mood/diet tradeoffs using current pre-EA evidence.",
					image: "evidence/shot-1.jpg",
				},
				{
					pageId: "recruitment",
					href: "/recruitment/",
					title: "Dungeon Settlers Recruitment — Is More Than 4 Settlers Worth It?",
					description: "Explain the four-member dungeon limit and the practical reasons to keep extra recruits.",
					image: "evidence/shot-2.jpg",
				},
				{
					pageId: "escape-combat",
					href: "/escape-combat/",
					title: "Dungeon Settlers Escape Combat — Portal & Extraction Rules",
					description: "Explain why the portal may fail during combat and what current evidence says about emergency extraction.",
					image: "evidence/shot-3.jpg",
				},
				{
					pageId: "clay",
					href: "/clay/",
					title: "Dungeon Settlers Clay — Where to Find It & Why It Feels Scarce",
					description: "Explain current clay sources, floor progression, trader caveats, and the demo-to-EA version boundary.",
					image: "evidence/shot-4.jpg",
				},
				{
					pageId: "dungeon-floor-management",
					href: "/dungeon-floor-management/",
					title: "Dungeon Settlers Dungeon Floor Management — Depletion & When to Push Deeper",
					description: "Help players understand depleted early floors and balance deeper pushes against health and supplies.",
					image: "evidence/shot-1.jpg",
				},
			],
		},
		{
			id: "reference",
			eyebrow: "Reference Route",
			title: "Reference",
			description: "Verified release and factual reference pages.",
			href: "/routes/reference/",
			pages: [
				{
					pageId: "release-date",
					href: "/release-date/",
					title: "Dungeon Settlers Early Access Release Date & Launch Time",
					description: "Official release date, 08:00 UTC launch time, platforms, Early Access scope and demo boundary.",
					image: "evidence/shot-2.jpg",
				},
			],
		},
	],
	social: {
		defaultImage: {
			asset: "hero/main.jpg",
			alt: "Dungeon Settlers guides and wiki",
		},
	},
};

# Dungeon Settlers — Site Research

Generated for site-build-2798330-20260828-001.

## Pre-build evidence

```json
{
  "steam": {
    "appId": 2798330,
    "url": "https://store.steampowered.com/app/2798330/Dungeon_Settlers/",
    "releaseDateSteam": "2026-09-04",
    "releaseTimeUTC": "08:00",
    "daysToRelease": 7,
    "wishlistsMilestone": 200000,
    "releaseStatus": "pre-release-early-access"
  },
  "officialFacts": {
    "developer": "CanOpener",
    "publisher": "CanOpener, WhisperGames",
    "earlyAccess": true,
    "earlyAccessExpectedDuration": "approximately 2 years",
    "platforms": [
      "Windows",
      "macOS"
    ],
    "singlePlayer": true,
    "coreLoop": [
      "build and expand a settlement",
      "recruit and manage expedition members",
      "explore dungeons",
      "gather resources",
      "craft equipment",
      "research technologies",
      "real-time-with-pause combat"
    ],
    "earlyAccessLaunchContent": "complete core loop and first two dungeon regions",
    "demoBoundary": "The developer removed the demo on 2026-08-27 because it no longer accurately represented the upcoming Early Access version. Demo-specific guidance must be rechecked after launch."
  }
}
```

## Search intent map

```json
[
  {
    "query": "dungeon settlers food",
    "page": "/food-and-mood/",
    "intent": "stop starvation and manage food/mood tradeoffs"
  },
  {
    "query": "dungeon settlers recruit more than 4",
    "page": "/recruitment/",
    "intent": "whether extra settlers are useful when dungeon party size is four"
  },
  {
    "query": "dungeon settlers escape combat",
    "page": "/escape-combat/",
    "intent": "portal restrictions and emergency extraction options"
  },
  {
    "query": "dungeon settlers clay",
    "page": "/clay/",
    "intent": "where clay appears and why it bottlenecks settlement upgrades"
  },
  {
    "query": "dungeon settlers dungeon floor management",
    "page": "/dungeon-floor-management/",
    "intent": "resource depletion and how deep to push before returning"
  },
  {
    "query": "dungeon settlers release date",
    "page": "/release-date/",
    "intent": "Early Access date, time, platforms and version boundary"
  }
]
```

## Research packet

```json
{
  "researchedAt": "2026-08-28",
  "strategy": "Player-question-first MVP. Avoid database pages because dungeonsettlers.wiki and GamesRef already cover broad items/buildings/skills data.",
  "official": [
    {
      "topic": "Steam store and Early Access scope",
      "source": "https://store.steampowered.com/app/2798330/Dungeon_Settlers/",
      "facts": [
        "Early Access launches September 4, 2026.",
        "Developer: CanOpener. Publishers: CanOpener and WhisperGames.",
        "The game combines settlement management, dungeon exploration and real-time-with-pause tactical combat.",
        "A dungeon expedition party can include up to four members.",
        "Early Access starts with the complete core loop and the first two dungeon regions.",
        "Windows and macOS are listed on Steam."
      ]
    },
    {
      "topic": "Release time and demand",
      "source": "https://steamcommunity.com/app/2798330",
      "facts": [
        "The Early Access date was moved from September 10 to September 4, 2026, with launch at 08:00 UTC.",
        "The developer announced 200,000 Steam wishlists on August 8, 2026."
      ]
    },
    {
      "topic": "Demo version boundary",
      "source": "https://steamcommunity.com/app/2798330/?curator_clanid=4777282",
      "facts": [
        "The demo was removed starting August 27 because it differed significantly from the upcoming Early Access build, especially quality-of-life and overall gameplay experience.",
        "Treat demo-derived tactics as pre-EA evidence and revalidate after Early Access launches."
      ]
    }
  ],
  "playerQuestions": [
    {
      "page": "/food-and-mood/",
      "source": "https://steamcommunity.com/app/2798330/discussions/0/662737213850659047/",
      "evidence": [
        "Players repeatedly report starvation as a major failure state in the demo.",
        "Community advice commonly points to Basic Cuisine and grass porridge as the easiest baseline food loop.",
        "Race-specific diets and mood penalties matter, especially when relying on grass-heavy food; meat supply can become a constraint for some party compositions.",
        "Camping supplies matter for longer dungeon stays."
      ],
      "boundary": "Community/demo evidence; recheck Early Access balance."
    },
    {
      "page": "/recruitment/",
      "source": "https://steamcommunity.com/app/2798330/discussions/0/567037949153267412/",
      "evidence": [
        "The dungeon party is capped at four, but players can recruit more than four settlers.",
        "Community reports indicate settlers left at base can continue research and provide roster depth.",
        "Extra settlers can function as replacements/rotation when stress or permadeath removes core members; usefulness depends on difficulty and resource costs.",
        "An extra settler can be valuable insurance when a dungeon party needs rescue/recovery."
      ],
      "boundary": "Community/demo evidence; roster systems may change in Early Access."
    },
    {
      "page": "/escape-combat/",
      "source": "https://steamcommunity.com/app/2798330/discussions/0/571542424813380924/",
      "evidence": [
        "Players report that the floor portal cannot be used while the party is still in combat.",
        "Other community discussion refers to teleport scrolls as an extraction option and says the portal/extraction requires being out of combat.",
        "The practical answer should separate confirmed player observations from any unverified crafting details."
      ],
      "supportingSource": "https://steamcommunity.com/app/2798330/discussions/0/576047664587675501/",
      "boundary": "Demo/community evidence; exact extraction items must be rechecked after EA launch."
    },
    {
      "page": "/clay/",
      "source": "https://steamcommunity.com/app/2798330/discussions/0/802341195824051556/",
      "evidence": [
        "Players describe clay as a settlement-building bottleneck and report that it can require luck on floor 1 or progression to floor 2.",
        "Long-session feedback also describes clay as scarce before later progression.",
        "A June update notes that Rank 2 Guild Traders sell large amounts of Clay and Stone in the demo, specifically as a demo compensation because Region 2 was unavailable.",
        "Do not present demo trader availability as guaranteed Early Access behavior."
      ],
      "supportingSources": [
        "https://steamcommunity.com/app/2798330/discussions/0/571543229359513509/",
        "https://steamcommunity.com/app/2798330/allnews/"
      ],
      "boundary": "Strong demo evidence but expected to change with Region 2 available in EA."
    },
    {
      "page": "/dungeon-floor-management/",
      "source": "https://steamcommunity.com/app/2798330/homecontent/",
      "evidence": [
        "Players report earlier dungeon floors becoming depleted after repeated returns, creating pressure to push deeper for fresh resources.",
        "The Steam store says dungeon floors/rooms are randomly composed and deeper areas contain rarer resources but greater threats.",
        "Advice should focus on the tradeoff between pushing deeper, party health, healing supplies and resource depletion rather than claiming a fixed optimal floor schedule."
      ],
      "boundary": "Community/demo evidence plus official store mechanics; recheck depletion tuning after EA launch."
    },
    {
      "page": "/release-date/",
      "source": "https://steamcommunity.com/app/2798330",
      "evidence": [
        "Early Access launches September 4, 2026 at 08:00 UTC.",
        "Steam lists Windows and macOS.",
        "The developer expects about two years of Early Access, subject to change.",
        "The demo was removed August 27 and is not a reliable representation of the EA build."
      ],
      "boundary": "Official sources; recheck after launch for release state."
    }
  ],
  "competitors": [
    {
      "url": "https://dungeonsettlers.wiki/",
      "note": "Broad data-heavy wiki with items, units, skills, buildings, recipes, rooms, builders and simulators. Do not compete head-on with database breadth."
    },
    {
      "url": "https://gamesref.com/game/dungeon-settlers",
      "note": "Database/reference coverage for buildings, recipes, research, regions, rooms, items and skills."
    },
    {
      "url": "https://dungeonsettlers.site/",
      "note": "Pre-launch factual/EA status coverage."
    }
  ]
}
```

## Required research jobs

- **ds-r1 — official launch and EA scope**: release date/time, platforms, developer/publisher, EA scope
- **ds-r2 — food and mood**: starvation, Basic Cuisine, grass porridge, race/mood caveats
- **ds-r3 — recruitment**: party cap, extra settler uses, research/rotation/permadeath
- **ds-r4 — escape combat**: portal combat restriction and extraction evidence
- **ds-r5 — clay**: floor availability, scarcity, demo trader caveat
- **ds-r6 — dungeon floor management**: depletion, deeper resource reward/risk tradeoff
- **ds-r7 — official visual assets**: Steam hero and gameplay screenshots

## Steam store data

```json
{
  "sourceUrl": "https://store.steampowered.com/api/appdetails?appids=2798330&l=english&cc=us",
  "name": "Dungeon Settlers",
  "type": "game",
  "short_description": "A colony sim based dungeon crawler where you manage your expedition to build a settlement in barren land, provide food and shelter for your people, lead them deep into the merciless dungeon, overcome challenging combat by your strategy.",
  "developers": [
    "CanOpener"
  ],
  "publishers": [
    "CanOpener",
    "WhisperGames"
  ],
  "release_date": {
    "coming_soon": true,
    "date": "Sep 4, 2026"
  },
  "platforms": {
    "windows": true,
    "mac": true,
    "linux": false
  },
  "genres": [
    {
      "id": "28",
      "description": "Simulation"
    },
    {
      "id": "2",
      "description": "Strategy"
    },
    {
      "id": "70",
      "description": "Early Access"
    }
  ],
  "header_image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/d261312249a66cb55857c791bd3fb65f44894542/header.jpg?t=1787469601",
  "capsule_image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/a142dd72485c214b0fe0e6f2d631e73113450220/capsule_231x87.jpg?t=1787469601",
  "screenshots": [
    {
      "id": 0,
      "path_full": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/f2770dcdb4fc1716e2bd73259293e15468c3f79e/ss_f2770dcdb4fc1716e2bd73259293e15468c3f79e.1920x1080.jpg?t=1787469601",
      "path_thumbnail": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/f2770dcdb4fc1716e2bd73259293e15468c3f79e/ss_f2770dcdb4fc1716e2bd73259293e15468c3f79e.600x338.jpg?t=1787469601"
    },
    {
      "id": 1,
      "path_full": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/fa594fb31067cea992d08521aa62c5438534995e/ss_fa594fb31067cea992d08521aa62c5438534995e.1920x1080.jpg?t=1787469601",
      "path_thumbnail": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/fa594fb31067cea992d08521aa62c5438534995e/ss_fa594fb31067cea992d08521aa62c5438534995e.600x338.jpg?t=1787469601"
    },
    {
      "id": 2,
      "path_full": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/bbbdb81369854f132117bf19d8ecc53c1624beaa/ss_bbbdb81369854f132117bf19d8ecc53c1624beaa.1920x1080.jpg?t=1787469601",
      "path_thumbnail": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/bbbdb81369854f132117bf19d8ecc53c1624beaa/ss_bbbdb81369854f132117bf19d8ecc53c1624beaa.600x338.jpg?t=1787469601"
    },
    {
      "id": 3,
      "path_full": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/eece20ec329c9250adbe149716167d90b7dfd0c0/ss_eece20ec329c9250adbe149716167d90b7dfd0c0.1920x1080.jpg?t=1787469601",
      "path_thumbnail": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2798330/eece20ec329c9250adbe149716167d90b7dfd0c0/ss_eece20ec329c9250adbe149716167d90b7dfd0c0.600x338.jpg?t=1787469601"
    }
  ]
}
```

import { SkyBlockProfileMember } from "@zikeji/hypixel/dist/types/Augmented/SkyBlock/ProfileMember"
import { calcCataLevel, getHypixelCollections } from "./hypixelUtils";
import { Crop, CROP_WEIGHT } from "farming-weight";

export default {
    skyblockLevel: {
        title: "SkyBlock Level",
        value: (profile: SkyBlockProfileMember) => (profile?.leveling?.experience ?? 0) / 100
    },
    catacombsExperience: {
        title: "Catacombs Experience",
        value: (profile: SkyBlockProfileMember) => profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0
    },
    catacombsLevel: {
        title: "Catacombs Level",
        value: (profile: SkyBlockProfileMember) => calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0)
    },
    petScore: {
        title: "Pet Score",
        value: (profile: SkyBlockProfileMember) => profile?.leveling?.highest_pet_score ?? 0
    },
    /**
     * CHRISTMAS
     */
    giftsGiven: {
        title: "Total Gifts Given",
        value: (profile: SkyBlockProfileMember) => profile?.player_stats?.gifts?.total_given ?? 0
    },
    giftsRecieved: {
        title: "Total Gifts Received",
        value: (profile: SkyBlockProfileMember) => profile?.player_stats?.gifts?.total_received ?? 0
    },
    giftsTotal: {
        title: "Total Gifts Given & Received",
        value: (profile: SkyBlockProfileMember) =>
            (profile?.player_stats?.gifts?.total_given ?? 0) +
            (profile?.player_stats?.gifts?.total_received ?? 0)
    },
    /**
     *  SKILLS
     */ 
    alchemyExperience: {
        title: "Alchemy Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_ALCHEMY ?? 0
    },
    carpentryExperience: {
        title: "Carpentry Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_CARPENTRY ?? 0
    },
    combatExperience: {
        title: "Combat Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_COMBAT ?? 0
    },
    enchantingExperience: {
        title: "Enchanting Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_ENCHANTING ?? 0
    },
    farmingExperience: {
        title: "Farming Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_FARMING ?? 0
    },
    fishingExperience: {
        title: "Fishing Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_FISHING ?? 0
    },
    foragingExperience: {
        title: "Foraging Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_FORAGING ?? 0
    },
    miningExperience: {
        title: "Mining Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_MINING ?? 0
    },
    runecraftingExperience: {
        title: "Runecrafting Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_RUNECRAFTING ?? 0
    },
    socialExperience: {
        title: "Social Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_SOCIAL ?? 0
    },
    tamingExperience: {
        title: "Taming Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_TAMING ?? 0
    },
    huntingExperience: {
        title: "Hunting Experience",
        value: (profile: SkyBlockProfileMember) => profile?.player_data?.experience?.SKILL_HUNTING ?? 0
    },
    /**
     * MINING
     */
    corpsesLooted: {
        title: "Total Corpses Looted",
        value: (profile: SkyBlockProfileMember) =>
            ( profile.glacite_player_data?.corpses_looted?.lapis ?? 0 ) +
            ( profile.glacite_player_data?.corpses_looted?.umber ?? 0 ) +
            ( profile.glacite_player_data?.corpses_looted?.tungsten ?? 0 ) +
            ( profile.glacite_player_data?.corpses_looted?.vanguard ?? 0 )
    },
    mineshaftsEntered: {
        title: "Mineshafts Entered",
        value: (profile: SkyBlockProfileMember) => profile?.glacite_player_data?.mineshafts_entered ?? 0
    },
    totalPowder: {
        title: "Total Powder",
        value: (profile: SkyBlockProfileMember) =>
            ( profile?.mining_core?.powder_mithril ?? 0 ) +
            ( profile?.mining_core?.powder_gemstone ?? 0 ) +
            ( profile?.mining_core?.powder_glacite ?? 0 )
    },
    mithrilPowder: {
        title: "Mithril Powder",
        value: (profile: SkyBlockProfileMember) => profile?.mining_core?.powder_mithril ?? 0
    },
    gemstonePowder: {
        title: "Gemstone Powder",
        value: (profile: SkyBlockProfileMember) => profile?.mining_core?.powder_gemstone ?? 0
    },
    glacitePowder: {
        title: "Glacite Powder",
        value: (profile: SkyBlockProfileMember) => profile?.mining_core?.powder_glacite ?? 0
    },
    /**
     * FORAGING
     */
    totalTreeGifts: {
        title: "Total Tree Gifts",
        value: (profile: SkyBlockProfileMember) =>
            ( profile.foraging?.tree_gifts?.FIG ?? 0 ) +
            ( profile.foraging?.tree_gifts?.MANGROVE ?? 0 ) +
            ( profile.foraging?.tree_gifts?.HELIX ?? 0 )
    },
    totalHunts: {
        title: "Total Hunts",
        value: (profile: SkyBlockProfileMember) => 
            ( profile?.player_stats?.shard_trap_hunts ?? 0 ) +
            ( profile?.player_stats?.shard_combat_hunts ?? 0 ) +
            ( profile?.player_stats?.shard_forest_hunts ?? 0 ) +
            ( profile?.player_stats?.shard_fishing_hunts ?? 0 )
    },
    /**
     * FARMING
     */
    cropFarmingWeight: {
        title: "Crop Farming Weight",
        value: (profile: SkyBlockProfileMember) =>
            ( (profile?.collection?.[Crop.Wheat] ?? 0) / CROP_WEIGHT[Crop.Wheat] ) + // Wheat
            // ( (profile?.collection?.[Crop.Seeds] ?? 0) / CROP_WEIGHT[Crop.Seeds] ) + // Seeds
            ( (profile?.collection?.[Crop.Carrot] ?? 0) / CROP_WEIGHT[Crop.Carrot] ) + // Carrot
            ( (profile?.collection?.[Crop.Potato] ?? 0) / CROP_WEIGHT[Crop.Potato] ) + // Potato
            ( (profile?.collection?.[Crop.Cactus] ?? 0) / CROP_WEIGHT[Crop.Cactus] ) + // Cactus
            ( (profile?.collection?.[Crop.Melon] ?? 0) / CROP_WEIGHT[Crop.Melon] ) + // Melon slice
            ( (profile?.collection?.[Crop.Pumpkin] ?? 0) / CROP_WEIGHT[Crop.Pumpkin] ) + // Pumpkin
            ( (profile?.collection?.[Crop.SugarCane] ?? 0) / CROP_WEIGHT[Crop.SugarCane] ) + // Sugar cane
            ( (profile?.collection?.[Crop.NetherWart] ?? 0) / CROP_WEIGHT[Crop.NetherWart] ) + // Nether wart
            ( (profile?.collection?.[Crop.WildRose] ?? 0) / CROP_WEIGHT[Crop.WildRose] ) + // Wild rose
            ( (profile?.collection?.[Crop.Moonflower] ?? 0) / CROP_WEIGHT[Crop.Moonflower] ) + // Moonflower
            ( (profile?.collection?.[Crop.Sunflower] ?? 0) / CROP_WEIGHT[Crop.Sunflower] ) + // Sunflower
            ( (profile?.collection?.[Crop.Mushroom] ?? 0) / CROP_WEIGHT[Crop.Mushroom] ) + // Mushroom
            ( (profile?.collection?.[Crop.CocoaBeans] ?? 0) / CROP_WEIGHT[Crop.CocoaBeans] ) // Cocoa Beans
    },
    /**
     *  SLAYERS
     */
    totalSlayerExperience: {
        title: "Total Slayer Experience",
        value: (profile: SkyBlockProfileMember) => 
            ( profile?.slayer?.slayer_bosses?.zombie?.xp ?? 0 ) +
            ( profile?.slayer?.slayer_bosses?.spider?.xp ?? 0 ) +
            ( profile?.slayer?.slayer_bosses?.wolf?.xp ?? 0 ) +
            ( profile?.slayer?.slayer_bosses?.enderman?.xp ?? 0 ) +
            ( profile?.slayer?.slayer_bosses?.blaze?.xp ?? 0 ) +
            ( profile?.slayer?.slayer_bosses?.vampire?.xp ?? 0 )
    },
    zombieSlayerExperience: {
        title: "Zombie Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.zombie?.xp ?? 0
    },
    spiderSlayerExperience: {
        title: "Spider Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.spider?.xp ?? 0
    },
    wolfSlayerExperience: {
        title: "Wolf Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.wolf?.xp ?? 0
    },
    endermanSlayerExperience: {
        title: "Enderman Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.enderman?.xp ?? 0
    },
    blazeSlayerExperience: {
        title: "Blaze Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.blaze?.xp ?? 0
    },
    vampireSlayerExperience: {
        title: "Vampire Slayer Experience",
        value: (profile: SkyBlockProfileMember) => profile?.slayer?.slayer_bosses?.vampire?.xp ?? 0
    },
    /**
     *  KUUDRA
     */
    kuudraCompletions: {
        title: "Kuudra Completions",
        value: (profile: SkyBlockProfileMember) =>
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.none ?? 0 ) +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.hot ?? 0 ) +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.burning ?? 0 ) +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.fiery ?? 0 ) +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.infernal ?? 0 )
    },
    kuudraCollection: {
        title: "Kuudra Collection",
        value: (profile: SkyBlockProfileMember) =>
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.none ?? 0 ) +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.hot ?? 0 ) * 2 +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.burning ?? 0 ) * 3 +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.fiery ?? 0 ) * 4 +
            ( profile?.nether_island_player_data?.kuudra_completed_tiers?.infernal ?? 0 ) * 5
    },
    /**
     * COLLECTIONS
     */
    totalTiersCollections: {
        title: "Total Collection Tiers",
        value: async (profile: SkyBlockProfileMember) => {
            if (!profile?.collection) return 0;
            const collections = await getHypixelCollections();
            if (!collections.success || !collections.collections) return 0;
            let totalTiers = 0;
            for (const [, collectionGroup] of Object.entries(collections.collections)) {
                if (!collectionGroup) continue;
                for (const [collectionKey, collectionData] of Object.entries(collectionGroup.items)) {
                    collectionData.tiers.forEach(tier => {
                        if (profile.collection?.[collectionKey] && profile.collection[collectionKey] >= tier.amountRequired) {
                            totalTiers += 1;
                        }
                    });
                }
            }
            return totalTiers;
        }
    },
    cropCollection: {
        title: "Crop Collection",
        value: (profile: SkyBlockProfileMember) =>
            (profile?.collection?.[Crop.Wheat] ?? 0) + // Wheat
            // (profile?.collection?.[Crop.Seeds] ?? 0) + // Seeds
            (profile?.collection?.[Crop.Carrot] ?? 0) + // Carrot
            (profile?.collection?.[Crop.Potato] ?? 0) + // Potato
            (profile?.collection?.[Crop.Cactus] ?? 0) + // Cactus
            (profile?.collection?.[Crop.Melon] ?? 0) + // Melon slice
            (profile?.collection?.[Crop.Pumpkin] ?? 0) + // Pumpkin
            (profile?.collection?.[Crop.SugarCane] ?? 0) + // Sugar cane
            (profile?.collection?.[Crop.NetherWart] ?? 0) + // Nether wart
            (profile?.collection?.[Crop.WildRose] ?? 0) + // Wild rose
            (profile?.collection?.[Crop.Moonflower] ?? 0) + // Moonflower
            (profile?.collection?.[Crop.Sunflower] ?? 0) + // Sunflower
            (profile?.collection?.[Crop.Mushroom] ?? 0) + // Mushroom
            (profile?.collection?.[Crop.CocoaBeans] ?? 0) // Cocoa Beans
    },
    mangroveCollection: {
        title: "Mangrove Collection",
        value: (profile: SkyBlockProfileMember) => profile?.collection?.MANGROVE_LOG ?? 0
    },
    seaLumiesCollection: {
        title: "Sea Lumies Collection",
        value: (profile: SkyBlockProfileMember) => profile?.collection?.SEA_LUMIES ?? 0
    },
    pumpkinCollection: {
        title: "Pumpkin Collection",
        value: (profile: SkyBlockProfileMember) => profile?.collection?.PUMPKIN ?? 0
    },
    wildroseCollection: {
        title: "Wild Rose Collection",
        value: (profile: SkyBlockProfileMember) => profile?.collection?.WILD_ROSE ?? 0
    },
    /**
     * TROPHIES
     */
    totalTrophiesFished: {
        title: "Total Trophies Fished",
        value: (profile: SkyBlockProfileMember) =>
            (profile?.player_stats?.items_fished?.trophy_fish ?? 0) +
            (profile?.player_stats?.items_fished?.trophy_frog ?? 0)
    },
    trophyFrogsFished: {
        title: "Trophy Frogs Fished",
        value: (profile: SkyBlockProfileMember) => profile?.player_stats?.items_fished?.trophy_frog ?? 0
    },
    trophyFishFished: {
        title: "Trophy Fish Fished",
        value: (profile: SkyBlockProfileMember) => profile?.player_stats?.items_fished?.trophy_fish ?? 0
    },
    /**
     * BESTIARY
     */
    headlesshorsemanBestiary: {
        title: "Headless Horseman Bestiary",
        value: (profile: SkyBlockProfileMember) => profile?.bestiary?.kills?.horseman_horse_100 ?? 0
    },
    plhlegblastBestiary: {
        title: "Plhlegblast Bestiary",
        value: (profile: SkyBlockProfileMember) => profile?.bestiary?.kills?.pond_squid_300 ?? 0
    },
    totalPestsBestiary: {
        title: "Total Pests Bestiary",
        value: (profile: SkyBlockProfileMember) => 
            ( profile?.bestiary?.kills?.pest_mosquito_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_rat_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_fly_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_locust_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_slug_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_beetle_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_cricket_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_mite_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_moth_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_worm_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_mouse_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_praying_mantis_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_firefly_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.pest_dragonfly_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.zombuddy_1 ?? 0 ) +
            ( profile?.bestiary?.kills?.timestalk_clone_100 ?? 0 )
    },
} as {
    [key: string]: {
        title: string;
        value: (profile: SkyBlockProfileMember) => number | Promise<number>;
    };
}
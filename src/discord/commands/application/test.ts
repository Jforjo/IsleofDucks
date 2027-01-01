import { ConvertSnowflakeToDate, CreateInteractionResponse, CreateNewTranscriptChannel, EditMessage, FollowupMessage, GetAllGuildMembers, IsleofDucks, RemoveGuildMemberRole, SendMessage } from "@/discord/discordUtils";
import { getHypixelAuctions, getHypixelBazaar, getHypixelItems, getHypixelPlayer } from "@/discord/hypixelUtils";
import { checkMinecraftInDB, createMinecraftUser, getAllDiscordUsers, getAllLinkedUsers, getAllMinecraftUsers, getBannedPlayers, getImmunePlayers, getUserDataFromUUID, linkDiscordToMinecraft, updateDiscordUser, updateMinecraftUser } from "@/discord/utils";
import { sql } from "@vercel/postgres";
import { APIChatInputApplicationCommandInteraction, APIInteractionResponse, ApplicationCommandType, ComponentType, InteractionResponseType, MessageFlags, RESTPostAPIChannelMessageJSONBody } from "discord-api-types/v10";
import { NextResponse } from "next/server";
import { checkPlayer } from "./recruit";
import { getScammerListFromIDs } from "@/discord/scammerList";
import { addGuildLBBlacklistEntry, getGuildLBBlacklist } from "@/discord/guildlb";

export default async function(
    interaction: APIChatInputApplicationCommandInteraction
): Promise<
    NextResponse<
        {
            success: boolean;
            error?: string;
        } | APIInteractionResponse
    >
> {
    const member = interaction.member;
    if (!member) {
        await CreateInteractionResponse(interaction.id, interaction.token, {
            type: InteractionResponseType.ChannelMessageWithSource,
            data: {
                content: "Could not find who ran the command!",
                flags: MessageFlags.Ephemeral
            }
        });
        return NextResponse.json(
            { success: false, error: "Could not find who ran the command" },
            { status: 400 }
        );
    }
    if (!(
        member.user.id === IsleofDucks.staticIDs.Jforjo
        // || member.roles.includes(IsleofDucks.roles.admin)
    )) {
        await CreateInteractionResponse(interaction.id, interaction.token, {
            type: InteractionResponseType.ChannelMessageWithSource,
            data: {
                content: "You do not have permission to run this command!",
                flags: MessageFlags.Ephemeral
            }
        });
        return NextResponse.json(
            { success: false, error: "You do not have permission to run this command" },
            { status: 400 }
        );
    }

    const timestamp = ConvertSnowflakeToDate(interaction.id)
    await CreateInteractionResponse(interaction.id, interaction.token, {
        type: InteractionResponseType.ChannelMessageWithSource,
        data: {
            flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
            components: [
                {
                    type: ComponentType.TextDisplay,
                    content: `<t:${Math.floor(timestamp.getTime() / 1000) + 60}:R>`
                }
            ]
        }
    });
    // await CreateInteractionResponse(interaction.id ,interaction.token, {
    //     type: InteractionResponseType.DeferredChannelMessageWithSource,
    // });

    // let linked = 0;
    // const discUsers = await GetAllGuildMembers(IsleofDucks.serverID);
    // const minecraftUsers = await getAllMinecraftUsers();
    // const alreadyLinked = await getAllLinkedUsers();
    // const users = minecraftUsers.filter(u => !alreadyLinked.some(a => a.uuid === u.uuid)).sort(() => Math.random() - 0.5);
    // for (const user of users) {
    //     const hypixel = await getHypixelPlayer(user.uuid);
    //     if (!hypixel.success) {
    //         await FollowupMessage(interaction.token, {
    //             content: `Failed to get Hypixel data for ${user.uuid}: ${hypixel.message}\nLinked so far: ${linked}/${users.length}\n${hypixel.retry ? `Try again <t:${Math.floor(( timestamp.getTime() + hypixel.retry ) / 1000)}:R> to continue` : ""}`,
    //         });
    //         if (hypixel.message === "Key throttle") return NextResponse.json(
    //             { success: false, error: "Hypixel API key is being throttled, try again later" },
    //             { status: 500 }
    //         );
    //         continue;
    //     }

    //     const player = hypixel.player;
    //     if (!player.socialMedia || !player.socialMedia.links || !player.socialMedia.links.DISCORD) continue;

    //     const discord = player.socialMedia.links.DISCORD;
    //     const discordUser = discUsers.find(u => u.user.username === discord);
    //     if (!discordUser) continue;
        
    //     if (alreadyLinked.some(l => l.discordid === discordUser.user.id)) continue;
    //     try {
    //         await linkDiscordToMinecraft(discordUser.user.id, user.uuid);
    //         linked++;
    //     } catch (e) {
    //         if (e instanceof Error) {
    //             if (e.message === "Discord user not found") {
    //                 await updateDiscordUser(discordUser.user.id);
    //             } else if (e.message === "Minecraft user not found") {
    //                 await updateMinecraftUser(user.uuid);
    //             } else console.error(e);
    //         } else console.error(e);
    //     }
    // }

    // const auctions = await getHypixelAuctions();
    // if (!auctions.success) {
    //     await FollowupMessage(interaction.token, {
    //         content: `Failed to get Hypixel auctions: ${auctions.message}\n${auctions.retry ? `Try again <t:${Math.floor(( timestamp.getTime() + auctions.retry ) / 1000)}:R> to continue` : ""}`,
    //     });
    //     return NextResponse.json(
    //         { success: false, error: "Failed to get Hypixel auctions" },
    //         { status: 500 }
    //     );
    // }

    // for (const auction of auctions.auctions!) {
    //     const user = auction.auctioneer;
    //     if (!user) continue;
    //     const exists = await getUserDataFromUUID(user);
    //     if (!exists.success) {
    //         await createMinecraftUser(user);
    //     }
    //     if (exists.success && exists.data.minecraft.exp !== 0) continue;
    //     const playerData = await checkPlayer(user);
    //     if (!playerData.success) {
    //         if (playerData.message === "Key throttle") {
    //             await FollowupMessage(interaction.token, {
    //                 content: `Hypixel API key is being throttled, try again <t:${Math.floor(( timestamp.getTime() + playerData.retry! ) / 1000)}:R> to continue`,
    //             });
    //             return NextResponse.json(
    //                 { success: false, error: "Hypixel API key is being throttled, try again later" },
    //                 { status: 500 }
    //             );
    //         }
    //         continue;
    //     }
    //     await updateMinecraftUser(user, {
    //         exp: playerData.experience,
    //     });
    // }

    // await getScammerListFromIDs([
    //     // scamming
    //     "1135286141294215168",
    //     // ratting
    //     "1303468907377459200",
    //     // blackmail / defrauding
    //     "1374377451169517681",
    //     // exit scamming, ratting, alt of 340267184041361410
    //     "268803307680563201",
    //     // looting
    //     "268803307680563201"
    // ]);


    // const alrBanned = await getGuildLBBlacklist();
    // if (!alrBanned.success) {
    //     await FollowupMessage(interaction.token, {
    //         content: `Failed to fetch GuildLB blacklist`,
    //     });
    //     return NextResponse.json(
    //         { success: false, error: "Failed to fetch GuildLB blacklist" },
    //         { status: 500 }
    //     );
    // }
    // const banned = await getBannedPlayers(0, 2000000000);
    // const alreadyBannedUUIDs = new Set(alrBanned.data.map(entry => entry.playerUuid));
    // for (const player of banned.players) {
    //     if (alreadyBannedUUIDs.has(player.uuid)) continue;
    //     await addGuildLBBlacklistEntry(player.uuid, player.reason, player.type);
    // }

    // const items = await getHypixelItems();
    // if (!items.success) {
    //     await FollowupMessage(interaction.token, {
    //         flags: MessageFlags.IsComponentsV2,
    //         components: [
    //             {
    //                 type: ComponentType.TextDisplay,
    //                 content: `<t:${Math.floor(timestamp.getTime() / 1000) + 60}:R>`
    //             }
    //         ]
    //     });
    //     return NextResponse.json(
    //         { success: false, error: "Failed to fetch Hypixel items" },
    //         { status: 500 }
    //     );
    // }
    // const bazaar = await getHypixelBazaar();
    // if (!bazaar.success) {
    //     await FollowupMessage(interaction.token, {
    //         flags: MessageFlags.IsComponentsV2,
    //         components: [
    //             {
    //                 type: ComponentType.TextDisplay,
    //                 content: `<t:${Math.floor(timestamp.getTime() / 1000) + 60}:R>`
    //             }
    //         ]
    //     });
    //     return NextResponse.json(
    //         { success: false, error: "Failed to fetch Hypixel bazaar" },
    //         { status: 500 }
    //     );
    // }

    // const prices = Object.entries(bazaar.bazaar.products).map(([key, value]) => {
    //     if (!items.items) return;
    //     const item = items.items.find(i => i.id === key);
    //     return {
    //         itemId: key,
    //         bazaarPrice: value.sell_summary.sort((a, b) => b.pricePerUnit - a.pricePerUnit)[0]?.pricePerUnit ?? 0,
    //         npcSellPrice: item?.npc_sell_price ?? 0,
    //     }
    // }).filter((p): p is NonNullable<typeof p> => p !== undefined).sort((a, b) => {
    //     const aReturn = a.bazaarPrice > 0 ? (a.npcSellPrice - a.bazaarPrice) / a.bazaarPrice : -Infinity;
    //     const bReturn = b.bazaarPrice > 0 ? (b.npcSellPrice - b.bazaarPrice) / b.bazaarPrice : -Infinity;
    //     return bReturn - aReturn;
    // });

    // const message = {
    //     flags: MessageFlags.IsComponentsV2,
    //     components: [
    //         {
    //             type: ComponentType.Container,
    //             accent_color: IsleofDucks.colours.main,
    //             components: [
    //                 {
    //                     type: ComponentType.TextDisplay,
    //                     content: `## BZ Flips to NPC`
    //                 },
    //                 { type: ComponentType.Separator },
    //                 {
    //                     type: ComponentType.TextDisplay,
    //                     content: [
    //                         "Item ID | Bazaar Price | NPC Sell Price",
    //                         "--------|--------------|----------------",
    //                         ...prices.slice(0, 20).map(p => `${p.itemId} | ${p.bazaarPrice} | ${p.npcSellPrice}`)
    //                     ].join("\n")
    //                 }
    //             ]
    //         }
    //     ]
    // } as RESTPostAPIChannelMessageJSONBody;

    // await FollowupMessage(interaction.token, message);

    // const test = await CreateNewTranscriptChannel(IsleofDucks.serverID, 2027);
    // if (!test.success) {
    //     await FollowupMessage(interaction.token, {
    //         flags: MessageFlags.IsComponentsV2,
    //         components: [
    //             {
    //                 type: ComponentType.TextDisplay,
    //                 content: `### Error:\n${test.message}`
    //             }
    //         ]
    //     });
    //     return NextResponse.json(
    //         { success: false, error: "Failed to create transcript channel" },
    //         { status: 500 }
    //     );
    // } else {
    //     await FollowupMessage(interaction.token, {
    //         flags: MessageFlags.IsComponentsV2,
    //         components: [
    //             {
    //                 type: ComponentType.TextDisplay,
    //                 content: `### Success:\nTranscript channel created successfully`
    //             }
    //         ]
    //     });
    // }

    await EditMessage("1588469960781598792", "1588469961385312429", {
        content: `**Total Survey Responses**\n1 Guild App`
    });

    return NextResponse.json(
        { success: true },
        { status: 200 }
    );
}
export const CommandData = {
    name: "test",
    description: "Test command",
    type: ApplicationCommandType.ChatInput,
}
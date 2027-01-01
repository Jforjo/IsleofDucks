import { sql } from "@vercel/postgres";
import { Permissions, Snowflake } from "discord-api-types/globals"
import { APIGuild, APIGuildMember, APIInteractionResponseCallbackData, APIMessage, APIMessageTopLevelComponent, APIUser, ChannelType, ComponentType, ForumLayoutType, OverwriteType, PermissionFlagsBits, RESTDeleteAPIChannelResult, RESTGetAPIChannelMessageResult, RESTGetAPIChannelMessagesQuery, RESTGetAPIChannelMessagesResult, RESTGetAPIChannelResult, RESTGetAPIGuildChannelsResult, RESTGetAPIGuildMemberResult, RESTGetAPIGuildMembersQuery, RESTGetAPIGuildMembersResult, RESTGetAPIGuildResult, RESTGetAPIWebhookWithTokenMessageResult, RESTPatchAPIChannelJSONBody, RESTPatchAPIChannelMessageJSONBody, RESTPatchAPIChannelMessageResult, RESTPatchAPIChannelResult, RESTPatchAPIGuildMemberJSONBody, RESTPatchAPIGuildMemberResult, RESTPatchAPIWebhookJSONBody, RESTPatchAPIWebhookResult, RESTPatchAPIWebhookWithTokenMessageJSONBody, RESTPatchAPIWebhookWithTokenMessageResult, RESTPostAPIChannelMessageJSONBody, RESTPostAPIChannelMessageResult, RESTPostAPIChannelMessagesThreadsResult, RESTPostAPIGuildChannelJSONBody, RESTPostAPIGuildChannelResult, RESTPostAPIGuildForumThreadsJSONBody, RESTPostAPIInteractionCallbackJSONBody, RESTPostAPIInteractionCallbackWithResponseResult, RESTPostAPIWebhookWithTokenJSONBody, RESTPostAPIWebhookWithTokenQuery, RESTPostAPIWebhookWithTokenResult, RESTPutAPIApplicationCommandsJSONBody, RESTPutAPIApplicationCommandsResult, RESTPutAPIApplicationGuildCommandsJSONBody, RESTPutAPIApplicationGuildCommandsResult, RouteBases, Routes } from "discord-api-types/v10";
import { calcCataLevel, getProfiles } from "./hypixelUtils";
import { SkyBlockProfileMember } from "@zikeji/hypixel/dist/types/Augmented/SkyBlock/ProfileMember";
import { checkMinecraftInDB, updateMinecraftPlayerDataExp, updateMinecraftUser } from "./utils";
import { AES, enc } from "crypto-ts";

export interface DiscordPermissions {
    create_instant_invite?: boolean;
    kick_members?: boolean;
    ban_members?: boolean;
    administrator?: boolean;
    manage_channels?: boolean;
    manage_guild?: boolean;
    add_reactions?: boolean;
    view_audit_log?: boolean;
    priority_speaker?: boolean;
    stream?: boolean;
    view_channel?: boolean;
    send_messages?: boolean;
    send_tts_messages?: boolean;
    manage_messages?: boolean;
    embed_links?: boolean;
    attach_files?: boolean;
    read_message_history?: boolean;
    mention_everyone?: boolean;
    use_external_emojis?: boolean;
    view_guild_insights?: boolean;
    connect?: boolean;
    speak?: boolean;
    mute_members?: boolean;
    deafen_members?: boolean;
    move_members?: boolean;
    use_vad?: boolean;
    change_nickname?: boolean;
    manage_nicknames?: boolean;
    manage_roles?: boolean;
    manage_webhooks?: boolean;
    manage_guild_expressions?: boolean;
    use_application_commands?: boolean;
    request_to_speak?: boolean;
    manage_events?: boolean;
    manage_threads?: boolean;
    create_public_threads?: boolean;
    create_private_threads?: boolean;
    use_external_stickers?: boolean;
    send_messages_in_threads?: boolean;
    start_embedded_activities?: boolean;
    moderate_members?: boolean;
    view_creator_monetization_analytics?: boolean;
    use_soundboard?: boolean;
    create_guild_expressions?: boolean;
    create_events?: boolean;
    use_external_sounds?: boolean;
    send_voice_messages?: boolean;
    send_polls?: boolean;
    use_external_apps?: boolean;
}

export const DISCORD_EPOCH = 1420070400000;

/**
 * Converts a snowflake ID string into a JS Date object using the provided epoch (in ms), or Discord's epoch if not provided
 * @param {Snowflake} snowflake The snowflake ID to convert
 * @param {number} [epoch=DISCORD_EPOCH] The epoch to use when converting the snowflake
 * @returns {Date} The Date object equivalent to the given snowflake ID
 */
export function ConvertSnowflakeToDate(snowflake: Snowflake, epoch: number = DISCORD_EPOCH): Date {
	// Convert snowflake to BigInt to extract timestamp bits
	// https://discord.com/developers/docs/reference#snowflakes
	const milliseconds = BigInt(snowflake) >> BigInt(22);
	return new Date(Number(milliseconds) + epoch);
}

export async function InstallGlobalCommands(
    commands: RESTPutAPIApplicationCommandsJSONBody
): Promise<RESTPutAPIApplicationCommandsResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    
    const endpoint = Routes.applicationCommands(process.env.DISCORD_CLIENT_ID);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'PUT',
        body: JSON.stringify(commands),
    });

    let data;
    try {
        data = await res.json() as RESTPutAPIApplicationCommandsResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await InstallGlobalCommands(commands);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function InstallGuildCommands(
    guildId: Snowflake,
    commands: RESTPutAPIApplicationGuildCommandsJSONBody
): Promise<RESTPutAPIApplicationGuildCommandsResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    
    const endpoint = Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, guildId);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'PUT',
        body: JSON.stringify(commands),
    });

    let data;
    try {
        data = await res.json() as RESTPutAPIApplicationGuildCommandsResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await InstallGuildCommands(guildId, commands);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function CreateChannel(
    guildId: Snowflake,
    options: RESTPostAPIGuildChannelJSONBody
): Promise<RESTPostAPIGuildChannelResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    
    const endpoint = Routes.guildChannels(guildId);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify(options),
    });

    let data;
    try {
        data = await res.json() as RESTPostAPIGuildChannelResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await CreateChannel(guildId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function EditChannel(
    channelId: Snowflake,
    options: RESTPatchAPIChannelJSONBody
): Promise<RESTPatchAPIChannelResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    
    const endpoint = Routes.channel(channelId);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'PATCH',
        body: JSON.stringify(options),
    });

    let data;
    try {
        data = await res.json() as RESTPatchAPIChannelResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                console.log(`EditChanel retrying in ${retryAfter} seconds`);
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await EditChannel(channelId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function DeleteChannel(channelId: Snowflake): Promise<RESTDeleteAPIChannelResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    
    const endpoint = Routes.channel(channelId);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'DELETE',
    });

    let data;
    try {
        data = await res.json() as RESTDeleteAPIChannelResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await DeleteChannel(channelId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function SendMessage(
    channelId: Snowflake,
    messageData: RESTPostAPIChannelMessageJSONBody,
    attachmentURLs?: {
        id: number,
        url: string,
        filename: string
    }[]
): Promise<RESTPostAPIChannelMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessages(channelId);
    const url = RouteBases.api + endpoint;

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(messageData));
    if (attachmentURLs) {
        await Promise.all(attachmentURLs.map(async (attachment) => {
            const blob = await fetch(attachment.url).then(res => res.blob());
            formData.append(`files[${attachment.id}]`, blob, attachment.filename);
        }));
    }

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'POST',
        body: formData,
    });

    let data;
    try {
        data = await res.json() as RESTPostAPIChannelMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await SendMessage(channelId, messageData);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function EditMessage(
    channelId: Snowflake,
    messageId: Snowflake,
    messageData: RESTPatchAPIChannelMessageJSONBody,
    attachmentURLs?: {
        id: number,
        url: string,
        filename: string
    }[]
): Promise<RESTPatchAPIChannelMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessage(channelId, messageId);
    const url = RouteBases.api + endpoint;

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(messageData));
    if (attachmentURLs) {
        await Promise.all(attachmentURLs.map(async (attachment) => {
            const blob = await fetch(attachment.url).then(res => res.blob());
            formData.append(`files[${attachment.id}]`, blob, attachment.filename);
        }));
    }

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'PATCH',
        body: formData,
    });

    let data;
    try {
        data = await res.json() as RESTPatchAPIChannelMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await EditMessage(channelId, messageId, messageData);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function DeleteMessage(
    channelId: Snowflake,
    messageId: Snowflake,
): Promise<RESTPatchAPIChannelMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessage(channelId, messageId);
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'DELETE',
    });

    if (res.status === 204) return;

    let data;
    try {
        data = await res.json() as RESTPatchAPIChannelMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await DeleteMessage(channelId, messageId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function CreateInteractionResponse(
    id: Snowflake,
    token: Snowflake,
    messageData: RESTPostAPIInteractionCallbackJSONBody
): Promise<RESTPostAPIInteractionCallbackWithResponseResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.interactionCallback(id, token);
    const url = RouteBases.api + endpoint;

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(messageData));

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'POST',
        body: formData,
    });

    if (res.status === 204) return;

    let data;
    try {
        data = await res.json() as RESTPostAPIInteractionCallbackWithResponseResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error(res);
        console.error("messageData", JSON.stringify(messageData, null, 2));
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await CreateInteractionResponse(id, token, messageData);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
        console.error(res);
        console.error("messageData", JSON.stringify(messageData, null, 2));
    }

    return data;
}
export async function FollowupMessage(
    token: Snowflake,
    messageData: RESTPatchAPIWebhookWithTokenMessageJSONBody,
    attachmentURLs?: {
        id: number,
        url: string,
        filename: string
    }[] | null,
    isComponentV2: boolean = false
): Promise<RESTPatchAPIWebhookWithTokenMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.webhookMessage(process.env.DISCORD_CLIENT_ID, token, "@original");
    const url = RouteBases.api + endpoint + (isComponentV2 ? '?with_components=true' : '');

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(messageData));
    if (attachmentURLs) {
        await Promise.all(attachmentURLs.map(async (attachment) => {
            const blob = await fetch(attachment.url).then(res => res.blob());
            formData.append(`files[${attachment.id}]`, blob, attachment.filename);
        }));
    }

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'PATCH',
        body: formData,
    });

    let data;
    try {
        data = await res.json() as RESTPatchAPIWebhookWithTokenMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
        console.error("messageData", JSON.stringify(messageData, null, 2));
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            console.log('FollowupMessage Retrying', retryAfter);
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await FollowupMessage(token, messageData, attachmentURLs, isComponentV2);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
        console.error("res", res);
        console.error("res", JSON.stringify(res, null, 2));
        console.error("messageData", JSON.stringify(messageData, null, 2));
    }

    return data;
}
export async function GetOringinalInteractionResponse(
    token: Snowflake
): Promise<RESTGetAPIWebhookWithTokenMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.webhookMessage(process.env.DISCORD_CLIENT_ID, token, "@original");
    const url = RouteBases.api + endpoint;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIWebhookWithTokenMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            console.log('GetOringinalInteractionResponse Retrying', retryAfter);
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetOringinalInteractionResponse(token);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
        console.error("res", res);
        console.error("res", JSON.stringify(res, null, 2));
    }

    return data;
}

export async function AddGuildMemberRole(
    guildId: Snowflake,
    memberId: Snowflake,
    roleId: Snowflake
): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMemberRole(guildId, memberId, roleId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'PUT',
    });
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await AddGuildMemberRole(guildId, memberId, roleId);
            }
        }
    }

    return res.status === 204;
}
export async function RemoveGuildMemberRole(
    guildId: Snowflake,
    memberId: Snowflake,
    roleId: Snowflake
): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMemberRole(guildId, memberId, roleId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'DELETE',
    });
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await RemoveGuildMemberRole(guildId, memberId, roleId);
            }
        }
    }

    return res.status === 204;
}

export async function ListGuildMembers(
    guildId: Snowflake,
    options: RESTGetAPIGuildMembersQuery
): Promise<RESTGetAPIGuildMembersResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMembers(guildId);
    const url = RouteBases.api + endpoint + '?' + new URLSearchParams(Object.entries(options)).toString();
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIGuildMembersResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await ListGuildMembers(guildId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function GetAllGuildMembers(
    guildId: Snowflake
): Promise<APIGuildMember[]> {
    const members: APIGuildMember[] = [];
    while (true) {
        const options = members[members.length - 1]?.user?.id ? {
            limit: 1000,
            after: members[members.length - 1].user.id
        } : {
            limit: 1000
        };
        const res = await ListGuildMembers(guildId, options);
        if (!res) break;
        members.push(...res);
        if (res.length < 1000) break;
    }
    return members;
}
export async function* GetAllGuildMembersGenerator(guildId: Snowflake): AsyncGenerator<APIGuildMember | undefined, undefined, void> {
    let members = await ListGuildMembers(guildId, {
        limit: 100,
    });
    let count = members ? members.length : 0;
    
    while (members) {
        yield members.pop();
        if (members.length === 0) {
            if (count < 100) break;
            members = await ListGuildMembers(guildId, {
                limit: 100,
                after: members[members.length - 1].user.id
            });
            count = members ? members.length : 0;
        }
    }
}

export async function GetGuildMember(
    guildId: Snowflake,
    userId: Snowflake
): Promise<RESTGetAPIGuildMemberResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMember(guildId, userId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIGuildMemberResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetGuildMember(guildId, userId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function BanGuildMember(guildId: Snowflake, userId: Snowflake, reason: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildBan(guildId, userId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'X-Audit-Log-Reason': reason
        },
        method: 'PUT',
    });

    return res.status === 204;
}
export async function RemoveBanGuildMember(guildId: Snowflake, userId: Snowflake, reason: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildBan(guildId, userId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'X-Audit-Log-Reason': reason
        },
        method: 'DELETE',
    });

    return res.status === 204;
}

export async function GetChannelMessage(channelId: Snowflake, messageId: Snowflake): Promise<RESTGetAPIChannelMessageResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessage(channelId, messageId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIChannelMessageResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetChannelMessage(channelId, messageId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function GetChannelMessages(channelId: Snowflake, options: RESTGetAPIChannelMessagesQuery): Promise<RESTGetAPIChannelMessagesResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessages(channelId);
    const url = RouteBases.api + endpoint + '?' + new URLSearchParams(Object.entries(options)).toString();
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIChannelMessagesResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetChannelMessages(channelId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function GetAllChannelMessages(channelId: Snowflake): Promise<APIMessage[]> {
    const messages: APIMessage[] = [];
    while (true) {
        const options = messages[messages.length - 1]?.id ? {
            limit: 100,
            after: messages[messages.length - 1].id
        } : {
            limit: 100
        };
        const res = await GetChannelMessages(channelId, options);
        if (!res) break;
        messages.push(...res);
        if (res.length < 100) break;
    }
    return messages;
}
export async function* GetMessagesAfterGenerator(channelId: Snowflake, messageId: Snowflake): AsyncGenerator<APIMessage | undefined, undefined, void> {
    let messages = await GetChannelMessages(channelId, {
        limit: 100,
        after: messageId
    });
    let count = messages ? messages.length : 0;
    
    while (messages) {
        yield messages.pop();
        if (messages.length === 0) {
            if (count < 100) break;
            messages = await GetChannelMessages(channelId, {
                limit: 100,
                after: messages[messages.length - 1].id
            });
            count = messages ? messages.length : 0;
        }
    }
}

export async function CreateThread(channelId: Snowflake, options: RESTPostAPIGuildForumThreadsJSONBody): Promise<RESTPostAPIChannelMessagesThreadsResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.threads(channelId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify(options),
    });

    let data;
    try {
        data = await res.json() as RESTPostAPIChannelMessagesThreadsResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await CreateThread(channelId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function ExecuteWebhook(
    webhookID: string | undefined,
    webhookToken: string | undefined,
    queryParms: RESTPostAPIWebhookWithTokenQuery,
    options: RESTPostAPIWebhookWithTokenJSONBody,
    attachmentURLs?: {
        id: number | string,
        url: string,
        filename: string
    }[]
): Promise<RESTPostAPIWebhookWithTokenResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');
    if (!webhookID) throw new Error('webhookID is not defined');
    if (!webhookToken) throw new Error('webhookToken is not defined');

    const endpoint = Routes.webhook(webhookID, webhookToken);
    const url = RouteBases.api + endpoint + '?' + new URLSearchParams(Object.entries(queryParms)).toString();

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(options));
    if (attachmentURLs) {
        await Promise.all(attachmentURLs.map(async (attachment) => {
            const blob = await fetch(attachment.url).then(res => res.blob());
            formData.append(`files[${attachment.id}]`, blob, attachment.filename);
        }));
    }

    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'POST',
        body: formData,
    });

    if (res.status === 204) return undefined;

    let data;
    try {
        data = await res.json() as RESTPostAPIWebhookWithTokenResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await ExecuteWebhook(webhookID, webhookToken, queryParms, options, attachmentURLs);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function GetGuildChannels(guildId: Snowflake): Promise<RESTGetAPIGuildChannelsResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildChannels(guildId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIGuildChannelsResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetGuildChannels(guildId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}
export async function GetChannel(channelId: Snowflake): Promise<RESTGetAPIChannelResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channel(channelId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
        },
        method: 'GET',
    });

    let data;
    try {
        data = await res.json() as RESTGetAPIChannelResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await GetChannel(channelId);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export const CheckChannelExists = {
    id: async function (guildId: Snowflake, channelID: Snowflake): Promise<
        {
            exists: false;
        } | {
            exists: true;
            channelID: Snowflake;
        }
    > {
        const channels = await GetGuildChannels(guildId);
        if (!channels) return { exists: false };

        const channel = channels.find(c => c.id === channelID);
        if (!channel) return { exists: false };

        return { exists: true, channelID: channel.id };
    },
    ids: async function (guildId: Snowflake, channelIDs: string[]): Promise<
        {
            exists: false;
        } | {
            exists: true;
            channelIDs: Snowflake[];
        }
    > {
        const channels = await GetGuildChannels(guildId);
        if (!channels) return { exists: false };

        const channelsFound = channels.filter(c => channelIDs.includes(c.id));
        if (!channelsFound) return { exists: false };

        return { exists: true, channelIDs: channelsFound.map(c => c.id) };
    },
    name: async function (guildId: Snowflake, channelName: string): Promise<
        {
            exists: false;
        } | {
            exists: true;
            channelID: Snowflake;
        }
    > {
        const channels = await GetGuildChannels(guildId);
        if (!channels) return { exists: false };

        const channel = channels.find(c => c.name === channelName);
        if (!channel) return { exists: false };

        return { exists: true, channelID: channel.id };
    },
    names: async function (guildId: Snowflake, channelNames: string[]): Promise<
        {
            exists: false;
        } | {
            exists: true;
            channelIDs: Snowflake[];
        }
    > {
        const channels = await GetGuildChannels(guildId);
        if (!channels) return { exists: false };

        const channelsFound = channels.filter(c => channelNames.includes(c.name ?? ""));
        if (!channelsFound || channelsFound.length === 0) return { exists: false };

        return { exists: true, channelIDs: channelsFound.map(c => c.id) };
    }
}

export async function UpdateWebhook(webhookID: Snowflake, options: RESTPatchAPIWebhookJSONBody): Promise<RESTPatchAPIWebhookResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.webhook(webhookID);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'PATCH',
        body: JSON.stringify(options),
    });

    let data;
    try {
        data = await res.json() as RESTPatchAPIWebhookResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await UpdateWebhook(webhookID, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function EditGuildMember(guildId: Snowflake, userId: Snowflake, options: RESTPatchAPIGuildMemberJSONBody): Promise<RESTPatchAPIGuildMemberResult | undefined> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMember(guildId, userId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'Content-Type': 'application/json',
        },
        method: 'PATCH',
        body: JSON.stringify(options),
    });

    let data;
    try {
        data = await res.json() as RESTPatchAPIGuildMemberResult;
    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err, null, 2));
        console.error("res", res);
    }
    
    if (!res.ok) {
        if (res.status === 429) {
            const retryAfter = res.headers.get('retry-after');
            if (retryAfter && !isNaN(Number(retryAfter))) {
                await new Promise(res => setTimeout(res, Number(retryAfter) * 1000));
                return await EditGuildMember(guildId, userId, options);
            }
        }
        console.error(data);
        console.error(JSON.stringify(data, null, 2));
    }

    return data;
}

export async function PinMessage(channelId: Snowflake, messageId: Snowflake, reason?: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessagesPin(channelId, messageId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'x-audit-log-reason': reason ?? '',
        },
        method: 'PUT',
    });

    return res.ok;
}
export async function UnpinMessage(channelId: Snowflake, messageId: Snowflake, reason?: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.channelMessagesPin(channelId, messageId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'x-audit-log-reason': reason ?? '',
        },
        method: 'DELETE',
    });

    return res.ok;
}


export async function TimeoutMember(guildId: Snowflake, memberId: Snowflake, duration: number, reason?: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMember(guildId, memberId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'x-audit-log-reason': reason ?? '',
            'Content-Type': 'application/json'
        },
        method: 'PATCH',
        body: JSON.stringify({ communication_disabled_until: new Date(Date.now() + duration * 1000).toISOString() })
    });

    return res.ok;
}

export async function UpdateNickname(guildId: Snowflake, memberId: Snowflake, nickname: string): Promise<boolean> {
    if (!process.env.DISCORD_CLIENT_ID) throw new Error('DISCORD_CLIENT_ID is not defined');
    if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is not defined');

    const endpoint = Routes.guildMember(guildId, memberId);
    const url = RouteBases.api + endpoint;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
            'x-audit-log-reason': `Updating nickname to ${nickname}`,
            'Content-Type': 'application/json'
        },
        method: 'PATCH',
        body: JSON.stringify({ nick: nickname })
    });

    return res.ok;
}

export function ToPermissions(permissions: DiscordPermissions): Permissions {
    // https://discord.com/developers/docs/topics/permissions
    let perms = 0;
    if (permissions.create_instant_invite === true)                  perms |= 0x1;
    if (permissions.kick_members === true)                           perms |= 0x2;
    if (permissions.ban_members === true)                            perms |= 0x4;
    if (permissions.administrator === true)                          perms |= 0x8;
    if (permissions.manage_channels === true)                        perms |= 0x10;
    if (permissions.manage_guild === true)                           perms |= 0x20;
    if (permissions.add_reactions === true)                          perms |= 0x40;
    if (permissions.view_audit_log === true)                         perms |= 0x80;
    if (permissions.priority_speaker === true)                       perms |= 0x100;
    if (permissions.stream === true)                                 perms |= 0x200;
    if (permissions.view_channel === true)                           perms |= 0x400;
    if (permissions.send_messages === true)                          perms |= 0x800;
    if (permissions.send_tts_messages === true)                      perms |= 0x1000;
    if (permissions.manage_messages === true)                        perms |= 0x2000;
    if (permissions.embed_links === true)                            perms |= 0x4000;
    if (permissions.attach_files === true)                           perms |= 0x8000;
    if (permissions.read_message_history === true)                   perms |= 0x10000;
    if (permissions.mention_everyone === true)                       perms |= 0x20000;
    if (permissions.use_external_emojis === true)                    perms |= 0x40000;
    if (permissions.view_guild_insights === true)                    perms |= 0x80000;
    if (permissions.connect === true)                                perms |= 0x100000;
    if (permissions.speak === true)                                  perms |= 0x200000;
    if (permissions.mute_members === true)                           perms |= 0x400000;
    if (permissions.deafen_members === true)                         perms |= 0x800000;
    if (permissions.move_members === true)                           perms |= 0x1000000;
    if (permissions.use_vad === true)                                perms |= 0x2000000;
    if (permissions.change_nickname === true)                        perms |= 0x4000000;
    if (permissions.manage_nicknames === true)                       perms |= 0x8000000;
    if (permissions.manage_roles === true)                           perms |= 0x10000000;
    if (permissions.manage_webhooks === true)                        perms |= 0x20000000;
    if (permissions.manage_guild_expressions === true)               perms |= 0x40000000;
    if (permissions.use_application_commands === true)               perms |= 0x80000000;
    if (permissions.request_to_speak === true)                       perms |= 0x100000000;
    if (permissions.manage_events === true)                          perms |= 0x200000000;
    if (permissions.manage_threads === true)                         perms |= 0x400000000;
    if (permissions.create_public_threads === true)                  perms |= 0x800000000;
    if (permissions.create_private_threads === true)                 perms |= 0x1000000000;
    if (permissions.use_external_stickers === true)                  perms |= 0x2000000000;
    if (permissions.send_messages_in_threads === true)               perms |= 0x4000000000;
    if (permissions.start_embedded_activities === true)              perms |= 0x8000000000;
    if (permissions.moderate_members === true)                       perms |= 0x10000000000;
    if (permissions.view_creator_monetization_analytics === true)    perms |= 0x20000000000;
    if (permissions.use_soundboard === true)                         perms |= 0x40000000000;
    if (permissions.create_guild_expressions === true)               perms |= 0x80000000000;
    if (permissions.create_events === true)                          perms |= 0x100000000000;
    if (permissions.use_external_sounds === true)                    perms |= 0x200000000000;
    if (permissions.send_voice_messages === true)                    perms |= 0x400000000000;
    if (permissions.send_polls === true)                             perms |= 0x2000000000000;
    if (permissions.use_external_apps === true)                      perms |= 0x4000000000000;
    return perms.toString();
}

export function formatNumber(num: number, decimals: number | null = 2): string {
    if (decimals === null) return num.toString();
    if (num >= 1_000_000_000_000) return parseFloat((num / 1_000_000_000_000).toFixed(decimals)) + 'T';
    if (num >= 1_000_000_000) return parseFloat((num / 1_000_000_000).toFixed(decimals)) + 'B';
    if (num >= 1_000_000) return parseFloat((num / 1_000_000).toFixed(decimals)) + 'M';
    if (num >= 1_000) return parseFloat((num / 1_000).toFixed(decimals)) + 'K';
    // if whole number then return as is
    if (num % 1 === 0) return num.toString();
    return num.toFixed(decimals);
}

export interface SuperlativeCallbackSuccess {
    success: true;
    value: number;
    formattedValue: string;
    current: number;
}

export interface SuperlativeCallbackError {
    success: false;
    message: string;
    ping?: boolean;
}

export async function getSuperlativeValue(
    uuid: string,
    formatValue: (value: number) => string
): Promise<SuperlativeCallbackError | SuperlativeCallbackSuccess> {
    let user = null;
    const { rows } = await sql`SELECT superlativestartingvalue, superlativecurrentvalue FROM minecraftplayerdata WHERE uuid=${uuid}`;
    if (rows.length > 0) user = rows[0];
    if (user === null) return {
        success: false,
        message: `User not found: ${uuid}`
    };
    let value = 0;
    if (user.superlativecurrentvalue != null) value = user.superlativecurrentvalue - user.superlativestartingvalue;
    return {
        success: true,
        value: value,
        formattedValue: formatValue(value),
        current: user.superlativecurrentvalue != null ? user.superlativecurrentvalue : user.superlativestartingvalue
    }
}
export async function updateSuperlativeValue(
    uuid: string,
    func: (profile: SkyBlockProfileMember) => number | undefined | Promise<number | undefined>
): Promise<number | {
    success: false;
    status?: number;
    message: string;
    ping?: boolean;
    retry?: number | null;
}> {
    let totalExp = 0;
    
    let value = 0;
    const profiles = await getProfiles(uuid);
    if (profiles.success === false) return profiles;

    for (const profile of profiles.profiles) {
        const temp = await func(profile.members[uuid]);
        if (temp && temp > 0) {
            if (value < temp) value = temp;
        }
        const exp = profile.members[uuid]?.leveling?.experience ?? 0;
        if (exp && exp > 0) {
            if (totalExp < exp) totalExp = exp;
        }
    }

    // const profileWithHighestExp = profiles.profiles.reduce((prev, current) => {
    //     const prevExp = prev.members[uuid]?.leveling?.experience ?? 0;
    //     const currentExp = current.members[uuid]?.leveling?.experience ?? 0;
    //     return (currentExp > prevExp) ? current : prev;
    // });
    // const apiInventory = isInventoryAPI(profileWithHighestExp.members[uuid]);
    // const apiCollection = isCollectionAPI(profileWithHighestExp.members[uuid]);
    // const apiSkills = isSkillsAPI(profileWithHighestExp.members[uuid]);
    // const apiPersonalVault = isPersonalVaultAPI(profileWithHighestExp.members[uuid]);
    // if ((!apiInventory || !apiCollection || !apiSkills || !apiPersonalVault) && ![
    //     "a49f060d103740debe7c19150287f6b0", // IsleofDuckbridge
    //     "d40b221c3915495cbd44b918d6bc4728", // IsleofDucklings
    //     "1478f55ac0834c309269aaf232df3008" // Duckieprincess
    // ].includes(uuid)) {
    //     const userRes = await getUsernameOrUUID(uuid);
    //     // Staff commands
    //     await SendMessage("843010831964438538", {
    //         flags: MessageFlags.IsComponentsV2,
    //         components: [
    //             {
    //                 type: ComponentType.Container,
    //                 accent_color: 0xFB9B00,
    //                 components: [
    //                     {
    //                         type: ComponentType.TextDisplay,
    //                         content: `## User missing APIs`
    //                     },
    //                     { type: ComponentType.Separator },
    //                     {
    //                         type: ComponentType.TextDisplay,
    //                         content: `**Username**: ${userRes.success ? userRes.name : "*failed to fetch username*"}\n` +
    //                             `**UUID**: ${uuid}`
    //                     },
    //                     {
    //                         type: ComponentType.TextDisplay,
    //                         content: `**Inventory**: ${apiInventory ? "✅" : "❌"}\n` +
    //                             `**Collection**: ${apiCollection ? "✅" : "❌"}\n` +
    //                             `**Skills**: ${apiSkills ? "✅" : "❌"}\n` +
    //                             `**Personal Vault**: ${apiPersonalVault ? "✅" : "❌"}`
    //                     },
    //                     { type: ComponentType.Separator },
    //                     {
    //                         type: ComponentType.TextDisplay,
    //                         content: `-# Detected through Superlative • <t:${Math.floor(Date.now() / 1000)}:F>`
    //                     }
    //                 ]
    //             }
    //         ]
    //     });
    // }

    const PlayerInDB = await checkMinecraftInDB(uuid);
    if (PlayerInDB) {
        // Superlative already has a limit on updates, so no need to check here
        // if (PlayerInDB.expupdated <= Date.now() - 1000 * 60 * 60) {
            // Update if it's been over an hour since last update
            await updateMinecraftPlayerDataExp(uuid, totalExp);
        // }
    } else {
        await updateMinecraftUser(uuid, {
            exp: totalExp,
            superlativelastupdated: 0,
            superlativecurrentvalue: null,
            superlativestartingvalue: null
        });
    }
    
    return value;
}

const ServerID = "823061629812867113";
const StaticIDs = {
    IsleofDucksBot: "1287662103414571009",
    Jforjo: "791380888197660722",
    Ducksicle: "474770139363934219",
    GiveawayBoat: "530082442967646230"
};
const Channels = {
    staffgeneral: "823077540654612492",
    staffcommands: "843010831964438538",
    support: "910160132233658408",
    carrierapps: "1004135601534152755",
    giveaways: "882151291340611605",
    reqgiveaways: "980520250766426142",
    flashgiveaways: "1066461763266154537",
    giveawaypayout: "1070783580617314434",
    duckoc: "1166902454496006196",
    ducklingoc: "1166900860224294932",
    nitroboosts: "982019701918035978",
    verification: "1287099048796356608",
    donationTotal: "1106671914509946942",
    banlist: "903871143662993408",
    guesstowin: "1132372503193473055",
    guildinfo: "1320463957273739274",
    strikelog: "903880334574256148",
    gexpLeaderboard: "961640422202028052"
};
const ChannelGroups = {
    tickets: "988883238292451378",
    carrytickets: "1004180629551845466",
    staff: "823077464040931338"
};

const Roles = {
    owner: "823071305795633163",
    admin: "824393734921650247",
    mod_duck: "886312078611206144",
    mod_duckling: "997610270262296717",
    service_management: "1021284854626779136",
    staff: "1004180925606805614",
    trainee: "992638050377142392",
    verified: "1287098228067664004",
    duck_guild_member: "933258162931400764",
    duckling_guild_member: "998380474407846000",
    guild_member: "1450726539594567791",
    new_guild_member: "1519212585495564329",
    immune: "1276013765405704266",
    booster: "881421446017056799",
    booster2x: "993257342848213126",
    chat_revive: "988892995329863710",
    giveaway: "882144884428013578",
    groups: {
        guild: "1004178428657930311",
        carrier: "1004178714734633020",
        utilities: "1004180318246412288",
        partyping: "1003245217077526528",
        activity: "1004175170812002384",
        donor: "1004177858534572082"
    },
    levels: [
        {
            id: "1411410585417154693",
            requirement: 48000
        },
        {
            id: "1328090605481627698",
            requirement: 44000
        },
        {
            id: "1328090513793880234",
            requirement: 40000
        },
        {
            id: "1328090470974230680",
            requirement: 36000
        },
        {
            id: "1328090385909809173",
            requirement: 32000
        },
        {
            id: "1328090310470795335",
            requirement: 28000
        },
        {
            id: "1328090223221149786",
            requirement: 24000
        },
        {
            id: "1328089436894007506",
            requirement: 0
        },
    ],
    carrier: {
        f4: "1004131288023830638",
        f6: "1004131419553005710",
        f7: "1004131451077406750",
        m3: "1004131539539468369",
        m6: "1004131581696422109",
        m7: "1004131601971675246",
        revenant: "1004131669487403078",
        tarantula: "1004131737795833936",
        sven: "1004131758616367225",
        voidgloom: "1004131845266493500",
        inferno: "1004131911263854713",
        kuudra2: "1119807379903623258",
        kuudra5: "1119807771458670654",
    },
    reaction: {
        partyping: [
            {
                id: "f1",
                role: "1367341590904836178",
                emoji: {
                    name: "f1",
                    id: "993373840744914994"
                }
            },
            {
                id: "f2",
                role: "1367342170289213470",
                emoji: {
                    name: "f2",
                    id: "993374018289803324"
                }
            },
            {
                id: "f3",
                role: "1367342276560289862",
                emoji: {
                    name: "f3",
                    id: "993374302189670482"
                }
            },
            {
                id: "f4",
                role: "1367342554336592013",
                emoji: {
                    name: "f4",
                    id: "993374418954895390"
                }
            },
            {
                id: "f5",
                role: "1367342642861441105",
                emoji: {
                    name: "f5",
                    id: "993374590342529024"
                }
            },
            {
                id: "f6",
                role: "1367342754463744031",
                emoji: {
                    name: "f6",
                    id: "993374890839248897"
                }
            },
            {
                id: "f7",
                role: "1367342876953935922",
                emoji: {
                    name: "f7",
                    id: "993374993088008212"
                }
            },
            {
                id: "m1",
                role: "1367343091572281436",
                emoji: {
                    name: "m1",
                    id: "993379795142447124"
                }
            },
            {
                id: "m2",
                role: "1367343201819689053",
                emoji: {
                    name: "m2",
                    id: "993379836833828888"
                }
            },
            {
                id: "m3",
                role: "1367343199974068236",
                emoji: {
                    name: "m3",
                    id: "993379969621295194"
                }
            },
            {
                id: "m4",
                role: "1367343204902506607",
                emoji: {
                    name: "m4",
                    id: "993380134855905300"
                }
            },
            {
                id: "m5",
                role: "1367343203120054353",
                emoji: {
                    name: "m5",
                    id: "993380146910347365"
                }
            },
            {
                id: "m6",
                role: "1367343197948346398",
                emoji: {
                    name: "m6",
                    id: "993380158696333312"
                }
            },
            {
                id: "m7",
                role: "1367343195159269396",
                emoji: {
                    name: "m7",
                    id: "993380168632639568"
                }
            },
            {
                id: "fishwater",
                role: "1367681222326616215",
                emoji: {
                    name: "emperorskull",
                    id: "1367680897091899413"
                }
            },
            {
                id: "fishlava",
                role: "1002999878890311771",
                emoji: {
                    name: "lava",
                    id: "1002994437644898314"
                }
            },
            {
                id: "fishevent",
                role: "1002999651584200835",
                emoji: {
                    name: "megalodon",
                    id: "1002995283485012099"
                }
            },
            {
                id: "kuudra1",
                role: "1085780744128958555",
                emoji: {
                    name: "basic",
                    id: "1085779101584986212"
                }
            },
            {
                id: "kuudra2",
                role: "1085781441121636465",
                emoji: {
                    name: "hot",
                    id: "1085778751507419196"
                }
            },
            {
                id: "kuudra3",
                role: "1085781135537213520",
                emoji: {
                    name: "burning",
                    id: "1085778750240739378"
                }
            },
            {
                id: "kuudra4",
                role: "1085781531668262952",
                emoji: {
                    name: "fiery",
                    id: "1085778748076462190"
                }
            },
            {
                id: "kuudra5",
                role: "1085781213404479518",
                emoji: {
                    name: "infernal",
                    id: "1085778746650406922"
                }
            },
            {
                id: "diana",
                role: "1003000369015689306",
                emoji: {
                    name: "diana",
                    id: "1087588824944754759"
                }
            },
            {
                id: "dragon",
                role: "1085781026929918064",
                emoji: {
                    name: "edrag",
                    id: "989041893344153620"
                }
            },
            {
                id: "bestiary",
                role: "1367683516338405499",
                emoji: {
                    name: "bestiary",
                    id: "1367685221230710874"
                }
            },
            {
                id: "mineshaft",
                role: "1304830215561678848",
                emoji: {
                    name: "mineshaft",
                    id: "1367685459588939876"
                }
            },
            {
                id: "random",
                role: "1367344619079335987",
                emoji: {
                    name: "other",
                    id: "1367685881678397541"
                }
            },
        ],
        general: [
            {
                id: "announcements",
                role: "908496520809160805",
                emoji: {
                    name: "announcement",
                    id: "1368346213459427389"
                }
            },
            {
                id: "giveaway",
                role: "882144884428013578",
                emoji: {
                    name: "giveaway",
                    id: "1368346244275114046"
                }
            },
            {
                id: "event",
                role: "912107961164369971",
                emoji: {
                    name: "event",
                    id: "1368346864461811864"
                }
            },
            {
                id: "splash",
                role: "927088424408735764",
                emoji: {
                    name: "splash",
                    id: "1048865701068292136"
                }
            },
            {
                id: "partner",
                role: "960328108462997534",
                emoji: {
                    name: "partner",
                    id: "1368347024084176926"
                }
            },
            {
                id: "chat",
                role: "988892995329863710",
                emoji: {
                    name: "chat",
                    id: "1368347056288043059"
                }
            },
        ]
    },
    donor: [
        {
            id: "823071749137629265",
            requirement: 10_000_000
        },
        {
            id: "823071806835523624",
            requirement: 50_000_000
        },
        {
            id: "982001040142528512",
            requirement: 100_000_000
        },
        {
            id: "1368319005051322489",
            requirement: 500_000_000
        },
        {
            id: "1368319830025048224",
            requirement: 1_000_000_000
        }
    ],
    activity: [
        {
            tier: 10,
            role: "983215795884683304"
        },
        {
            tier: 9,
            role: "983215827111264256"
        },
        {
            tier: 8,
            role: "983212794008711188"
        },
        {
            tier: 7,
            role: "983212803705933854"
        },
        {
            tier: 6,
            role: "983212798072995852"
        },
        {
            tier: 5,
            role: "983212199747133470"
        },
        {
            tier: 4,
            role: "983212181501919243"
        },
        {
            tier: 3,
            role: "983212247142785074"
        },
        {
            tier: 2,
            role: "983211898868752445"
        },
        {
            tier: 1,
            role: "983211131894128640"
        },
        {
            tier: 0,
            role: "985708515484114966"
        }
    ]
};
const TicketTypes = [
    {
        id: "duckapp",
        name: "Duck Application",
        catagory: ChannelGroups.tickets,
        ticketName: "duck",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        // Can't open a ticket if one of the following is already open (ticketName + "-" + username)
        excludes: [
            "duck",
            "duckling"
        ]
    },
    {
        id: "ducklingapp",
        name: "Duckling Application",
        catagory: ChannelGroups.tickets,
        ticketName: "duckling",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        // Can't open a ticket if one of the following is already open (ticketName + "-" + username)
        excludes: [
            "duck",
            "duckling"
        ]
    },
    {
        id: "support",
        name: "Support",
        catagory: ChannelGroups.tickets,
        ticketName: "support",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        excludes: [
            "support"
        ]
    },
    {
        id: "sponsor",
        name: "Sponsor Giveaway",
        catagory: ChannelGroups.tickets,
        ticketName: "sponsor",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        excludes: [
            "sponsor"
        ]
    },
    {
        id: "claim",
        name: "Claim Giveaway",
        catagory: ChannelGroups.tickets,
        ticketName: "claim",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        excludes: [
            "claim"
        ]
    },
    {
        id: "carrierapp",
        name: "Carrier Application",
        catagory: ChannelGroups.tickets,
        ticketName: "carrier",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        excludes: [
            "carrier"
        ]
    },
    {
        id: "carry",
        name: "Carry Request",
        catagory: ChannelGroups.carrytickets,
        ticketName: "carry",
        denyRoles: [
            Roles.activity.sort((a, b) => a.tier - b.tier)[0].role
        ],
        excludes: [
            "carry"
        ]
    }
];
const TranscriptForum = {
    tags: [
        {
            id: "duckapp",
            name: "Duck Application",
            emoji_name: "🦆",
            moderated: true
        },
        {
            id: "ducklingapp",
            name: "Duckling Application",
            emoji_name: "🦆",
            moderated: true
        },
        {
            id: "support",
            name: "Support",
            emoji_name: "🎟️",
            moderated: true
        },
        {
            id: "sponsor",
            name: "Sponsor Giveaway",
            emoji_name: "💰",
            moderated: true
        },
        {
            id: "claim",
            name: "Giveaway Claim",
            emoji_name: "🎉",
            moderated: true
        },
        {
            id: "carrierapp",
            name: "Carrier Application",
            emoji_id: "993695057850925066",
            moderated: true
        },
        {
            id: "carry",
            name: "Carry",
            emoji_id: "993695057850925066",
            moderated: true
        }
    ]
};
const Surveys = [
    {
        id: "guildapp",
        name: "Guild App",
        description: "Please take a moment to complete this brief survey while you wait for assistance from a staff member.",
        internalDescription: "Survey presented after players open a guild application ticket",
        questions: [
            {
                question: "Where did you find our guild?",
                options: [
                    [
                        {
                            id: "discord",
                            name: "SBZ/SBS Discord",
                            type: "button"
                        },
                        {
                            id: "forum",
                            name: "Forums",
                            type: "button"
                        },
                        {
                            id: "hypixel",
                            name: "On Hypixel",
                            type: "button"
                        },
                        {
                            id: "friend",
                            name: "A Friend",
                            type: "button"
                        },
                        {
                            id: "returning",
                            name: "I'm a Returning Member",
                            type: "button"
                        }
                    ],
                    [
                        {
                            id: "other",
                            name: "Other",
                            type: "shorttext"
                        }
                    ]
                ]
            }
        ]
    }
];

const RoleGroups = [
    {
        name: "guild",
        id: Roles.groups.guild,
        roles: [
            Roles.immune,
            Roles.duck_guild_member,
            Roles.duckling_guild_member,
            Roles.guild_member,
            ...Roles.levels.map(l => l.id),
        ]
    },
    {
        name: "donor",
        id: Roles.groups.donor,
        roles: Roles.donor.map(d => d.id)
    },
    {
        name: "carrier",
        id: Roles.groups.carrier,
        roles: Roles.carrier ? Object.values(Roles.carrier) : []
    },
    {
        name: "utilities",
        id: Roles.groups.utilities,
        roles: [
            Roles.verified,
            ...Roles.reaction.general.map(r => r.role),
        ]
    },
    {
        name: "partyping",
        id: Roles.groups.partyping,
        roles: Roles.reaction.partyping.map(r => r.role)
    },
    {
        name: "activity",
        id: Roles.groups.activity,
        roles: Roles.activity.map(r => r.role)
    }
];

const BanlistTypes = [
    "SCAMMING",
    "CHEATING",
    "TOXICITY",
    "ALT_ABUSE",
    "OTHER"
] as const;

export const IsleofDucks = {
    colours: {
        main: 0xFB9B00,
        error: 0xB00020
    },
    serverID: ServerID,
    staticIDs: StaticIDs,
    channels: Channels,
    channelGroups: ChannelGroups,
    ticketTypes: TicketTypes,
    transcriptForum: TranscriptForum,
    roles: Roles,
    roleGroups: RoleGroups,
    surveys: Surveys,
    banlistTypes: BanlistTypes,
}

export const CarrierRequirements = {
    f4: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.catacombs?.tier_completions?.[4] ?? 0 ) >= 100,
        cata: true,
    }),
    f6: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.catacombs?.tier_completions?.[6] ?? 0 ) >= 200,
        cata: calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0) >= 30,
    }),
    f7: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.catacombs?.tier_completions?.[7] ?? 0 ) >= 300,
        cata: calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0) >= 35,
    }),
    m3: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.master_catacombs?.tier_completions?.[3] ?? 0 ) >= 100,
        cata: calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0) >= 35,
    }),
    m6: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.master_catacombs?.tier_completions?.[6] ?? 0 ) >= 200,
        cata: calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0) >= 40,
    }),
    m7: (profile: SkyBlockProfileMember) => ({
        runs: ( profile?.dungeons?.dungeon_types?.master_catacombs?.tier_completions?.[7] ?? 0 ) >= 300,
        cata: calcCataLevel(profile?.dungeons?.dungeon_types?.catacombs?.experience ?? 0) >= 45,
    }),
    // These have no requirements that you can check for in the API
    revenant: (profile: SkyBlockProfileMember) => !!profile,
    tarantula: (profile: SkyBlockProfileMember) => !!profile,
    sven: (profile: SkyBlockProfileMember) => !!profile,
    voidgloom: (profile: SkyBlockProfileMember) => !!profile,
    inferno: (profile: SkyBlockProfileMember) => !!profile,
    kuudra2: (profile: SkyBlockProfileMember) => !!profile,
    kuudra5: (profile: SkyBlockProfileMember) => !!profile,
}

export type CarrierAppChoicesType =
    "f4" |
    "f6" |
    "f7" |
    "m3" |
    "m6" |
    "m7" |
    "revenant" |
    "tarantula" |
    "sven" |
    "voidgloom" |
    "inferno" |
    "kuudra2" |
    "kuudra5"
;
export const CarrierAppChoices: CarrierAppChoicesType[] = [
    "f4",
    "f6",
    "f7",
    "m3",
    "m6",
    "m7",
    "revenant",
    "tarantula",
    "sven",
    "voidgloom",
    "inferno",
    "kuudra2",
    "kuudra5"
];

export function jsonToBitfield<T extends string>(flags: Record<T, boolean>, keys: T[]): number {
    return keys.reduce((bitfield, key, index) => {
        return flags[key] ? bitfield | (1 << index) : bitfield;
    }, 0);
}
export function bitfieldToJson<T extends string>(bitfield: number, keys: T[]): Record<T, boolean> {
    return keys.reduce((acc, key, index) => {
        acc[key] = Boolean(bitfield & (1 << index));
        return acc;
    }, {} as Record<T, boolean>);
}

export const CloseTicketPermissions = {
    duckapp: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
        IsleofDucks.roles.trainee,
    ]),
    ducklingapp: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
        IsleofDucks.roles.trainee,
    ]),
    support: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
    ]),
    sponsor: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
    ]),
    claim: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
    ]),
    carrierapp: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
    ]),
    carry: new Set([
        IsleofDucks.roles.admin,
        IsleofDucks.roles.mod_duck,
        IsleofDucks.roles.mod_duckling,
        IsleofDucks.roles.service_management,
    ]),
}

export interface Superlative {
    id: string;
    title: string;
    start: number;
    callback?: (
        uuid: string
    ) => Promise<SuperlativeCallbackError | SuperlativeCallbackSuccess>;
    update?: (
        uuid: string
    ) => Promise<number | {
        success: false;
        status?: number;
        message: string;
        ping?: boolean;
        retry?: number | null;
    }>;
    ranks?: {
        ducks: {
            id: string;
            name: string;
            requirement: number;
        }[],
        ducklings: {
            id: string;
            name: string;
            requirement: number;
        }[],
    };
}

export const Emojis = {
    yes: "<:yes:1288141736756908113>",
    no: "<:no:1288141853018951811>",
    up: "<:up:1319369863323451502>",
    down: "<:down:1319369715780423691>",
    guildlb: "<:guildlb:1547890070701342720>"
}


export interface Embed {
    title?: string;
    description?: string;
    fields?: {
        name: string;
        value: string;
        inline?: boolean;
    }[];
    color: number;
    footer?: {
        text: string;
    };
    timestamp?: string;
    image?: {
        url: string;
    };
    thumbnail?: {
        url: string;
    }
}
export async function CheckEmbedExists(embedID: string): Promise<boolean> {
    const { rows } = await sql`SELECT name FROM embeds WHERE name = ${embedID}`;
    return rows.length > 0;
}
export async function GetAllEmbeds(): Promise<string[]> {
    const { rows } = await sql`SELECT name FROM embeds`;
    return rows.map(row => row.name);
}
export async function GetEmbedData(embedID: string): Promise<{
    success: false;
    message: string;
} | {
    success: true;
    content: string | undefined;
    embeds: any;
    components?: any;
    attachments?: any;
}> {
    const { rows } = await sql`
        SELECT
            content,
            resolve_template_json(data) AS data,
            resolve_template_json(components) AS components,
            resolve_template_json(attachments) AS attachments
        FROM embeds
        WHERE name = ${embedID}
    `;
    if (rows.length === 0) {
        return {
            success: false,
            message: "Embed not found",
        };
    }
    return {
        success: true,
        content: rows[0].content === null ? undefined : rows[0].content,
        embeds: rows[0].data,
        components: rows[0].components,
        attachments: rows[0].attachments
    }
}
export async function EditEmbedData(embedID: string, content: string | null, embeds: string | null, components?: string, attachments?: string): Promise<void> {
    await sql`UPDATE embeds SET content = ${content}, data = ${embeds}, components = ${components ?? null}, attachments = ${attachments ?? null} WHERE name = ${embedID}`;
}
export async function CreateEmbedData(embedID: string, content: string | null, embeds: string | null, components?: string, attachments?: string): Promise<void> {
    await sql`INSERT INTO embeds (name, content, data, components, attachments) VALUES (${embedID}, ${content}, ${embeds}, ${components ?? null}, ${attachments ?? null})`;
}
export async function DeleteEmbedData(embedID: string): Promise<void> {
    await sql`DELETE FROM embeds WHERE name = ${embedID}`;
}

export async function GetCurrentTranscript(): Promise<{
    channelId: Snowflake;
    tags: {
        id: string;
        name: string;
    }[];
    surveyId: Snowflake;
} | undefined> {
    const year = new Date().getUTCFullYear();
    const { rows } = await sql`SELECT tags, channelid, surveyid FROM transcriptchannels WHERE year = ${year}`;
    if (rows.length === 0) return;
    return {
        channelId: rows[0].channelid.toString(),
        tags: rows[0].tags,
        surveyId: rows[0].surveyid.toString(),
    };
}

export async function CreateNewTranscriptChannel(guildId: Snowflake, year: number): Promise<{
    success: true;
} | {
    success: false;
    message: string;
}> {
    const { rows } = await sql`SELECT channelid FROM transcriptchannels WHERE year = ${year}`;
    if (!(!rows || rows.length === 0)) return { success: false, message: "Transcript channel already exists" };

    const channel = await CreateChannel(guildId, {
        name: `ticket-transcripts-${year}`,
        type: ChannelType.GuildForum,
        parent_id: IsleofDucks.channelGroups.staff,
        available_tags: TranscriptForum.tags,
        default_forum_layout: ForumLayoutType.ListView,
        permission_overwrites: [
            {
                id: guildId,
                type: OverwriteType.Role,
                deny: PermissionFlagsBits.ViewChannel.toString(),
            },
            {
                id: IsleofDucks.roles.staff,
                type: OverwriteType.Role,
                allow: PermissionFlagsBits.ViewChannel.toString(),
            }
        ]
    });

    if (!channel || channel.type !== ChannelType.GuildForum) return { success: false, message: "Failed to create transcript channel" };

    const survey = Surveys.find(s => s.id === "guildapp");
    if (!survey) return { success: false, message: "Survey not found" };

    const thread = await CreateThread(channel.id, {
        name: "Survey Responses",
        message: {
            content: `**Total Survey Responses**\n0 ${survey.name}`,
            embeds: [
                {
                    title: survey.name,
                    description: survey.internalDescription,
                    fields: survey.questions.map(q => ({
                        name: q.question,
                        value: q.options.flat().map(option => `0 ${option.name}`).join("\n"),
                    })),
                    color: 0xFB9B00,
                }
            ]
        }
    });

    if (!thread || thread.type !== ChannelType.PublicThread) return { success: false, message: "Failed to create transcript thread" };

    await PinMessage(channel.id, thread.id);

    const channelTags = channel.available_tags.map(tag => {
        const t = TranscriptForum.tags.find(t => t.name === tag.name);
        if (!t) return;
        return {
            id: tag.id,
            name: t.id
        };
    }).filter(tag => tag !== undefined);

    await sql`INSERT INTO transcriptchannels (year, channelid, tags, surveyid) VALUES (${year}, ${channel.id}, ${JSON.stringify(channelTags)}, ${thread.id})`;

    await UpdateWebhook("1320694367622533232", {
        channel_id: channel.id
    });

    await PinMessage(channel.id, thread.id);

    return { success: true };
}

export async function getUserDetails(accessToken: string, refreshToken: string, tries: number = 0): Promise<{
    success: false;
    message: string;
    status: number;
} | {
    success: true;
    user: APIUser
}> {
    if (tries >= 1) return {
        success: false,
        message: "return",
        status: 400
    }
    const url = RouteBases.api + Routes.user();
    const res = await fetch(url, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
    if (!res.ok) {
        if (res.status === 401) {
            const newAccessTokenRes = await getNewAccessToken(refreshToken);
            if (newAccessTokenRes.success) {
                const newRes = await getUserDetails(newAccessTokenRes.accessToken, refreshToken, tries + 1);
                if (!newRes.success && newRes.message === "return") return {
                    success: false,
                    message: `Failed to fetch user details: ${res.statusText}`,
                    status: res.status
                }
                return newRes;
            } else {
                return {
                    success: false,
                    message: newAccessTokenRes.message || "Failed to refresh access token",
                    status: res.status
                };
            }
        }
        return {
            success: false,
            message: `Failed to fetch user details: ${res.statusText}`,
            status: res.status
        };
    }
    const data = await res.json() as APIUser;
    if (!("id" in data)) return {
        success: false,
        message: "User not found",
        status: 404
    };
    return {
        success: true,
        user: data as APIUser
    };
}

export async function getUsersGuilds(discordId: string): Promise<{
    success: false;
    message: string;
    status: number;
} | {
    success: true;
    guilds: APIGuild[];
}> {
    const accessTokenRes = await getUserAccessToken(discordId);
    if (!accessTokenRes.success) return {
        success: false,
        message: accessTokenRes.message,
        status: 500
    };
    const { accessToken } = accessTokenRes;

    const url = RouteBases.api + Routes.userGuilds();
    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
    const data = await res.json() as RESTGetAPIGuildResult[];
    if (!res.ok) return {
        success: false,
        message: `Failed to fetch guilds: ${res.statusText}`,
        status: res.status
    };
    return {
        success: true,
        guilds: data
    };
}

export async function getNewAccessToken(refreshToken: string): Promise<{
    success: false;
    message: string;
    status: number;
} | {
    success: true;
    accessToken: string;
    expiresIn: number;
}> {
    if (!process.env.DISCORD_CLIENT_ID || !process.env.DISCORD_CLIENT_SECRET) {
        return {
            success: false,
            message: "Discord client ID or secret not set",
            status: 500
        };
    }

    const url = RouteBases.api + Routes.oauth2TokenExchange();
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            client_id: process.env.DISCORD_CLIENT_ID!,
            client_secret: process.env.DISCORD_CLIENT_SECRET!,
            grant_type: "refresh_token",
            refresh_token: refreshToken,
        }).toString(),
    })
    const data = await res.json();
    if (!res.ok) return {
        success: false,
        message: "error" in data ? data.error : ( "message" in data ? data.message : `Failed to refresh access token: ${res.statusText}` ),
        status: res.status
    };
    return {
        success: true,
        accessToken: data.access_token,
        expiresIn: data.expires_in,
    };
}
export async function getUserAccessToken(discordId: string): Promise<{
    success: false;
    message: string;
} | {
    success: true;
    accessToken: string;
}> {
    if (!process.env.ENCRYPTION_KEY) return {
        success: false,
        message: "Encryption key not set"
    }
    const { rows } = await sql`SELECT accesstoken, refreshtoken, tokenexpire FROM discorduserdata WHERE discordid = ${discordId}`;
    if (rows.length === 0) {
        return {
            success: false,
            message: "User not found"
        };
    }
    const { tokenexpire } = rows[0];
    const accesstoken = AES.decrypt(rows[0].accesstoken, process.env.ENCRYPTION_KEY!).toString(enc.Utf8);
    const refreshtoken = AES.decrypt(rows[0].refreshtoken, process.env.ENCRYPTION_KEY!).toString(enc.Utf8);
    console.log("before", rows[0].accesstoken);
    console.log("after", accesstoken);
    if (Date.now() > tokenexpire) {
        const res = await getNewAccessToken(refreshtoken);
        if (!res.success) return {
            success: false,
            message: res.message || "Failed to refresh access token"
        };
        const { accessToken: newAccessToken, expiresIn: newExpiresIn } = res;
        await sql`UPDATE discorduserdata SET accesstoken = ${AES.encrypt(newAccessToken, process.env.ENCRYPTION_KEY!).toString()}, refreshtoken = ${AES.encrypt(refreshtoken, process.env.ENCRYPTION_KEY!).toString()}, tokenexpire = ${Date.now() + newExpiresIn * 1000} WHERE discordid = ${discordId}`;
        return {
            success: true,
            accessToken: newAccessToken
        };
    }
    return {
        success: true,
        accessToken: accesstoken
    };
}

export function ErrorEmbed(description: string, timestamp?: ReturnType<typeof ConvertSnowflakeToDate>, component?: false): APIInteractionResponseCallbackData;
export function ErrorEmbed(description: string, timestamp?: ReturnType<typeof ConvertSnowflakeToDate>, component?: true): APIMessageTopLevelComponent[];
export function ErrorEmbed(description: string, timestamp?: ReturnType<typeof ConvertSnowflakeToDate>, component?: boolean): APIInteractionResponseCallbackData | APIMessageTopLevelComponent[] {
    if (component) {
        return [
            {
                type: ComponentType.Container,
                accent_color: IsleofDucks.colours.error,
                components: [
                    {
                        type: ComponentType.TextDisplay,
                        content: "## Something went wrong!",
                    },
                    { type: ComponentType.Separator },
                    {
                        type: ComponentType.TextDisplay,
                        content: description
                    },
                    { type: ComponentType.Separator },
                    {
                        type: ComponentType.TextDisplay,
                        content: `-# ${timestamp ? `Response time: ${Date.now() - timestamp.getTime()}ms • ` : ""}<t:${Math.floor(Date.now() / 1000)}:F>`
                    }
                ]
            }
        ]
    }
    return {
        embeds: [
            {
                title: "Something went wrong!",
                description: description,
                color: IsleofDucks.colours.error,
                footer: timestamp && {
                    text: `Response time: ${Date.now() - timestamp.getTime()}ms`,
                },
                timestamp: new Date().toISOString()
            }
        ]
    }
}

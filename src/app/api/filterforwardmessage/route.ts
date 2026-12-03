import { DeleteMessage, GetChannelMessage, IsleofDucks, TimeoutMember } from "@/discord/discordUtils";
import { ComponentType, MessageFlags, MessageReferenceType } from "discord-api-types/v10";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest): Promise<Response> {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.includes('Bearer ')) {
        return Response.json({
            success: false,
            message: "Missing authorization header"
        });
    }
    const APIKey = authHeader.split(' ')[1];
    if (!process.env.BRIDGE_API_KEY) throw new Error('BRIDGE_API_KEY is not defined');
    if (APIKey !== process.env.BRIDGE_API_KEY) {
        return Response.json({
            success: false,
            message: "Invalid API key"
        });
    }

    const params = request.nextUrl.searchParams;
    const channelid = params.get("channelid");
    const messageid = params.get("messageid");
    if (!channelid || !messageid) {
        return Response.json({
            success: false,
            message: "Missing channelid or messageid"
        });
    }

    console.log("Fetching message with channelid:", channelid, "and messageid:", messageid);
    const message = await GetChannelMessage(channelid, messageid);
    if (!message) {
        return Response.json({
            success: false,
            message: "Message not found"
        });
    }

    if (!message.message_reference || !message.message_snapshots) {
        return Response.json({
            success: false,
            message: "Message is not a forward"
        });
    }
    if (message.message_reference.type !== MessageReferenceType.Forward) {
        return Response.json({
            success: false,
            message: "Message is not a forward"
        });
    }

    const forwardMessage = message.message_snapshots[0];
    if (!forwardMessage) {
        return Response.json({
            success: false,
            message: "Forwarded message not found"
        });
    }

    if (forwardMessage.message.flags && forwardMessage.message.flags & MessageFlags.IsComponentsV2) {
        if (!forwardMessage.message.components) return Response.json({
            success: false,
            message: "Forwarded message has no components"
        });
        for (const component of forwardMessage.message.components) {
            if (component.type === ComponentType.Container) {
                for (const subComponent of component.components) {
                    if (subComponent.type === ComponentType.MediaGallery) {
                        await DeleteMessage(channelid, messageid);
                        await TimeoutMember(IsleofDucks.serverID, message.author.id, 60 * 60, "Forwarded message has a media gallery");
                        return Response.json({
                            success: true,
                            message: "Forwarded message has a media gallery"
                        });
                    }
                }
            } else if (component.type === ComponentType.MediaGallery) {
                await DeleteMessage(channelid, messageid);
                await TimeoutMember(IsleofDucks.serverID, message.author.id, 60 * 60, "Forwarded message has a media gallery");
                return Response.json({
                    success: true,
                    message: "Forwarded message has a media gallery"
                });
            }
        }
    } else {
        if (forwardMessage.message.attachments && forwardMessage.message.attachments.length > 0) {
            await DeleteMessage(channelid, messageid);
            await TimeoutMember(IsleofDucks.serverID, message.author.id, 60 * 60, "Forwarded message has attachments");
            return Response.json({
                success: true,
                message: "Forwarded message has attachments"
            });
        }
    }

    return Response.json({
        success: false,
        message: "Forwarded message has no media gallery or attachments"
    });
}
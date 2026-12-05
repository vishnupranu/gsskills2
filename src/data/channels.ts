import type { ChannelId } from '../types';
import type { BrandId } from '../components/icons';
import { inkOn } from '../data/courseTypes';

export type ChannelKind = 'intent' | 'copy-open' | 'copy' | 'mailto' | 'sms';

export interface Channel {
  id: ChannelId;
  name: string;
  /** brand colour of the tile */
  color: string;
  /** glyph colour on the tile */
  ink: string;
  brand?: BrandId;
  kind: ChannelKind;
  popular?: boolean;
  /** URL to open (for copy-open channels this is the app/site to open after copying) */
  appUrl?: string;
  hint?: string;
}

const ch = (
  id: ChannelId,
  name: string,
  color: string,
  brand: BrandId | undefined,
  kind: ChannelKind,
  extra: Partial<Channel> = {},
): Channel => ({ id, name, color, ink: inkOn(color), brand, kind, ...extra });

export const CHANNELS: Channel[] = [
  ch('whatsapp', 'WhatsApp', '#25d366', 'whatsapp', 'intent', {
    popular: true,
    hint: 'Opens WhatsApp with your message ready to send to any contact or group.',
  }),
  ch('facebook', 'Facebook', '#0866ff', 'facebook', 'intent', { popular: true }),
  ch('x', 'X', '#0b0c0f', 'x', 'intent', { popular: true }),
  ch('linkedin', 'LinkedIn', '#0a66c2', 'linkedin', 'copy-open', {
    popular: true,
    appUrl: 'https://www.linkedin.com/feed/?shareActive=true',
    hint: 'LinkedIn does not accept pre-filled text — we copy your message so you can paste it into the post.',
  }),
  ch('telegram', 'Telegram', '#26a5e4', 'telegram', 'intent', { popular: true }),
  ch('instagram', 'Instagram', '#e1306c', 'instagram', 'copy-open', {
    popular: true,
    appUrl: 'https://www.instagram.com/',
    hint: 'Instagram has no share link — your message is copied, paste it into a DM, story or bio.',
  }),
  ch('threads', 'Threads', '#0b0c0f', 'threads', 'intent'),
  ch('messenger', 'Messenger', '#0a7cff', 'messenger', 'copy-open', {
    appUrl: 'https://www.messenger.com/',
    hint: 'Your message is copied — paste it into a Messenger chat.',
  }),
  ch('reddit', 'Reddit', '#ff4500', 'reddit', 'intent'),
  ch('pinterest', 'Pinterest', '#bd081c', 'pinterest', 'intent'),
  ch('snapchat', 'Snapchat', '#fffc00', 'snapchat', 'copy-open', {
    appUrl: 'https://www.snapchat.com/',
    hint: 'Your message is copied — paste it into a Snap or chat.',
  }),
  ch('tiktok', 'TikTok', '#0b0c0f', 'tiktok', 'copy-open', {
    appUrl: 'https://www.tiktok.com/',
    hint: 'Your message is copied — paste it into your TikTok bio or DM.',
  }),
  ch('discord', 'Discord', '#5865f2', 'discord', 'copy-open', {
    appUrl: 'https://discord.com/channels/@me',
    hint: 'Your message is copied — paste it into any Discord channel.',
  }),
  ch('line', 'LINE', '#00c300', 'line', 'intent'),
  ch('vk', 'VK', '#0077ff', 'vk', 'intent'),
  ch('bluesky', 'Bluesky', '#1185fe', 'bluesky', 'intent'),
  ch('mastodon', 'Mastodon', '#6364ff', 'mastodon', 'intent'),
  ch('tumblr', 'Tumblr', '#36465d', 'tumblr', 'intent'),
  ch('email', 'Email', '#5b6470', undefined, 'mailto', { popular: true }),
  ch('sms', 'SMS', '#34c759', undefined, 'sms'),
  ch('copy', 'Copy link', '#4c5bff', undefined, 'copy', { popular: true }),
];

export const CHANNEL_BY_ID: Record<ChannelId, Channel> = Object.fromEntries(
  CHANNELS.map((c) => [c.id, c]),
) as Record<ChannelId, Channel>;

export const POPULAR_CHANNELS = CHANNELS.filter((c) => c.popular);
export const MORE_CHANNELS = CHANNELS.filter((c) => !c.popular);

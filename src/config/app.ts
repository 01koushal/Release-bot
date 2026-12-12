/**
 * Facts about the n8n workflow that its API does not return.
 * Taken from the supplied workflow JSON (Schedule Trigger + HTTP Request node).
 */
export const WORKFLOW = {
  channelName: 'FactActVibe',
  channelId: 'UCSal9BY0E0rr7zDW492LsQQ',
  feedUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCSal9BY0E0rr7zDW492LsQQ',
  pollSeconds: 60,
  tableName: 'ReleaseRadar_Releases',
} as const;

export const APP_VERSION = '1.0.0';

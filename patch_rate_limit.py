import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

# Anti-spam basic maps
anti_spam_code = """
// --- Anti-Spam Rate Limiting ---
const rateLimits: Record<string, number[]> = {
  applications: [],
  messages: [],
  notifications: []
};

function checkRateLimit(type: 'applications' | 'messages' | 'notifications', limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = rateLimits[type].filter(t => now - t < windowMs);
  rateLimits[type] = timestamps;
  if (timestamps.length >= limit) {
    return false;
  }
  rateLimits[type].push(now);
  return true;
}
"""

if "checkRateLimit(" not in code:
    code = code.replace("export enum OperationType", anti_spam_code + "\nexport enum OperationType")

# Applications spam limit: max 5 per minute
if "checkRateLimit('applications'" not in code:
    code = code.replace("export async function saveApplicationToAppwrite(appData: any): Promise<void> {", """export async function saveApplicationToAppwrite(appData: any): Promise<void> {
  if (!checkRateLimit('applications', 10, 60000)) {
    throw new Error('Rate limit exceeded: Too many applications submitted. Please wait a minute.');
  }""")

# Messages spam limit: max 30 per minute
if "checkRateLimit('messages'" not in code:
    code = code.replace("export async function saveMessageToAppwrite(msg: any): Promise<void> {", """export async function saveMessageToAppwrite(msg: any): Promise<void> {
  if (!checkRateLimit('messages', 30, 60000)) {
    throw new Error('Rate limit exceeded: Too many messages sent. Please wait a minute.');
  }""")

# Notifications spam limit: max 30 per minute (for user-generated actions)
if "checkRateLimit('notifications'" not in code:
    code = code.replace("export async function saveNotificationToAppwrite(notif: any): Promise<void> {", """export async function saveNotificationToAppwrite(notif: any): Promise<void> {
  if (!checkRateLimit('notifications', 40, 60000)) {
    console.warn('Notification rate limit exceeded.');
    return; // Don't throw for notifications, just swallow
  }""")

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
print("done")

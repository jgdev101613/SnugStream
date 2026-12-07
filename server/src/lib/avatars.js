/** lib/avatars.js: user/profile object factories + avatar (DiceBear style/seed) validation. */
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/** Must match the styles the client can render (client/src/lib/avatars.js). */
export const AVATAR_STYLES = ['adventurer', 'avataaars', 'bigSmile', 'bottts', 'croodles', 'funEmoji', 'lorelei', 'micah', 'notionists', 'openPeeps', 'pixelArt', 'thumbs'];

export const avatarOf = (b = {}) => ({
  style: AVATAR_STYLES.includes(b.style) ? b.style : 'adventurer',
  seed: String(b.seed || '').replace(/[^\w-]/g, '').slice(0, 24) || crypto.randomBytes(4).toString('hex'),
});

export const ensureAvatar = (profile) => { if (!profile.style) Object.assign(profile, avatarOf({ seed: profile.name })); };

/** New account with one default profile. */
export const makeUser = (username, password, role = 'user', perms = { play: true, subs: true }) => ({
  id: crypto.randomUUID(),
  username,
  hash: bcrypt.hashSync(password, 12),
  role,
  perms,
  profiles: [{ id: crypto.randomUUID(), name: username, ...avatarOf({ seed: username }) }],
});

/** What the browser may see about a user (never the hash). */
export const publicUser = (u) => ({ id: u.id, username: u.username, role: u.role, perms: u.perms, profiles: u.profiles });

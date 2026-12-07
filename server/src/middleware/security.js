/** middleware/security.js: HTTP security headers (helmet + CSP). Add allowed external hosts here. */
import helmet from 'helmet';

export const security = helmet({
  // YouTube trailers need a referrer, otherwise they show "Video player configuration error".
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  contentSecurityPolicy: {
    directives: {
      'upgrade-insecure-requests': null, // we are often served over plain http on a LAN
      'frame-src': ['https://www.youtube-nocookie.com', 'https://www.youtube.com'],
      'media-src': ["'self'", 'blob:'],
      'img-src': ["'self'", 'data:', 'https://image.tmdb.org'], // data: = DiceBear avatars
      'connect-src': ["'self'", 'ws:', 'wss:'],
    },
  },
});

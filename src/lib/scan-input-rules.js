// Checks that a free-scan request names a real business and its own website.
//
// This is a copy of the rules in lmo-backend's scan_input_rules.py, which is
// the source of truth (the API enforces it). The copy here gives the visitor
// instant feedback. Keep the two lists in step when you change either.
//
// One exception: a business with no website of its own may give the main
// profile link of its Instagram, Facebook or TikTok account
// (instagram.com/handle, facebook.com/handle, tiktok.com/@handle). Links to a
// single post, reel or video on those platforms are still refused.
//
// To block another platform, add its domain to the matching category in
// BLOCKED_DOMAINS. A domain blocks itself and every subdomain (itch.io also
// blocks someone.itch.io). For brands with one site per country (google.ca,
// amazon.co.uk), add the bare name to BLOCKED_BRANDS instead.

export const BLOCKED_DOMAINS = {
  "social media page": [
    "facebook.com", "fb.com", "fb.me", "instagram.com", "instagr.am",
    "tiktok.com", "x.com", "twitter.com", "linkedin.com", "lnkd.in",
    "pinterest.com", "pin.it", "snapchat.com", "threads.net", "threads.com",
    "reddit.com", "redd.it", "tumblr.com", "bsky.app", "mastodon.social",
    "discord.com", "discord.gg", "t.me", "telegram.me", "telegram.org",
    "whatsapp.com", "wa.me", "quora.com", "vk.com", "weibo.com"
  ],
  "video or streaming page": [
    "youtube.com", "youtu.be", "vimeo.com", "twitch.tv", "dailymotion.com",
    "kick.com", "rumble.com"
  ],
  "link-in-bio page": [
    "linktr.ee", "linktree.com", "beacons.ai", "bio.link", "lnk.bio",
    "taplink.cc", "campsite.bio", "solo.to", "linkin.bio", "about.me",
    "allmylinks.com", "carrd.co", "msha.ke", "hoo.be"
  ],
  "marketplace or directory listing": [
    "etsy.com", "fiverr.com", "upwork.com", "craigslist.org", "kijiji.ca",
    "aliexpress.com", "alibaba.com", "temu.com", "mercadolivre.com.br",
    "mercadolibre.com", "yelp.com", "yelp.ca", "g.page", "goo.gl",
    "maps.app.goo.gl", "yellowpages.com", "yellowpages.ca"
  ],
  "short link": [
    "bit.ly", "tinyurl.com", "t.co", "ow.ly", "buff.ly", "rebrand.ly",
    "cutt.ly", "is.gd", "shorturl.at", "tiny.cc"
  ],
  "game or app store page": [
    "itch.io", "gamejolt.com", "newgrounds.com", "roblox.com",
    "scratch.mit.edu", "steampowered.com", "steamcommunity.com",
    "kongregate.com", "crazygames.com", "poki.com", "apps.apple.com"
  ],
  "file, code or blog platform page": [
    "dropbox.com", "notion.site", "notion.so", "medium.com", "github.com",
    "gitlab.com", "blogspot.com", "neocities.org", "glitch.me", "repl.co",
    "replit.app", "replit.com", "000webhostapp.com"
  ]
};

export const BLOCKED_BRANDS = {
  google: "Google page",
  bing: "search engine",
  yahoo: "search engine",
  duckduckgo: "search engine",
  baidu: "search engine",
  amazon: "marketplace or directory listing",
  ebay: "marketplace or directory listing",
  tripadvisor: "marketplace or directory listing"
};

function squash(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export const PLACEHOLDER_NAMES = new Set([
  "no company", "nocompany", "no business", "no name", "noname", "none",
  "n/a", "na", "nil", "null", "undefined", "unknown", "nothing", "nobody",
  "test", "testing", "test company", "test business", "tester", "demo",
  "sample", "example", "example company", "scratch", "asdf", "asdfgh",
  "qwerty", "abc", "abcd", "xyz", "xxx", "aaa", "blah", "foo", "bar",
  "foobar", "company", "my company", "your company", "the company",
  "business", "my business", "your business", "business name",
  "company name", "name", "me", "myself", "personal", "individual",
  "private", "self", "self employed", "freelancer", "student", "nope",
  "no", "yes", "hi", "hello", "lol", "idk", "dunno", "anonymous", "anon"
].map(squash));

export const NAME_MESSAGE =
  "Please enter your business's real name. The scan looks it up in AI " +
  "answers, so a placeholder like \"No Company\" or \"test\" won't work.";
export const WEBSITE_FORMAT_MESSAGE =
  "Please enter your business's website address, for example " +
  "https://yourbusiness.com.";

function platformMessage(label) {
  const article = /^[aeiou]/i.test(label) ? "an" : "a";
  return "That looks like " + article + " " + label + ". The scan needs your " +
    "business's own website, for example https://yourbusiness.com. No " +
    "website yet? The main link to your business's Instagram, Facebook or " +
    "TikTok profile works too.";
}

function socialPostMessage(platform, example) {
  return "That " + platform + " link goes to a post, video or other page, " +
    "not a business profile. Please enter your business's own website, or " +
    "its " + platform + " profile link, for example " + example + ".";
}

// Platforms whose profile link is accepted when a business has no website.
export const SOCIAL_PROFILE_PLATFORMS = {
  "instagram.com": ["Instagram", "https://www.instagram.com/yourbusiness"],
  "facebook.com": ["Facebook", "https://www.facebook.com/yourbusiness"],
  "tiktok.com": ["TikTok", "https://www.tiktok.com/@yourbusiness"]
};

// First path segments that are platform pages, not a profile.
const RESERVED_PROFILE_PATHS = new Set([
  // Instagram
  "p", "reel", "reels", "tv", "stories", "explore", "accounts", "direct",
  "about", "legal", "developer", "web", "s",
  // Facebook
  "watch", "posts", "groups", "events", "share", "story.php", "photo",
  "photo.php", "photos", "videos", "permalink.php", "marketplace",
  "gaming", "login", "login.php", "help", "pages", "hashtag", "search",
  "home.php", "media", "notes", "fundraisers", "plugins", "dialog",
  "sharer", "sharer.php", "l.php", "privacy", "policies", "business",
  "ads", "people", "friends", "messages",
  // TikTok
  "video", "discover", "tag", "music", "foryou", "following", "live",
  "t", "embed", "trending"
]);

const HANDLE = /^[A-Za-z0-9._-]{1,50}$/;

const TLD_LIKE = new Set(["com", "co", "org", "net", "gov", "edu", "ac"]);

export function checkBusinessName(name) {
  const value = String(name || "").trim();
  if (value.length < 2 || !/\p{L}/u.test(value)) return NAME_MESSAGE;
  if (PLACEHOLDER_NAMES.has(squash(value))) return NAME_MESSAGE;
  return null;
}

function domainMatches(host, domain) {
  return host === domain || host.endsWith("." + domain);
}

export function blockedPlatform(hostname) {
  const host = String(hostname || "").toLowerCase().trim().replace(/\.$/, "");
  for (const [label, domains] of Object.entries(BLOCKED_DOMAINS)) {
    if (domains.some(function(d) { return domainMatches(host, d); })) return label;
  }
  const labels = host.split(".");
  for (let i = 0; i < labels.length - 1; i++) {
    const brand = labels[i];
    if (Object.prototype.hasOwnProperty.call(BLOCKED_BRANDS, brand)) {
      const rest = labels.slice(i + 1);
      if (rest.length && rest.every(function(p) { return p.length <= 2 || TLD_LIKE.has(p); })) {
        return BLOCKED_BRANDS[brand];
      }
    }
  }
  return null;
}

function socialDomain(host) {
  return Object.keys(SOCIAL_PROFILE_PLATFORMS).find(function(d) {
    return domainMatches(host, d);
  }) || null;
}

function isProfilePath(domain, pathname, searchParams) {
  const segments = String(pathname || "").split("/").filter(Boolean);
  if (domain === "facebook.com" && segments.length === 1 && segments[0] === "profile.php") {
    return /^\d+$/.test(searchParams.get("id") || "");
  }
  if (segments.length !== 1) return false;
  const handle = segments[0];
  if (domain === "tiktok.com") {
    return handle.charAt(0) === "@" && HANDLE.test(handle.slice(1));
  }
  if (RESERVED_PROFILE_PATHS.has(handle.toLowerCase())) return false;
  return HANDLE.test(handle);
}

export function socialProfilePlatform(url) {
  let parsed;
  try {
    parsed = new URL(String(url || "").trim());
  } catch (e) {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const domain = socialDomain(host);
  if (domain && isProfilePath(domain, parsed.pathname, parsed.searchParams)) {
    return SOCIAL_PROFILE_PLATFORMS[domain][0];
  }
  return null;
}

function isIpAddress(host) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(":") !== -1;
}

export function checkWebsite(url) {
  let parsed;
  try {
    parsed = new URL(String(url || "").trim());
  } catch (e) {
    return WEBSITE_FORMAT_MESSAGE;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "").replace(/^\[|\]$/g, "");
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return WEBSITE_FORMAT_MESSAGE;
  if (!host || host.indexOf(".") === -1 && host.indexOf(":") === -1) return WEBSITE_FORMAT_MESSAGE;
  if (host === "localhost" || host.endsWith(".localhost") || isIpAddress(host)) return WEBSITE_FORMAT_MESSAGE;

  const domain = socialDomain(host);
  if (domain) {
    if (isProfilePath(domain, parsed.pathname, parsed.searchParams)) return null;
    return socialPostMessage(SOCIAL_PROFILE_PLATFORMS[domain][0], SOCIAL_PROFILE_PLATFORMS[domain][1]);
  }

  const label = blockedPlatform(host);
  return label ? platformMessage(label) : null;
}

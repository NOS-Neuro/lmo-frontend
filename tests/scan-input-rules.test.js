import test from "node:test";
import assert from "node:assert/strict";

import {
  NAME_MESSAGE,
  WEBSITE_FORMAT_MESSAGE,
  blockedPlatform,
  checkBusinessName,
  checkWebsite
} from "../src/lib/scan-input-rules.js";

test("placeholder or empty business names are rejected", function() {
  ["No Company", "no company", "NO-COMPANY", "N/A", "na", "test", "Testing", "scratch",
   "asdf", "Company", "My Business", "none", "  ", "", "1234", "--", "x"].forEach(function(name) {
    assert.equal(checkBusinessName(name), NAME_MESSAGE, name);
  });
});

test("real business names pass", function() {
  ["Westway Tents", "Wills Transfer Limited", "3M Canada", "Maple Dental", "Thader moveis",
   "Qr sense", "Vizai", "Café Nové", "AB"].forEach(function(name) {
    assert.equal(checkBusinessName(name), null, name);
  });
});

test("social, video, game and other platform links are rejected with a friendly message", function() {
  [
    ["https://www.youtube.com/@acme", "video or streaming page"],
    ["https://youtu.be/abc123", "video or streaming page"],
    ["https://www.tiktok.com/", "social media page"],
    ["https://www.instagram.com/thadermoveis/", "social media page"],
    ["https://m.facebook.com/acme", "social media page"],
    ["https://x.com/acme", "social media page"],
    ["https://www.linkedin.com/company/acme", "social media page"],
    ["https://albertcancode.itch.io/paper-minecraft-121-update", "game or app store page"],
    ["https://linktr.ee/acme", "link-in-bio page"],
    ["https://bit.ly/3abc", "short link"],
    ["https://www.amazon.co.uk/dp/B0001", "marketplace or directory listing"],
    ["https://google.com/", "Google page"],
    ["https://www.google.ca/maps/place/acme", "Google page"],
    ["https://github.com/acme/site", "file, code or blog platform page"]
  ].forEach(function(pair) {
    const message = checkWebsite(pair[0]);
    assert.ok(message && message.indexOf(pair[1]) !== -1, pair[0]);
    assert.ok(message.indexOf("own website") !== -1, pair[0]);
  });
  assert.match(checkWebsite("https://www.instagram.com/x/"), /^That looks like a social media page\./);
  assert.match(checkWebsite("https://www.amazon.ca/"), /^That looks like a marketplace/);
});

test("business websites, including lookalike names, pass", function() {
  [
    "https://westwaytents.com/",
    "https://www.willstransfer.com/",
    "http://www.qrsense.com.br/",
    "https://academy.realizemore.co.th/",
    "https://www.3mcanada.ca/3M/en_CA/company-ca/",
    "https://www.vizai.io/",
    "https://max.com/",
    "https://mygoogleshop.com/",
    "https://youtubers-agency.com/",
    "https://amazonplumbing.ca/",
    "https://google.mybusinessdomain.com/"
  ].forEach(function(url) {
    assert.equal(checkWebsite(url), null, url);
  });
});

test("non-public or malformed addresses are rejected", function() {
  ["ftp://acme.com", "https://localhost:3000", "http://127.0.0.1/", "https://[::1]/",
   "https://intranet/", "not a url", ""].forEach(function(url) {
    assert.equal(checkWebsite(url), WEBSITE_FORMAT_MESSAGE, url);
  });
});

test("subdomain matching respects dot boundaries", function() {
  assert.equal(blockedPlatform("someone.itch.io"), "game or app store page");
  assert.equal(blockedPlatform("switch.io"), null);
  assert.equal(blockedPlatform("mat.co"), null);
});

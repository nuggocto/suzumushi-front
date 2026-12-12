const version = "1.4.5";
const tag = `v${version}`;
const github = "https://github.com/nuggocto/suzumushi";

export const SITE = {
  name: "Suzumushi",
  version,
  domain: "suzumushi.org",
  description: "A calm, fully local terminal audio player for Linux.",
  github,
  release: `${github}/releases/tag/${tag}`,
  aur: "https://aur.archlinux.org/packages/suzumushi-bin",
  nixFlake: `github:nuggocto/suzumushi/${tag}`,
  nixDocs: `${github}/blob/${tag}/docs/nix.md`,
  license: `${github}/blob/shrek/LICENSE`,
} as const;

export const RELEASE = {
  archive: `suzumushi-${tag}-x86_64-unknown-linux-gnu.tar.xz`,
  baseUrl: `${github}/releases/download/${tag}`,
  checksum: "61e65457c6119e7d6f576f17b9e3e64cd37bc394e265250121ca8cca00baece4",
  installerChecksum: "4f40c809c13607608d7bb758f06a5d0252d89030e0d8cde8382bc5b70ae28e24",
} as const;

export const NAV = [
  { href: "/#player", label: "Player" },
  { href: "/install", label: "Install" },
  { href: "/changelog", label: "Changelog" },
] as const;

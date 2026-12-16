const version = "1.4.6";
const tag = `v${version}`;
const github = "https://github.com/nuggocto/suzumushi";

export const SITE = {
  name: "Suzumushi",
  version,
  domain: "suzumushi.org",
  description: "A local music player for your Linux terminal.",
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
  checksum: "630d6541ea040a2a3c5afc87a3fe7e534a159e48f11d3cd3fd99d0a02980a7d3",
  installerChecksum: "dacf3c97422d91eac27ffd6e186c97a65684c952b25591631f052f19264263fb",
} as const;

export const NAV = [
  { href: "/#player", label: "Demo" },
  { href: "/install", label: "Install" },
  { href: "/changelog", label: "Changelog" },
] as const;

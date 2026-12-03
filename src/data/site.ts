export const SITE = {
  name: "Suzumushi",
  version: "1.4.4",
  domain: "suzumushi.org",
  description: "A calm, fully local terminal audio player for Linux.",
  github: "https://github.com/nuggocto/suzumushi",
  release: "https://github.com/nuggocto/suzumushi/releases/tag/v1.4.4",
  aur: "https://aur.archlinux.org/packages/suzumushi-bin",
  nixFlake: "github:nuggocto/suzumushi/v1.4.4",
  nixDocs: "https://github.com/nuggocto/suzumushi/blob/v1.4.4/docs/nix.md",
  license: "https://github.com/nuggocto/suzumushi/blob/shrek/LICENSE",
} as const;

export const RELEASE = {
  archive: "suzumushi-v1.4.4-x86_64-unknown-linux-gnu.tar.xz",
  baseUrl: "https://github.com/nuggocto/suzumushi/releases/download/v1.4.4",
  checksum: "6aecd44cf0594a431d67f9f66c328c09eed0e9aaf20d639967ff34ba868792d3",
  installerChecksum: "0d79684c95b02dec602bda179270936a58e2baec1b7ab8c14e8be731982a3365",
} as const;

export const NAV = [
  { href: "/#player", label: "Player" },
  { href: "/install", label: "Install" },
  { href: "/changelog", label: "Changelog" },
] as const;

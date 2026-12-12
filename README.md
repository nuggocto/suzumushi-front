# suzumushi-front

The static landing page for [Suzumushi](https://github.com/nuggocto/suzumushi),
a calm, fully local terminal audio player for Linux.

## Development

```sh
pnpm install
pnpm dev
```

Run the complete local gate with:

```sh
pnpm verify
```

The site is built as static files and automatically deployed to Cloudflare Pages
after pushes to the `shrek` branch. Production is available at
[suzumushi.org](https://suzumushi.org).

## Terminal demo

The browser demo follows the light-terminal UI of Suzumushi v1.4.5. Each demo
MP3 in `public/audio/` has a matching `.bin` file of spectrum levels. The bell
sound is separate. The browser reads the levels at the audio playback position
so the meadow follows the same track after a seek.

To regenerate the data, decode the sample as mono 44,100 Hz floating-point PCM.
Pass each sample at half gain to `SpectrumAnalyzer::push_interleaved` from
Suzumushi's `src/audio/spectrum.rs`. Write the 32 bytes returned by `levels()`
for each completed 1,024-frame window in order, without a header.

<p align=center><img src="icon.png" width=160 alt=""></p>

# spongebob-nx-installer: SpongeBob SquarePants: Plankton's Robotic Revenge

The web installer for [spongebob-nx](https://github.com/iqbalriz/spongebob-nx) (SpongeBob SquarePants: Plankton's
Robotic Revenge on the Nintendo Switch, from the ultimate base), made from
[renut_nx_ultimate_installer](https://github.com/ChanseyIsTheBest/renut_nx_ultimate_installer).

**https://iqbalriz.github.io/spongebob-nx-installer/**

The player gives the page their Xbox 360 disc of the game (an `.iso` or the extracted folder). In the browser, with
nothing uploaded, the page writes `switch/spongebob-nx/` with:

- **343 shaders**: 37 in `default.xex`, 303 in `sponge/lvloader/lvloader.xex` (a code module the game loads at run
  time; one record of a coding this fork adds, `xex`: the module decoded to its image as `default.xex` is, by
  `lib/xex.js`; the port's `tools/spongebob_shader_records.py` writes the record), and 3 that the game makes at run time
  for its movies, built into the release NRO (`release/spongebob-nx.nro`, `BANJO_RENUT_RELEASE_SHADERS`).
- **The shader variants compiled for the Switch** from the pipeline list in `release/` (the console prebuilds those
  pipelines): 2,998 at **95 %**, 3,103 at **99 %**, about 25 MB on the SD card. With the raw vertex inputs' constants
  (`make_release.py --variant-arg=--raw-inputs=<pipeline list>`) and each pipeline's generic variants (`--generic`):
  without them every drawn vertex shader compiles on the console.
- **The game's files** as they are or LZ4-packed (the `.360` data packages: about 418 MB to 180 MB), the code modules
  and `default.xex` as they are, and the folder index (no scan at the first start).
- **The movies as H.265** (an option, on by default): the 10 Bink movies (616 MB) with their pictures re-encoded,
  about 185 MB, ZXC-packed, which the Switch's video hardware plays through the port's Bink hook (pgr4-nx's, from
  blur-nx). Needs the browser's H.265 encoder; without it the original movies are kept and the game decodes them on
  the CPU, as on the Xbox 360.
- **The sound as it is**: the game's FMOD banks are XMA, already compressed (a lossless pack saves under 4 %), and it
  has no PCM sound, so there is no Opus step.

What this fork changed from the template (3e3bafc): `game.json`; the Bink movies' re-encode from pgr4-nx-installer
(`lib/biks.js`, `wasm/bink`, blur-nx-installer's) in `lib/media.js` and `worker.js`; the `xex` record coding in
`lib/sources.js` (checked by `test/xex_record_node.mjs`); pgr3-nx-installer's `tools/make_release.py` (the records'
`nro_shaders`, through kanelynch-nx-installer); `py/` from the port (`tools/sync_from_base.py`), `wasm/renut_hlsl` and
`wasm/uam` rebuilt from it with `lib/variants.js`'s cache tag `uam110-sw8-bnx7` (`test/uam_native_node.mjs`: the page's
uam gives the port's uam DKSH byte for byte on all 343 shaders).

**1.0.1** (2026-12-23, by Iqbalriz): the same NRO as 1.0.0; the page now compiles the vertex shader variants the game
really asks for (the raw vertex inputs' constants). In an emulator run into the hub 1.0.0's package compiled 70 shaders
while playing, this one none.

Making a release, testing locally and how the page works: see
[renut_nx_ultimate_installer](https://github.com/ChanseyIsTheBest/renut_nx_ultimate_installer)'s README.

## License

GPL-3.0 ([LICENSE](LICENSE)); the libraries and tools it carries are listed in [NOTICES.md](NOTICES.md). SpongeBob
SquarePants is a trademark of Viacom International. Not affiliated with or endorsed by Nickelodeon, Viacom, Activision,
Behaviour Interactive, Microsoft or Nintendo. You must provide your own legally obtained copy of the game.

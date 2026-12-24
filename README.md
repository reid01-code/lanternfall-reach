# lanternfall-reach

Lanternfall Reach: an original open-world beacon run in static HTML/JS. You are Wren, apprentice lantern-keeper, and all five beacons of the valley have gone dark on the night of the Festival of First Light. Cross one wide, walkable valley — Bramblewick Town, the Golden Fields windmill, Pinewatch Forest, Mirror Lake, Ember Peak and Cape Lantern — on foot, by horse-cart on the road network and by sailboat across the lake, following the golden quest route on the minimap. Talk to villagers, fetch lantern oil, gather pine resin, shoo bramble sprites with a lantern swing (mouse click), catch twelve hidden fireflies, and light the great lighthouse last. Keyboard + mouse, synthesized WebAudio sound, no network requests: open `game/index.html` and play.

## Controls

- **W A S D / arrows** — walk, drive the cart, sail the boat
- **Shift** — sprint (stamina) · **E** — talk / light / ride / hop off
- **Mouse click** — lantern swing · **M** — big map · **R** — restart

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

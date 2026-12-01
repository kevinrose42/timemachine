# Historical Photo Time Machine — Global Archival Photo Atlas

An interactive Google Maps historical photograph & postcard explorer uniting **456,631 geolocated archival items across 15 open historical collections on 5 continents**:

1. **OldPhilly — Philadelphia City Archives / PhillyHistory.org** ([oldphilly.org](https://oldphilly.org/)) — **128,812** geolocated Philadelphia photographs across **10,284** locations
2. **sMapshot — Swiss, Alpine & European 3D Photo Archive** ([smapshot.heig-vd.ch](https://smapshot.heig-vd.ch/)) — **108,686** validated 3D-georeferenced photographs across **71,271** locations (swisstopo, ETH Library Zurich, Historic Monuments Archive of Zurich, ZBZ/SARI, Bern & Fribourg Archives, Walter Mittelholzer, Esslingen, Luxembourg, Linz & LOC)
3. **OldNYC — New York Public Library Milstein Collection** ([oldnyc.org](https://www.oldnyc.org/)) — **49,101** geolocated New York City photographs across **9,007** locations
4. **OpenSFHistory — Western Neighborhoods Project** ([opensfhistory.org](https://www.opensfhistory.org/)) — **47,880** geolocated San Francisco photographs across **7,894** locations
5. **OldAMS — Stadsarchief Amsterdam** ([Beeldbank Amsterdam](https://archief.amsterdam/beeldbank/) via [oldams-nl/oldams](https://github.com/oldams-nl/oldams)) — **38,568** geolocated Amsterdam photographs across **13,460** locations (1828–1999)
6. **OldTO — City of Toronto Archives** ([oldto.org](https://www.oldto.org/)) — **33,212** geolocated Toronto photographs across **5,267** locations
7. **Yesterdays.today** ([yesterdays.today](https://yesterdays.today/)) — **17,797** community-georeferenced historical photographs across **17,781** locations (Richmond & Charlottesville VA, Inland Empire CA, and partner archives)
8. **OldSF — San Francisco Public Library** ([oldsf.org](https://www.oldsf.org/)) — **13,162** geolocated San Francisco photographs across **2,131** locations (1850–2000)
9. **OldPerth — State Library of Western Australia & Curtin HIVE** ([oldperth.org.au](https://www.oldperth.org.au/)) — **8,948** geolocated Perth & Western Australia photographs across **1,204** locations
10. **imagineRio — Rice University & Instituto Moreira Salles** ([imaginerio.org](https://www.imaginerio.org/)) — **4,549** geolocated historical photographs & views of Rio de Janeiro across **4,330** locations
11. **K-samsök — Swedish National Museums of World Culture** ([kringla.nu](https://www.kringla.nu/)) — **1,788** geolocated historical photographs across **754** locations in Sweden, China/Asia, Africa & worldwide expeditions
12. **Menlo Park Historical Photo Archive** ([Google Photos Album](https://photos.app.goo.gl/jRkKPneBYiDHSSpYA)) — **518** geolocated photos
13. **Santa Cruz Public Libraries — Photograph Collection** ([Google Photos Album](https://photos.app.goo.gl/XmBhLr6D7ck8fCUu6)) — **2,137** geolocated photos with structured archival JSON metadata
14. **Santa Cruz Public Libraries — Postcard Collection** ([Google Photos Album](https://photos.app.goo.gl/KVwZhnmEhSdExCZWA)) — **1,175** geolocated postcards
15. **Santa Cruz Public Libraries — Snapshot Stories** ([Google Photos Album](https://photos.app.goo.gl/v3rfeFu2gwqxNFVb7)) — **298** geolocated snapshots

- **Live Website:** https://kevinrose42.github.io/timemachine/
- **Combined Dataset:** **456,631** geolocated items across **~144,500** unique GPS locations

## Features

- **15-Archive Regional Switcher & Global Quick-Jumps:** Filter by any individual archive grouped by continent via the header dropdown, or jump directly to SF, Menlo Park, Santa Cruz, Philly, NYC, Toronto, Richmond, Rio, Amsterdam, the Alps, Beijing, Perth, or World view in one click.
- **60 FPS Viewport-Culled Web Mercator Clustering & Lean Memory Architecture:** Scales smoothly past 450,000+ photos using progressive parallel streaming, lazy prototype URL getters, lazy full-text search indexing, and instant drill-down from global clusters to individual historical pins.
- **Full Archival Attribution & Direct Catalog Links:** Every photo retains its source archive's title, date, notes, identifier, publisher, rights notice, and clickable links back to the official institutional record and original scan.
- **Past-in-Present Street View Comparisons:** Interactive opacity & split-wipe slider across 116 aligned historical landmarks.
- **Automated Sync Workflows:**
  - `.github/workflows/sync-album.yml` refreshes Google Photos albums daily.
  - `.github/workflows/sync-opensfhistory.yml` incrementally refreshes OpenSFHistory weekly.
  - `.github/workflows/sync-archives.yml` refreshes `data/archives/` (`oldsf`, `oldnyc`, `oldto`, `oldams`, `yesterdays`, `oldphilly`, `smapshot`, `oldperth`, `imaginerio`, `smvk`) monthly.

## Refreshing Data Locally

```sh
python3 scripts/extract_album.py                     # Refresh Google Photos albums
python3 scripts/fetch_opensfhistory.py --format js   # Incrementally refresh OpenSFHistory
python3 scripts/fetch_archives.py                    # Refresh all 10 external open-data archives
```

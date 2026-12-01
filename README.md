# Historical Photo Time Machine — Global Archival Photo Atlas

An interactive Google Maps historical photograph & postcard explorer uniting **719,220 geolocated archival items across 19 open historical collections on all 6 inhabited continents**:

1. **OldPhilly — Philadelphia City Archives / PhillyHistory.org** ([oldphilly.org](https://oldphilly.org/)) — **128,812** geolocated Philadelphia photographs across **10,284** locations
2. **PastVu — World Historical Cities** ([pastvu.com](https://pastvu.com/)) — **125,029** crowdsourced historical photographs across **123,147** locations in **27 iconic global cities** (London, Paris, Berlin, Prague, Rome, Vienna, Venice, Madrid, Barcelona, Dublin, Edinburgh, Athens, Istanbul, Jerusalem, Cairo, Chicago, Los Angeles, Boston, Seattle, Montreal, Mexico City, Buenos Aires, Tokyo, Kyoto, Hong Kong, Sydney & Melbourne)
3. **sMapshot — Swiss, Alpine & European 3D Photo Archive** ([smapshot.heig-vd.ch](https://smapshot.heig-vd.ch/)) — **108,686** validated 3D-georeferenced photographs across **71,271** locations (swisstopo, ETH Library Zurich, Historic Monuments Archive of Zurich, ZBZ/SARI, Bern & Fribourg Archives, Walter Mittelholzer, Esslingen, Luxembourg, Linz & LOC)
4. **Photogrammar — US FSA/OWI Archive (1935–1944)** ([photogrammar.org](https://photogrammar.org/)) — **83,608** captioned, photographer-credited Public Domain Library of Congress photographs across **2,778** locations nationwide (Dorothea Lange, Walker Evans, Gordon Parks, Russell Lee, Jack Delano, Arthur Rothstein, Marion Post Wolcott & peers, including rare Kodachrome color slides)
5. **OldNYC — New York Public Library Milstein Collection** ([oldnyc.org](https://www.oldnyc.org/)) — **49,101** geolocated New York City photographs across **9,007** locations
6. **OpenSFHistory — Western Neighborhoods Project** ([opensfhistory.org](https://www.opensfhistory.org/)) — **47,880** geolocated San Francisco photographs across **7,894** locations
7. **Fortepan — Budapest & Hungary Historical Photo Map** ([fortepan.hu/en/map](https://fortepan.hu/en/map/)) — **45,748** free CC-BY-SA 3.0 photographs (1900–1990) across **30,261** locations in Budapest, Lake Balaton & Hungary
8. **OldAMS — Stadsarchief Amsterdam** ([Beeldbank Amsterdam](https://archief.amsterdam/beeldbank/) via [oldams-nl/oldams](https://github.com/oldams-nl/oldams)) — **38,568** geolocated Amsterdam photographs across **13,460** locations (1828–1999)
9. **OldTO — City of Toronto Archives** ([oldto.org](https://www.oldto.org/)) — **33,212** geolocated Toronto photographs across **5,267** locations
10. **Yesterdays.today** ([yesterdays.today](https://yesterdays.today/)) — **17,797** community-georeferenced historical photographs across **17,781** locations (Richmond & Charlottesville VA, Inland Empire CA, and partner archives)
11. **OldSF — San Francisco Public Library** ([oldsf.org](https://www.oldsf.org/)) — **13,162** geolocated San Francisco photographs across **2,131** locations (1850–2000)
12. **OldPerth — State Library of Western Australia & Curtin HIVE** ([oldperth.org.au](https://www.oldperth.org.au/)) — **8,948** geolocated Perth & Western Australia photographs across **1,204** locations
13. **Curatescape — Historic Cities Preservation Network** ([curatescape.org](https://curatescape.org/)) — **8,204** geolocated historic landmarks across **7,950** locations from 15 city & regional preservation sites (Washington D.C., Cleveland, New Orleans, Baltimore, Spokane, Saint Paul, Kentucky, Nebraska, Intermountain West, Arlington, East Texas, Raleigh, Phoenix/Salt River, Tampa & Munich)
14. **imagineRio — Rice University & Instituto Moreira Salles** ([imaginerio.org](https://www.imaginerio.org/)) — **4,549** geolocated historical photographs & views of Rio de Janeiro across **4,330** locations
15. **K-samsök — Swedish National Museums of World Culture** ([kringla.nu](https://www.kringla.nu/)) — **1,788** geolocated historical photographs across **754** locations in Sweden, China/Asia, Africa & worldwide expeditions
16. **Menlo Park Historical Photo Archive** ([Google Photos Album](https://photos.app.goo.gl/jRkKPneBYiDHSSpYA)) — **518** geolocated photos
17. **Santa Cruz Public Libraries — Photograph Collection** ([Google Photos Album](https://photos.app.goo.gl/XmBhLr6D7ck8fCUu6)) — **2,137** geolocated photos with structured archival JSON metadata
18. **Santa Cruz Public Libraries — Postcard Collection** ([Google Photos Album](https://photos.app.goo.gl/KVwZhnmEhSdExCZWA)) — **1,175** geolocated postcards
19. **Santa Cruz Public Libraries — Snapshot Stories** ([Google Photos Album](https://photos.app.goo.gl/v3rfeFu2gwqxNFVb7)) — **298** geolocated snapshots

- **Live Website:** https://kevinrose42.github.io/timemachine/
- **Combined Dataset:** **719,220** geolocated items across **~308,685** unique GPS locations

## Features

- **19-Archive Regional Switcher & Global Quick-Jumps:** Filter by any individual archive grouped by continent via the header dropdown, or jump directly to SF, Menlo Park, Santa Cruz, Philly, NYC, DC, Chicago, Toronto, Rio, London, Paris, Amsterdam, Berlin, the Alps, Budapest, Tokyo, Perth, Sydney, or World view in one click.
- **60 FPS Viewport-Culled Web Mercator Clustering & Lean Memory Architecture:** Scales smoothly past 700,000+ photos using progressive parallel streaming, lazy prototype URL & ID getters, shared coordinate caching, lazy full-text search indexing, and instant drill-down from global clusters to individual historical pins.
- **Full Archival Attribution & Direct Catalog Links:** Every photo retains its source archive's title, date, notes, identifier, publisher, rights notice, and clickable links back to the official institutional record and original scan.
- **Past-in-Present Street View Comparisons:** Interactive opacity & split-wipe slider across 116 aligned historical landmarks.
- **Automated Sync Workflows:**
  - `.github/workflows/sync-album.yml` refreshes Google Photos albums daily.
  - `.github/workflows/sync-opensfhistory.yml` incrementally refreshes OpenSFHistory weekly.
  - `.github/workflows/sync-archives.yml` refreshes `data/archives/` (all 14 external open-data archives) monthly.

## Refreshing Data Locally

```sh
python3 scripts/extract_album.py                     # Refresh Google Photos albums
python3 scripts/fetch_opensfhistory.py --format js   # Incrementally refresh OpenSFHistory
python3 scripts/fetch_archives.py                    # Refresh all 14 external open-data archives
```

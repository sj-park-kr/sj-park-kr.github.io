# Clay props

## Wi-Fi router and cable

- Copy the [transparent ImageGen sheet](../../../assets/images/clay-wifi.png) (1254×1254) to `public/clay/`. Add these crops to the project's `_data/clay_library.json` for [ClayLibrary](../ClayLibrary.tsx).
- Use `router: ["wifi",110,30,1030,750]` for the powered router, `plug: ["wifi",222,938,838,264]` for the removable plug and `lead: ["wifi",822,1056,178,90]` to extend the cable.
- In sheet pixels, align the plug tip (230,1100) with the socket (949,596). Mask the inserted tip and move the plug and lead together.

<a name="밀키트-주방과-항구"></a>

## Meal-kit kitchen and harbor

- [Kitchen](../../../assets/images/clay-kitchen.png) — Pot `pot`, meal kit `kit`, refrigerator `fridge`, house `house`, sauce `sauce`, chili powder `chili`, garnish `carrot`, broth `soup`, factory `factory`.
- [Harbor](../../../assets/images/clay-harbor.png) — Ship `ship`, orange container `container`, control tower `tower`, counter bell `bell`, dock worker `worker`, locker `locker`, main gate `gate`, plan `clipboard`, key `key`.
- [Shared tools](../../../assets/images/clay-tools.png) — Teal container `replacement`, closed door `closed`, open door `open`, name tag `tag`, globe `globe`, hourglass `hourglass`, flame `flame`, chef `chef`, document `file`.
- Three transparent ImageGen originals, 1254×1254 each. [Docker](../../../_includes/docker-art.html) and [Kubernetes](../../../_includes/kubernetes-art.html) share [coordinates](../../../_data/clay_containers.json). For Shorts, merge the coordinates as for the parcel sheets below and call `<ClayLibrary kind="ship" width={144}/>`. Place the ship, container, status icons, and text separately. Size the orange container to 100 wide by 66 high.

<a name="택배-물류센터"></a>

## Parcel logistics center

- [Parcel sheet](../../../assets/images/clay-parcels.png) — Parcel `parcel`, courier `courier`, empty box `empty`, hub `hub`, warehouse `warehouse`, control office `office`, store `store`, disposal cart `cart`, filing cabinet `cabinet`.
- [Equipment sheet](../../../assets/images/clay-equipment.png) — Cab `cab`, shelf or truck bed `beam`, roof `roof`, calculator `calculator`, database `database`, disk `disk`, receipt `slip`, phone `phone`, notice board `board`.
- The [blog](../../../_includes/kafka-art.html) and Shorts share [coordinates](../../../_data/clay_logistics.json). In the video project, put the two sheets in `public/clay/` and merge the parcel coordinates into `_data/clay_library.json`, which [ClayLibrary](../ClayLibrary.tsx) reads. For example, `<ClayLibrary kind="parcel" width={96}/>`. Coordinate order matches the library sheets.
- Place boxes and numbers separately, buildings and leader bands separately, and the truck cab, bed, and [wheels](wheel.png) separately. The [blog wheel](../../../assets/images/clay-wheel.png) uses the same original. At a truck size of 120×60, the top of the bed is at y=38 and wheel centers are at (20,50) and (100,50).

<a name="도서관"></a>

## Library

- [Library sheet](../../../assets/images/clay-library.png) — Desk `desk`, shelves `shelf`, book `book`, laptop `app`, server `server`, drawer `drawer`, clock `clock`, reader `person`, envelope `envelope`.
- [Records sheet](../../../assets/images/clay-records.png) — Padlock `padlock`, card `card`, logbook `log`, photo `photo`.
- [Shorts](../ClayLibrary.tsx) and the [blog](../../../_includes/redis-art.html) share two transparent ImageGen originals and their [coordinates](../../../_data/clay_library.json). Each entry is ordered by sheet name, left, top, width, and height. Place the book on the top shelf and the copy on the desk separately. Remove only the copy on expiration. Keep text and expiry times on separate layers.

## Shop and service counter

- [Shops, agent, and envelope](shops.png) — Transparent ImageGen prop sheet. [ClayShop.tsx](../ClayShop.tsx) displays each object separately. Use the paper from the letter for the inquiry slip.
- [Two customers, a ledger, and a closed envelope](customers.png) — Transparent ImageGen sheet with matching lighting and texture. Place the customers, ledger, and envelope separately in [ClayCustomer](../ClayShop.tsx).

## Roads

- [Orange body](car.png) · [Teal body](teal.png) · [Brake light](brake.png) · [Wheel](wheel.png)
- [Tunnel](tunnel.png) · [Road](road.png)
- [Uphill](uphill.png) `<ClaySlope variant="uphill"/>` · [Uphill and downhill](hill.png) `<ClaySlope/>`

Rotate around the wheel center. Align the two car bodies and brake light to the same coordinates.
At default size, the slope starts at (0, 0). The uphill-only segment ends at (440.2, −204.48). The hill crests at (527, −244.8) and ends at (775, −129.6).

<a name="요금소와-통행료"></a>

## Toll gates and tolls

- [Toll sign and post](gate.png) 460×660 · [Lane antenna](antenna.png) 150×108. Mount the antenna below the sign. Overlay place and lane names in SVG.
- [Vehicle transponder](terminal.png) 360×195 · [Prepaid card](card.png) 274×176. Move the card behind the transponder to insert it. Draw the display text separately.
- [Paper toll ticket](ticket.png) 300×212 · [Roadside tree](trees.png) 220×178. Use these when explaining entry records or marking roadside positions.

Dimensions above are defaults for display. Original transparent PNGs are twice that size. Copy the required files to `public/clay/` and call `Layer` from [ClayRoad.tsx](../ClayRoad.tsx) inside SVG, as in `<Layer src="clay/terminal.png" x={-180} y={-97.5} width={360} height={195}/>`. The transponder center is the group origin in this example.

## Overhead vehicles and multilane roads

These transparent PNGs come from [orthographic 3D sources](../../../_motion/hipass-01/remake/scripts/clay.mjs). The dimensions below are half the original size. Combine them with `Layer` as above. Use separate layers for numbers, lanes, and indicators.

- [Orange car](orange-rear.png) · [Blue car](blue-rear.png) · [Rear license plate](plate.png). Place `<Layer src="clay/orange-rear.png" x={-121} y={-153} width={242} height={280}/>` and `<Layer src="clay/plate.png" x={-45} y={47} width={90} height={46}/>` together at the car center. The plate center is (0,70).
- [Forked road surface](fork.png) 812×750 · [Straight road surface](lanes.png) 812×732. From the forked surface's top-left corner, the main road center is x=212 and the right road center is x=612. The straight surface's centerline is x=406.
- [Camera](camera.png) 164×120 · [Lens](lens.png) 52×52. Center the lens at (82,65) relative to the camera's top-left corner.
- [Interior](cabin.png) 800×656 · [Windshield](windshield.png) 720×196 · [Seat](seat.png) 300×263 · [Steering wheel](steering.png) 208×208. Relative to the interior's top-left corner, align the top-left of the windshield to (40,40), the seats to (58,343) and (442,343), and the steering wheel to (103,202).

## Snowy road and gift sled

These are two separate transparent PNGs. Copy the originals needed to `public/clay/`. Use `Layer` from [ClayRoad.tsx](../ClayRoad.tsx) in an SVG group. Put progress lines, tick marks, and text on separate layers.

- [Gift sled](sled.png) 1536×1024. For deliveries or routes moving to the right. Align the bottom center (768,985) to the origin. `<Layer src="clay/sled.png" x={-75} y={-985*150/1536} width={150} height={100}/>`
- [Snowy road segment](snow.png) 2172×724. Tile it across level snowy ground. The upper surface is at y=221, the bottom at y=487, and the left and right bounds at x=30–2140. With the upper-left surface as origin, use `<Layer src="clay/snow.png" x={-2} y={-14} width={136} height={136/3}/>`. Place the next tile 132px over.

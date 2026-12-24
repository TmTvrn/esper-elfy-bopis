# NVIDIA SimReady placeholders

For ready-to-use props, fetch the Git LFS files [operations.glb](art-source/shelf-atlas/display-lab/scenery/operations.glb) (25) and [reserve.glb](art-source/shelf-atlas/display-lab/scenery/reserve.glb) (77). See the [prop guide](art-source/shelf-atlas/display-lab/scenery/operations.md) for scale and node names.

For editable USD sources, cloud agents can run `python3 tools/fetch-nvidia.py` from the repo root with Python 3 and network access. No GitHub login is required. It downloads the [416 MiB release](https://github.com/TmTvrn/esper-elfy-bopis/releases/tag/bopis-nvidia-lean-v1), verifies SHA-256 and installs the library without overwriting an existing copy. Allow 1.6 GiB free during extraction.

[102 local packages](art-source/nvidia.csv) selected from 884 on 14 Dec 2026. The conversion tool reads the Git-ignored folder `art-source/simready/NVIDIA/` by default. Open `Models.html` there to browse the models. The CSV records USD paths, package IDs and licenses. Original sizes and counts in the CSV describe the vendor packages. Each local entry now holds one flattened USD model. Shared color and emissive PNGs in `Textures/` are capped at 512 px. `textures.json` maps original names to shared files. Physics variants, MDL, normal and roughness maps, vendor reports and full-resolution originals were removed. Keep `LICENSE.txt` and the package IDs for attribution.

All 102 packaging manifests say **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**. Keep credits and changes with any used files. Exclude them from the CC0 set. The archive includes groceries, art supplies and maintenance props as temporary stand-ins.

## Conversion checks

- All 102 models reopened with matching mesh counts. The 25-prop converter rebuilt successfully. The USD models retain source geometry for simplification at export. Preserve numbered UDIM tiles. The cleaning caddy color map is available separately for manual use.
- The [Wonder Wheel store](art-source/shelf-atlas/display-lab/scenery/operations.md) uses a reduced GLB from 25 packages. Its racks, cartons and carts share geometry. The other 77 models are available in the reserve pack and have not been placed in the game.

## Initial shortlist

| Area | Verified IDs |
| --- | --- |
| Receiving | `barrier_gate_safetyDock_a02`, `pallet_a01`, `palletJack_heavyDuty_a01` |
| Stockroom | `rack_bulk_storage_a03`, `box_cardboard_a01`, `ladder_step_rolling_a01` |
| Order staging | `storage_shelf_basic_a01`, `container_orange_c04`, `computer_scanner_barcode_a01`, `cart_mobile_a01`, `paperbag_a01` |
| Snack endcap | `food_processed_chips_a01`, `food_processed_chocolate_a01`, `food_beverage_bottledDrink_a01`, `food_beverage_boxedDrink_a01` |
| HR and offices | `desk_a01`, `chair_office_amf_black_a01`, `cabinet_file_a01`, `computer_printer_office_a01` |
| Shared workstation | `computer_desktop_tower_a01`, `computer_monitor_office_a01`, `computer_keyboard_a01` |
| Break room | `machine_vending_snacksDrinks_a01`, `water_cooler_a01`, `fixture_counter_a01`, `fixture_sink_basin_a01`, `appliance_toaster_a01`, `dishware_mug_coffee_a01`, `bin_waste_a01` |
| Checkout | `computer_terminal_pos_c01` |

## Refrigeration for the pickup study

The break-room package `facilitySystem_kitchenette_module_a01` contains a refrigerator. Its `simready_usd/payloads/base.usda` names two doors (lines 177 and 215) and a body (253). We extracted the fridge alone for the crew galley and both order cabinets. The door count does not establish a freezer compartment.

No dedicated freezer or retail cooler surfaced in the local set. The [pickup room](art-source/shelf-atlas/display-lab/PICKUP.md#pickup-room-study) uses two dressed copies of the fridge, including one standing in for frozen storage. Snack Express uses a custom display cooler and ice-pop chest. The employee fridge stays in the break room.

## Suggested first playtest

These are layout candidates. Record each imported ID and its replacement before shipping.

1. Run receiving into two parallel stock aisles. Leave a turning space at each end and test a loaded cart through the tightest corner before adding more bays.
2. Put staging on the route from the sales floor to curbside. Face numbered shelves toward approaching pickers. Try the orange container as a tote and keep the cart parking spot clear of the exit.
3. Give HR and the break room separate doors on a shared staff corridor. Put the time clock at the break room entrance and the training computer against the far wall so the catalog interaction leaves the doorway clear.
4. Block out the time clock, microwave, lockers and dock door separately. No obvious dedicated matches surfaced by folder name. Check the monitor silhouette against the requested CRT before using it beyond layout tests.

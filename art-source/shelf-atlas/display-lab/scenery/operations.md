# Operations props

**Private reference material.** `operations.glb` is excluded from the project’s CC0 release.

The 25 source packages are from **NVIDIA SimReady** (`simready.hf.nvidia.simready-assets`), licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The package metadata lists no additional creator credits.

For the lab, we converted the USD models to a single GLB, simplified their geometry, and adjusted orientation, scale and colors. We also reduced the resolution of snack textures and isolated the refrigerator body and both doors from the kitchenette.

Match each folder below to the [package register](../../../nvidia.csv) for its versioned ID and USD entry point. The [inventory notes](../../../../NVIDIA-inventory.md) cover source checks and conversion caveats.

| GLB alias | NVIDIA package folder |
| --- | --- |
| `shelf` | `storage_shelf_basic_a01` |
| `cart` | `cart_mobile_a01` |
| `tote` | `container_orange_c04` |
| `bag` | `paperbag_a01` |
| `fridge` | `facilitySystem_kitchenette_module_a01` |
| `box` | `box_cardboard_a01` |
| `scanner` | `computer_scanner_barcode_a01` |
| `bottle` | `food_beverage_bottledDrink_a01` |
| `drink` | `food_beverage_boxedDrink_a01` |
| `can` | `food_beverage_can_b01` |
| `chips` | `food_processed_chips_a01` |
| `chocolate` | `food_processed_chocolate_a01` |
| `pos` | `computer_terminal_pos_c01` |
| `kettle` | `kitchenware_kettle_a01` |
| `toaster` | `appliance_toaster_a01` |
| `mug` | `dishware_mug_coffee_a01` |
| `pallet` | `pallet_a01` |
| `printer` | `computer_printer_office_a01` |
| `keyboard` | `computer_keyboard_a01` |
| `mouse` | `computer_mouse_office_b01` |
| `paper` | `paper_stack_a01` |
| `dispenser` | `cleaning_soapDispenser_a01` |
| `dryer` | `appliance_handDryer_automatic_b01` |
| `bin` | `bin_waste_a01` |
| `jack` | `palletJack_heavyDuty_a01` |

## Rebuild

The GLB is ready to use. To regenerate it, run `python3 tools/operations.py "/path/to/NVIDIA"` from the Display Lab with OpenUSD Python bindings, NumPy, ffmpeg, Node and the game's installed dependencies. Blender 5.2's bundled Python also works. The script reads this table and the inventory, extracts visual meshes, simplifies them with Three's meshoptimizer library, and embeds the reduced textures. Recheck the two shelf decks and the cart if changing sources. The code positions labels and bags relative to these surfaces.

The snack display, vending machine and tables share packaging. Carts, shelves, bags and scanners serve the holding aisle. The break room, washrooms, dispatch desk, receiving bench, pallet aisles and dock reuse equipment. The blue totes and orange trolley use store colors. Replace the temporary props and packaging before a CC0 release.

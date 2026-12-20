# Tidepools

> “If the eye gets you, shoot the eye. If the whole horizon gets you, shoot the bit holding it up.”  
> — A Picker crew on the way out

Twelve new designs for [Rook’s Z-Life](../README.md). Look for the narrow joint where an arm meets its hull. Breaking that joint can take several weapons out of a fight.

[![Twelve Tidepools silhouettes with their weapons and identifying features](tidepools.svg)](tidepools.svg)

The plate uses the hull coordinates, block outlines, colours and shroud details from this mod. Each silhouette has its own scale. The guide simplifies shading and moving parts. Ranges below are the values in `blocks.lua`, measured from the weapon. Handling and combat tips are predictions for playtesting.

## Contacts

### 90 · Scavengers

Scavengers start peaceful. The three workboats each have three Junk Thrusters pointing aft, and each designator launches the existing Salvage Mite. The light-coloured rakes collect resources.

| Design | What to watch for |
| --- | --- |
| **Keel Comb** | Three magnet rakes face forward. The short middle tooth carries no launcher. A shot through the base of either long tooth can cost the crew a rake, a thruster and a mite bay. |
| **Fiddler** | The heavy claw curls over an open pocket. The flinger sits on the short inner arm, so removing the long claw still leaves a gun covering the gap. Test a turn with the big claw missing. |
| **Bell Buoy** | Two flingers sit far apart on plated spars. Each tip carries a launcher. The narrow waist leaves very little hull between an incoming broadside and the cab. |
| **Low Water Mill** | A factory yard with two tall piers and two short legs. Four mite launchers occupy the ends, and the Scrap Press sits just above the cab. Hit the shorter legs from below to cut launchers without trading shots across both piers. |

### 91 · Burrowers

| Design | What to watch for |
| --- | --- |
| **Nailfly** | The tiny Swarmling gets two wings, a boosting sting and a fixed cannon with 260 range. Cross its nose while it turns and see how quickly it can line up another burst. |
| **Lantern Louse** | The huge eye can pin a target at 800. The two tendrils only reach 300. A shot into the eye buys a chance to escape before the tendrils close in. |
| **Crownsplitter** | Each of the two angled jaws carries an eye. Breaking one jaw can also remove a hold beam. The small centre tendril reaches 300, well beyond the 170 bite. Watch for regrowth. |

### 92 · Drifters

| Design | What to watch for |
| --- | --- |
| **Ribbon Calf** | A calf with an adult tail and a long frond for a nose. Both grazing beams point sideways. Try crossing directly ahead, then compare that with passing beside its belly. |
| **Evening Star** | Adult lips cover fore and aft, calf lips the flanks. Four fixed beams reach 160. Approach between them. The belly has its own drive even after losing every lip. |

### 93 · Anomalies

These hearts have no propulsion. Violet knots pull at 1,100, cyan arcs burn at 420 and yellow blooms launch slow proximity mines with 900 range. Struts break up the silhouette and give a fast ship something small to aim for.

| Design | What to watch for |
| --- | --- |
| **Ebb Clock** | Two curled arms hold a knot apiece, with an arc at each corner. Two more knots sit against the heart. Cutting both arms still leaves a pull. |
| **Split Horizon** | Two rails frame the gap. Each has mines on the inside and arcs at the tips. Shoot the narrow post that holds a rail before trying to run the opening. |
| **Widow Net** | The left and right forks carry four blooms in total. The top and bottom forks point four arcs inward. Cut a horizontal arm to shed mine launchers, or a vertical one to thin the arcs. |

## Trying the designs

Use the [normal installation steps](../README.md#install) with this branch. All twelve Lua files are in the existing `ships` directory. The three boats, three Burrowers and two Drifters use factions already present in Zone fleets. Random selection and encounter frequency still need a game test.

**The mill and three anomalies are opt-in fortress encounters.** The generated region file still contains the original fortress names. Faction 93 has no roaming fleet. The mill can move because the standard Scavenger cab includes its own drive.

For a focused test, make a disposable copy of the mod and enable only that copy. In its `regions.lua`, temporarily replace the single `fortress` line with the following list. Use a fresh test galaxy and the existing fortress count. To isolate one encounter, leave only that name in the list.

```lua
  fortress = { "90_Low Water Mill", "93_Ebb Clock", "93_Split Horizon", "93_Widow Net" },
```

No new AI, save data, faction IDs, shape IDs or block IDs are required. The original ships, generated tables, AI source and binary are unchanged.

## Checks

From the repository root, run `node tidepools/check.mjs` with a recent Node.js installation. No packages are needed. The checker reads the data tables as text, verifies names and faction ownership, requires one command block, tests convex polygons for overlap and follows coincident ports with opposing normals back to the command block. It checks the twelve listed files only.

The reference result is **217 blocks and 205 joined port pairs** across 12 designs. The tolerance for position and polygon separation is 0.0001 world units. Decorative shrouds are excluded from collision checks. This test cannot check engine loading, AI, movement, weapon clearance, spawn selection or balance.

## Twelve designs to try next

These are sketches for the next pass. Each uses existing block functions and offers a quick test under fire.

| Faction | Sketch | First playtest |
| --- | --- | --- |
| 90 | **Ratchet** · Put one flinger in front of a tiny cab and give both rear corners their own thrust pod. | Knock off a pod. Can it still keep the nose near a passing Nailfly? |
| 90 | **Tin Harp** · Hang three mite launchers on a single tall mast beside the cargo bins. | Can a burst cut the mast before the second wave launches? |
| 90 | **Sidelock** · Lay a press at one end of a short yard with both rakes and all the armour on the other end. | Compare a fast pass from the press side with a run through the armoured end. |
| 91 | **Backbiter** · Mount a small jaw facing aft on a tailless Grub with two large fins. | Test a straight pursuit against a wide crossing pass. |
| 91 | **Pinhole** · Give a Swarmling a single side-mounted Grub Eye. | Does a tiny hold beam make a pair of cannon flies dangerous without stopping the player for too long? |
| 91 | **Scissor Pup** · Put small jaws on the two cheek ports and leave the middle empty. | Find out whether a fast, narrow hull can slip between the bites. |
| 92 | **Veil** · Fit a calf with two adult fronds, one forward lip and the smallest tail. | Test whether the wide fronds screen the belly without trapping the calf in rocks. |
| 92 | **Aftertaste** · Give the adult a rear lip and forward frond, keeping both side fronds. | A trailing ship meets the bite. How quickly can a player spot the reversal? |
| 92 | **Oarlock** · Give a small belly two sideways tail thrusters and a single forward lip. | Test sideways acceleration and whether the existing AI can steer it through a gap. |
| 93 | **Drawbridge** · Suspend two arcs on one long crosspiece with a lone knot at its foot. | Time a pass after the crosspiece breaks while the knot still pulls. |
| 93 | **Snowblind** · Put three blooms on a long uneven branch and a single arc on the opposite stub. | Try slipping around the arc during the gap between mine volleys. |
| 93 | **Bell Rope** · Alternate gravity knots and arcs along a straight line of struts. | Compare cutting the first link with picking off each exposed emitter. |

Rook’s Z-Life was made by Rook with Claudia. Tidepools designs, checker, field guide and plate by Codex for Rook. The [code licence](../LICENSE) and [art and text licence](../LICENSES/CC-BY-SA-4.0.txt) follow the original project.

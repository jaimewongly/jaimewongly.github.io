# New art and the Mr. Picky review

"Mr. Picky" is the house artist role: an artist agent briefed to be fussy about the house style, who critiques
its own work before anyone sees it. Jaime wants art right the first time, so nothing reaches her until it has
been through this.

## How a game's art gets made

1. **Build with stand-ins first.** The game plays start to finish with simple shapes drawn in code. Each drawing
   later replaces one stand-in, and the stand-in stays as the fallback.
2. **A written art brief:** what each piece is for, its size (viewBox), its anchor point, how the game uses it
   (top-down, facing the camera, tiled, stretched), the palette, Jaime's picks so far, and the avoid list.
3. **Check what we have** before drawing: `house/js/props.js` for common items, `dress-up/js/cast.js` for
   friends ([cast-and-props.md](cast-and-props.md)).
4. **The riskiest piece first**, on one contact sheet, for a yes before the rest is drawn.
5. **Batches:** a folder of SVGs plus entries in one `manifest.json` (`id`, `group`, `svg`, `viewBox`, `anchor`,
   `note`) and a contact sheet per group (Teeny Golf's `img/manifest.json` is the model). Several artists may
   work at once, each owning its own folders and groups, sharing one manifest.
6. **Self-critique:** a 4x zoom check (no fills crossing outlines, eyes clear of edges, patterns inside their
   shape, parts attached), the style checks, and a pass for anything that reads as the wrong thing.

The standing avoid list for every brief: bugs (beetles, fireflies, caterpillars, snails and worms are fine),
owls, dragons, barns, stripes, gingham, lavender, too much pink, stacked-circle clouds, glows, strobing, any
gambling look, emojis, teeth and claws, wild big animals as scenery, furniture at a three-quarter angle.

## The review: every option, a second reviewer

1. **Render every option**, not only the defaults: every slot, every picker tile, every state (open and closed,
   lit and unlit, each animation frame), at real size and zoomed, into contact sheets. Use a script so nothing is
   skipped; coverage must be complete (0 missing).
2. **A fresh, strict reviewer** (not the artist) checks the sheets against the house rules and the brief.
3. **An independent second reviewer** checks the same sheets without seeing the first review.
4. The artist fixes what they found; **re-review after the fixes**.
5. The hub scans the sheets for floating objects, circle blobs, wrong layering and unfortunate shapes before
   anything reaches Jaime.

Reviewers see only the brief, the approved list and their sheets. Run at most about six at once.

Small side items need their own sheet. Wide scene shots hide them, so render every prop LARGE beside the
house's best (`racer/tools/prop_sheet.py` for racer tracks) and score each one.

## The anatomy checklist (any art that poses, dresses or paints a cast friend)

Give both reviewers this list. They score each item **pass or fail for every character, one by one**, in a table
(one row per friend per look, try-ons included). A general "looks good" doesn't count; reviewers missed all of
these until they had to score them row by row.

| # | Check | Pass when |
|---|---|---|
| A | Arm origin at the shoulder | Every arm, re-posed ones included, starts at the side of the body below the head and reaches its instrument or prop from there. Never from the chin, face or mane. |
| B | Feet visible | Clothes stop above the feet (the two round lobes at the bottom of the body). Nothing reads as a onesie. |
| C | Footwear under the hems | Boots sit on the feet and go under the pant or skirt hem, never higher than it. With no pants, they're just boots at feet height. |
| D | No hair | No friend has hair (fringes, pompadours, bangs). Hats and bows are fine. Paint and patterns mustn't read as bangs, a widow's peak or a beard. |
| E | Face paint complete, eyes readable | Paint covers the face as one designed whole, not a stray patch under the eyes. Eye rings and pupils stay on top. Nothing reads as a bug, teeth, a letter or a real band's paint. |
| F | Clothes follow the body outline | Garments are clipped to the friend's own body, nothing floats or sticks out, and the head covers the neckline. |
| G | Eyebrows visible in their usual spot | Each friend who has brows (the little cream marks above the eyes) still shows them, in their usual place, on top of any face paint, hat or mask. On black paint they're cream-white; on white paint they're black (Pepper's half-and-half face: white on the black half, black on the white half). |

How to make the sheets for it:
- Show every friend **off stage** too, without the piano, drum kit or counter in front of them, so feet and hems
  can be seen.
- Show faces large in their own strip.
- Hidden arms stay hidden: a friend whose arms are under an instrument (Leelee at the piano) gets no arms or sleeves drawn at all.
- In the drawing code, start re-posed arms at the shoulder anchors (house body: about (66,184) and (134,184)), not
  at the neck. Cut garments at a hem line above the feet. Put boots in under the clothes layer.
- Fix every fail, then re-score the whole table, not just the rows that failed.

## Showing Jaime

- One phone-size mock-up, at most three options labelled A, B, C, with your pick. No extra sizes unless asked.
- Work from real phone screenshots of the game where possible.
- Her notes come back as numbered rounds. Small fixes she has already described go live without another look;
  a new look gets a look. Food drawings always wait for her review.

## Per-game visual checklists

- Toot Toot Rally: the "Eye" rows of `racer/docs/NEW-TRACK-CHECKLIST.md`, with `card_shots.py --survey` sheets.
- Covers: `arcade/tools/covers/README.md` (contact sheet of every cover).
- Rooms and the closet: render every option into sheets the same way.

"""Builds js/words.js for Trail Ride from word lists already in this repo (no downloads).

  friendly: start words, goal words and every par path come only from these. They are Comfy Clues' everyday fill
            words (plain-crossword/tools/words.txt) that are also in Sunny Stacks' common tier, plus a few
            friendly extras, minus the words in UNFRIENDLY below (drink, harm, religion, grown-up, odd or British-only, and Jaime's
            house rules: no barns, no bees, spiders or other creepy-crawlies).
  valid:    any step the player makes is accepted if it is in here: Sunny Stacks' common + rare tiers
            (sunny-stacks/words, SCOWL, slurs already taken out) plus the friendly words.

Usage (from the repo root): python -I trail-ride/tools/build_words.py
"""
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def decode(path):
    out, prev = [], ""
    for line in open(path, encoding="utf-8").read().splitlines():
        if line:
            prev = prev[:DIG.index(line[0])] + line[1:]
            out.append(prev)
    return out

EXTRA = "axe emu soy orb aloe cafe tram vole gecko donut macaw scone rover"
UNFRIENDLY = """
gun war rum gin ale pub ill nun mob woe gut hob lea nib yen ion ode oaf ire ego ply rue roe sty wee fen sow lag
die dud pus sin vat tar imp sly
nude evil liar beer wine gang hate doom dole debt kill harm hurt riot tomb bust cult earl lard lido mace monk oath
pent rife rote rump veto visa wily sake ream quay bane babe hymn holy idol lord jail dame male wife scar
stab slay slum smut stab tart tare toll hoax hymn jest kerb cosy grey vain wail weep moan lurk doze dole doom
lone lame limp lice mope ruin rash rant prey pity pain lust loot liar kill fiend gory
vodka lager cigar tumor ulcer death toxic bible pagan saint piety witch theft rifle sewer fover heist widow nasty
cruel drunk idiot dunce miser poach grief guilt virus crone madam sober tipsy elope sworn swear homer china rumba
sauna stink blame bleak bully cheat curse demon devil dread enemy fraud gross knife sword spite sneer taunt tease
wrath weird wound wreck worse worst snare scowl scald scare scary gloom grime greed feign faint panic peril
plead prone havoc decay grave flesh fiery lyric lorry mould plait poser piper ninja kebab dingo inbox teary
tick hive sting swarm buzz grub pest drone adder cobra viper boa brew pint cider stout spear blade raid
forte dote irk wry hew gild alas folly
gag keg rat rob fat sob rot fly slap army pray ugly fool whip lash grim fear fail ache sore worm cage trap
drown scalp fight punch thief steal crook cough sweat drool strip tramp slime crash snake
barn barns bee bees ant ants wasp flea moth gnat bug bugs mite lice louse hornet spider midge roach slug leech
"""

common = set(decode(os.path.join(ROOT, "sunny-stacks/words/common.txt")))
rare = set(decode(os.path.join(ROOT, "sunny-stacks/words/rare.txt")))
bad = set(UNFRIENDLY.split())
fill = set()
for line in open(os.path.join(ROOT, "plain-crossword/tools/words.txt"), encoding="utf-8"):
    if not line.startswith("#"):
        fill |= set(line.split())
friendly = {n: sorted(w for w in (fill & common) | set(EXTRA.split()) if len(w) == n and w not in bad and w.isalpha())
            for n in (3, 4, 5)}
valid = {n: sorted(w for w in common | rare | set(friendly[n]) if len(w) == n and w.isalpha() and w.islower())
         for n in (3, 4, 5)}

def js(d):
    return "{ " + ", ".join(f'{n}: "{" ".join(ws)}"' for n, ws in d.items()) + " }"

out = os.path.join(ROOT, "trail-ride/js/words.js")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Trail Ride's words, made by tools/build_words.py (do not edit by hand; edit the tool and run it again).\n")
    f.write(" * friendly: starts, goals and par paths. valid: every step the player may make. Space-separated, per length. */\n")
    f.write("window.TRAIL_WORDS = {\n  friendly: " + js(friendly) + ",\n  valid: " + js(valid) + ",\n};\n")
for n in (3, 4, 5):
    print(n, "friendly", len(friendly[n]), "valid", len(valid[n]))
print("wrote", out, os.path.getsize(out), "bytes")

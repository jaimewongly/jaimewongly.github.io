"""Robot test for the seasonal cards and postcards (js/letters-cards.js, wired into js/letters.js). Needs Edge or Chrome;
serves the repo itself on a spare local port and drives one headless browser (tools/smoke/cdp.py), on its own fresh
profile (nothing of a real player's is touched).

    python arcade/tools/letters/robot_cards.py [--shots out/]

Checks, on the real town page at phone size:
  - every card and postcard picture exists (img/letters/), and every entry has a known friend;
  - the first mail due in a season is that season's card (Christmas on Dec 30), and only one card a season;
  - a postcard only comes from a place she has played, and is about one mail in six (over many draws);
  - a card on the board is the friend's envelope; it opens, "Open the card" shows the inside, it files into the mailbox;
  - a postcard is pinned picture side up, turns over (and back), and the mailbox marks both kinds;
  - the loop: nothing repeats until every piece of its kind has come (letters: every one she can get right now); then
    from the beginning (cards season by season),
    saved in cozy.letters.v1; an older save still works; postcards are addressed to the town mailbox;
  - the holiday cards (js/letters-holidays.js): each holiday's window (first day, the day itself, last day, and the
    days just outside), early and late arrivals (3 days either side), the 20-hour gap, a holiday card going ahead of
    the season's card, one per holiday per year, the season's card still coming once that season, the Halloween weekly
    spread through October (no repeats until all twenty have come), the loop, and the cards showing right (the April
    Fools' front pretends, the inside lets the joke out; Arcade Day signed by everyone and naming the town, a renamed
    town too; the year's animal filled in);
  - no page errors, and the words never spill out of a postcard's back.
The page runs on a fixed clock (Dec 22, 2026, noon: winter, outside every holiday window), so the checks don't depend
on the day they run.
Exit 1 on any failure."""
import argparse, functools, http.server, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser  # noqa: E402

fails = []
def ok(cond, what):
    print(("PASS " if cond else "FAIL ") + what)
    if not cond: fails.append(what)


HOL_JS = r"""
const LC = LETTERS_CARDS, CL = COZY_LETTERS, S = CL.state(), DAY = 864e5, out = {};
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();
const reset = () => { S.wait = null; S.next = 0; S.hol = {}; S.sent = { 'baba-rain-book': 1 }; delete S.loop; S.read = []; S.cardSeason = null; };
const read = (t) => { if (S.wait) { S.read.push(Object.assign({}, S.wait, { r: t })); S.wait = null; S.next = t + 4 * DAY; } };
const kind = () => S.wait ? (LC.BY[S.wait.id] && LC.BY[S.wait.id].hol ? 'hol:' + LC.BY[S.wait.id].s : CL.kindOf(S.wait) || 'letter') : null;
localStorage.setItem('arcade.played', '{}');
// 1. each holiday's window: open on the first day, the day itself and the last day; shut the day before and after
const W = {
  arcadeday: [[[2027, 12, 24], [2027, 12, 27], [2027, 12, 30]], [[2027, 12, 23], [2027, 12, 31]]],
  newyear: [[[2027, 12, 29], [2028, 1, 1], [2028, 1, 4]], [[2027, 12, 28], [2028, 1, 5]]],
  valentine: [[[2027, 2, 11], [2027, 2, 14], [2027, 2, 17]], [[2027, 2, 10], [2027, 2, 18]]],
  fools: [[[2027, 3, 29], [2027, 4, 1], [2027, 4, 4]], [[2027, 3, 28], [2027, 4, 5]]],
  earth: [[[2027, 4, 19], [2027, 4, 22], [2027, 4, 25]], [[2027, 4, 18], [2027, 4, 26]]],
  lunar: [[[2027, 2, 3], [2027, 2, 6], [2027, 2, 12], [2028, 1, 23], [2028, 2, 1]], [[2027, 2, 2], [2027, 2, 13], [2028, 1, 22], [2028, 2, 2]]],
  harvest: [[[2027, 10, 8], [2027, 10, 12], [2027, 10, 16]], [[2027, 10, 7], [2027, 10, 17]]],
  halloween: [[[2027, 10, 1], [2027, 10, 15], [2027, 10, 31]], [[2027, 9, 30], [2027, 11, 1]]],
};
reset(); out.windows = [];
for (const h of Object.keys(W)) { const c = LC.hols.find((x) => x.s === h);
  W[h][0].forEach((d) => { if (!CL.eligible(c.id, at(...d))) out.windows.push(h + ' shut on ' + d.join('-')); });
  W[h][1].forEach((d) => { if (CL.eligible(c.id, at(...d))) out.windows.push(h + ' open on ' + d.join('-')); }); }
// 2. early and late: she read a letter recently, so the usual 3-5 day wait isn't over; in the window it comes anyway
const arrive = (t, lastRead) => { reset(); S.read = [{ id: 'baba-rain-book', f: 'baba', at: lastRead - 1000, r: lastRead, t: 'x' }]; S.next = lastRead + 4 * DAY; CL.check(t); return kind(); };
out.early = arrive(at(2027, 2, 11), at(2027, 2, 9)); out.late = arrive(at(2027, 2, 17), at(2027, 2, 15));
out.after = arrive(at(2027, 2, 18), at(2027, 2, 16)); out.fresh10h = arrive(at(2027, 2, 14, 20), at(2027, 2, 14, 10)); out.fresh21h = arrive(at(2027, 2, 15, 9), at(2027, 2, 14, 10));
out.foolsEarly = arrive(at(2027, 3, 29, 9), at(2027, 3, 27)); out.lunarLate = arrive(at(2028, 2, 1, 18), at(2028, 1, 30));
// 3. ahead of everything: the season's card is due too (a new season); the holiday comes first, the season's card
//    with the next mail, then neither again
reset(); CL.check(at(2027, 4, 1)); out.first = kind();
read(at(2027, 4, 1, 13)); S.next = 0; CL.check(at(2027, 4, 2)); out.second = kind();
read(at(2027, 4, 2, 13)); S.next = 0; CL.check(at(2027, 4, 3)); out.third = kind();
// 4. once per holiday per year; the other card next year; then the loop from the beginning
reset(); const vals = [];
for (const y of [2027, 2028, 2029, 2030, 2031]) { for (const d of [12, 13, 14, 15, 16]) { S.next = 0; S.cardSeason = LC.seasonKey(new Date(at(y, 2, d))); CL.check(at(y, 2, d)); if (S.wait && kind() === 'hol:valentine') vals.push(y + ':' + S.wait.id); read(at(y, 2, d, 14)); } }
out.vals = vals;
// 5. October: she visits every day and reads what came; one Halloween card a week, Harvest Thanks once
const october = (y) => { const got = []; let harvest = 0; for (let d = 1; d <= 31; d++) { const t = at(y, 10, d); CL.check(t); const k = kind(); if (k === 'hol:halloween') got.push([d, S.wait.id]); if (k === 'hol:harvest') harvest++; read(t + 36e5); } return { got, harvest }; };
reset(); S.cardSeason = 'x'; out.oct1 = october(2027); out.oct2 = october(2028); out.oct3 = october(2029); out.oct4 = october(2030); out.oct5 = october(2031);
out.halloweenAll = LC.hols.filter((c) => c.s === 'halloween').map((c) => c.id);
// 6. the cards show right
reset(); CL.deliver('card-hol-fools-jingles'); out.foolsFront = LC.cardFront(S.wait).indexOf('Merry Christmas') >= 0; out.foolsInside = LC.cardInside(S.wait).indexOf("April Fools'") >= 0;
reset(); __clock(at(2027, 2, 7)); CL.deliver('card-hol-lunar-lion'); out.lunarText = LC.fill(S.wait.t, new Date(S.wait.at)); out.lunarFront = /Year of the Goat/.test(LC.cardFront(S.wait));
reset(); CL.deliver('card-hol-arcadeday-baba'); const ins = LC.cardInside(S.wait), nm = COZY_TOWN.get();
out.bdaySeals = (ins.match(/<svg/g) || []).length; out.bdayName = nm === 'Sunville' && ins.indexOf(nm) >= 0 && LC.cardFront(S.wait).indexOf('Happy Birthday, ' + nm) >= 0;
COZY_TOWN.set('Maple Hollow'); out.renamed = LC.cardFront(S.wait).indexOf('Happy Birthday, Maple Hollow') >= 0 && LC.cardInside(S.wait).indexOf('Sunville') < 0; COZY_TOWN.set('Sunville');
__clock(at(2026, 12, 22)); reset();
return JSON.stringify(out);
"""


def holidays(b, base, js, wait, ok):
    b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day"); wait("window.COZY_LETTERS && window.LETTERS_CARDS && LETTERS_CARDS.hols.length && window.COZY_TOWN")
    js("window.__ready = 0; LETTERS_CARDS.ready().then(() => { window.__ready = 1; }); 1"); wait("window.__ready", 150)
    r = json.loads(js("(() => {" + HOL_JS + "})()", 90))
    ok(not r["windows"], f"every holiday's window opens and shuts on the right days {r['windows']}")
    ok(r["early"] == "hol:valentine" and r["late"] == "hol:valentine", f"a holiday card comes early (3 days before) and late (3 days after), skipping the wait; Valentine's before Lunar New Year ({r['early']}, {r['late']})")
    ok(r["foolsEarly"] == "hol:fools" and r["lunarLate"] == "hol:lunar", f"April Fools' early and Lunar New Year late too ({r['foolsEarly']}, {r['lunarLate']})")
    ok(r["after"] is None, f"after the window, the usual wait again ({r['after']})")
    ok(r["fresh10h"] is None and r["fresh21h"] == "hol:valentine", f"never within 20 hours of the last mail read ({r['fresh10h']}, {r['fresh21h']})")
    ok(r["first"] == "hol:fools" and r["second"] == "card" and r["third"] not in ("hol:fools", "card", None), f"the holiday goes ahead of the season's card, which comes next, once ({r['first']}, {r['second']}, {r['third']})")
    v = r["vals"]; ids = [x.split(":", 1)[1] for x in v]
    ok(len(v) == 5 and len(set(ids[:4])) == 4 and ids[4] == ids[0], f"one Valentine's card a year, a new one each year for four years, then the loop from the beginning ({v})")
    for name, o in (("2027", r["oct1"]), ("2028", r["oct2"]), ("2029", r["oct3"]), ("2030", r["oct4"]), ("2031", r["oct5"])):
        weeks = [min(4, (d - 1) // 7) for d, _ in o["got"]]
        ok(weeks == [0, 1, 2, 3, 4] and o["harvest"] == 1, f"October {name}: one Halloween card each week (Oct 1-7, 8-14, 15-21, 22-28, 29-31), Harvest Thanks once ({o['got']}, harvest {o['harvest']})")
    allh, seen = r["halloweenAll"], [i for k in ("oct1", "oct2", "oct3", "oct4", "oct5") for _, i in r[k]["got"]]
    n = len(allh)
    ok(n >= 20 and len(seen) > n and len(set(seen[:n])) == n and set(seen[:n]) == set(allh) and seen[n] == seen[0], f"no Halloween card repeats until all {n} have come (four Octobers), then from the beginning ({seen})")
    ok(r["foolsFront"] and r["foolsInside"], "the April Fools' front pretends to be a Christmas card, and the inside lets the joke out")
    ok("Goat" in r["lunarText"] and "{" not in r["lunarText"] and r["lunarFront"], f"the year's animal is filled in: {r['lunarText'][:90]}")
    ok(r["bdaySeals"] >= 22 and r["bdayName"], f"Arcade Day is signed by everyone and names the town ({r['bdaySeals']} drawings)")
    ok(r["renamed"], "a renamed town gets its own name on the Arcade Day card, even one already delivered")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--port", type=int, default=9660); ap.add_argument("--shots")
    a = ap.parse_args()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{a.port}"
    b = Browser(find_browser(), port=a.port + 1)
    shot = lambda n: a.shots and (os.makedirs(a.shots, exist_ok=True) or b.shot(os.path.join(a.shots, n + ".jpg")))
    js = lambda e, t=30: b.js(e, timeout=t)
    def wait(expr, n=120):
        for _ in range(n):
            time.sleep(0.1)
            try:
                if js(expr): return True
            except Exception: pass
        return False
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=2, mobile=True)
        # the page's clock: fixed to Dec 22, 2026, noon (winter, no holiday window open), moved with __clock(ms)
        now = int(time.mktime((2026, 12, 22, 12, 0, 0, 0, 0, -1)) * 1000)
        b.cmd("Page.addScriptToEvaluateOnNewDocument", source="""(() => { const RD = Date; let off = %d - RD.now();
          function FD(...a) { if (!(this instanceof FD)) return new RD(RD.now() + off).toString(); return a.length ? new RD(...a) : new RD(RD.now() + off); }
          FD.prototype = RD.prototype; FD.now = () => RD.now() + off; FD.UTC = RD.UTC; FD.parse = RD.parse;
          window.Date = FD; window.__clock = (t) => { off = t - RD.now(); }; })();""" % now)
        # a player who has had letters a while, played the rally and Jazz Jam, and is due a piece of mail (winter)
        state = {"v": 1, "next": 0, "wait": None, "read": [{"id": "baba-rain-book", "f": "baba", "at": now - 9e8, "r": now - 8e8, "t": "x", "ps": ""}],
                 "sent": {"baba-rain-book": now - 9e8}, "hinted": 1}
        played = {"racer": now - 86400000, "jazz-jam": now - 86400000}
        b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day")
        wait("document.readyState === 'complete'")
        js(f"localStorage.setItem('cozy.letters.v1', {json.dumps(json.dumps(state))}); localStorage.setItem('arcade.played', {json.dumps(json.dumps(played))}); 1")
        b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day")
        ok(wait("window.COZY_LETTERS && window.LETTERS_CARDS"), "the town loads the letters and the cards")
        LC = "LETTERS_CARDS"
        missing = js(f"""(async () => {{ const L = {LC}.list, bad = []; for (const l of L) {{ const f = l.k === 'card' ? 'card-' + l.scene : l.id;
            const r = await fetch('img/letters/' + f + '.webp', {{ method: 'HEAD' }}); if (!r.ok) bad.push(f); if (!LETTERS_ART.F[l.f]) bad.push('friend ' + l.f); }} return JSON.stringify(bad); }})()""", 60)
        ok(missing == "[]", f"every picture and friend exists {missing}")
        w = json.loads(js("JSON.stringify(COZY_LETTERS.state().wait)"))
        ok(w and w["id"].startswith("card-xmas"), f"the first mail of the season is its card: {w and w['id']}")
        ok(js("COZY_LETTERS.state().cardSeason") == js("LETTERS_CARDS.seasonKey(new Date())"), "the season's card is remembered")
        # on the board: the envelope; open it
        ok(js("!!document.querySelector('#sq-letter .lt-env') && !document.querySelector('#sq-letter.is-post')"), "a card waits in the friend's envelope")
        js("document.getElementById('square').scrollIntoView(); document.getElementById('sq-letter').click(); 1")
        ok(wait("!!document.querySelector('.lc-card .lc-cf svg image')", 250), "the card opens on its front")
        time.sleep(2.2); shot("1-card-front")
        ok(js("!!document.querySelector('.lc-cf svg svg')"), "the friend stands on the card's front")
        js("document.querySelector('[data-turn]').click(); 1"); time.sleep(1.0)
        ok(js("document.querySelector('.lc-ci') && !document.querySelector('.lc-ci').hidden && document.querySelector('.lc-cf').hidden"), "Open the card shows the inside")
        ok(js("document.querySelector('[data-turn]').textContent") == "Close the card", "the button reads Close the card")
        shot("2-card-inside")
        js("document.querySelector('[data-file]').click(); 1"); time.sleep(1.4)
        ok(js("!COZY_LETTERS.state().wait && COZY_LETTERS.state().read.slice(-1)[0].id.startsWith('card-')"), "the card files into the mailbox")
        # only one card a season, and postcards about one in six from played places only
        draws = json.loads(js("""(() => { const S = COZY_LETTERS.state(), keep = JSON.stringify(S); const n = { card: 0, post: 0, letter: 0, bad: 0 };
            for (let i = 0; i < 600; i++) { S.wait = null; S.next = 0; COZY_LETTERS.check(); const w = S.wait; if (!w) continue; const k = COZY_LETTERS.kindOf(w) || 'letter'; n[k]++;
              if (k === 'post' && !LETTERS_CARDS.placeGames(LETTERS_CARDS.BY[w.id]).some((g) => g === 'racer' || g === 'jazz-jam')) n.bad++;
              delete S.sent[w.id]; }
            localStorage.setItem('cozy.letters.v1', keep); return JSON.stringify(n); })()""", 60))
        ok(draws["card"] == 0, f"no second card in the same season ({draws})")
        frac = draws["post"] / max(1, draws["post"] + draws["letter"])
        ok(0.09 < frac < 0.26 and draws["bad"] == 0, f"postcards about one in six, only from played places ({frac:.2f})")
        # a postcard: pinned on the board, turns over and back
        b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day"); wait("window.COZY_LETTERS")
        js("COZY_LETTERS.deliver('post-treetops'); 1")
        ok(js("!!document.querySelector('#sq-letter.is-post .lc-pin')"), "a postcard is pinned picture side up")
        js("document.getElementById('square').scrollIntoView(); document.getElementById('sq-letter').click(); 1")
        ok(wait("!!document.querySelector('.lc-post .lc-pf svg image')", 250), "the postcard opens on its picture")
        time.sleep(1.0); shot("3-post-front")
        js("document.querySelector('[data-turn]').click(); 1"); time.sleep(1.0)
        ok(js("document.querySelector('.lc-post').dataset.open") == "1" and js("getComputedStyle(document.querySelector('.lc-pb')).zIndex") == "2", "Turn it over puts the back on top")
        spill = js("(() => { const w = document.querySelector('.lc-pwords'), p = document.querySelector('.lc-pb'); return w.getBoundingClientRect().bottom - p.getBoundingClientRect().bottom; })()")
        ok(spill < -8, f"the words stay on the card ({spill:.0f}px)")
        shot("4-post-back")
        js("document.querySelector('[data-turn]').click(); 1"); time.sleep(1.0)
        ok(js("document.querySelector('.lc-post').dataset.open") == "0", "and back to the picture")
        js("document.querySelector('[data-file]').click(); 1"); time.sleep(1.4)
        js("document.getElementById('sq-mailbox').click(); 1"); time.sleep(0.6)
        ok(js("document.querySelectorAll('.lb-kind').length") == 2, "the mailbox marks the card and the postcard")
        shot("5-mailbox")
        js("[...document.querySelectorAll('.lb-row')].find((r) => r.querySelector('.lb-kind')).click(); 1")
        ok(wait("!!document.querySelector('.lc-post, .lc-card')", 250), "a card or postcard opens again from the mailbox")
        # every postcard's words fit its back, at the smallest phone
        b.cmd("Emulation.setDeviceMetricsOverride", width=360, height=740, deviceScaleFactor=2, mobile=True)
        over = json.loads(js("""(() => { const out = []; const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:0;width:328px'; document.body.appendChild(host);
            LETTERS_CARDS.posts.forEach((p) => { host.innerHTML = '<div class="lc-post"><div class="lc-face lc-pb">' + LETTERS_CARDS.postBack(Object.assign({ at: Date.now() }, p)) + '</div></div>';
              const w = host.querySelector('.lc-pwords').getBoundingClientRect(), c = host.querySelector('.lc-pb').getBoundingClientRect(); if (w.bottom > c.bottom - 10) out.push(p.id + ' ' + Math.round(w.bottom - c.bottom)); });
            host.remove(); return JSON.stringify(out); })()"""))
        ok(not over, f"every postcard's words fit at 360px {over}")
        # the loop (js/letters-loop.js): nothing repeats until every piece of its kind has come; then from the beginning
        b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day"); wait("window.COZY_LETTERS && window.LETTERS_LOOP")
        loop = json.loads(js("""(() => { const S = COZY_LETTERS.state(), LC = LETTERS_CARDS, D = COZY_LETTERS.data, out = {}, t0 = Date.now() - 400 * 864e5;
            const fresh = () => { S.wait = null; S.next = 0; };
            localStorage.setItem('arcade.played', '{}');   // no postcards in the way
            // a season with a card still unseen: that card, never a repeat
            const xm = LC.cards.filter((c) => c.s === LC.season()), key = LC.seasonKey();
            S.sent = { 'baba-rain-book': t0 }; delete S.loop; xm.slice(1).forEach((c, i) => { S.sent[c.id] = t0 + i * 1000; });
            fresh(); S.cardSeason = null; COZY_LETTERS.check(); out.unseen = S.wait && S.wait.id === xm[0].id;
            // every card of the season seen: they come again, oldest first, one round through and then the next
            const order = []; for (let i = 0; i < xm.length + 1; i++) { fresh(); S.cardSeason = null; COZY_LETTERS.check(); order.push(S.wait && S.wait.id); }
            out.order = order; out.round = S.loop && S.loop['card:' + LC.season()] && S.loop['card:' + LC.season()].n;
            out.oneASeason = (() => { fresh(); COZY_LETTERS.check(); return !S.wait || COZY_LETTERS.kindOf(S.wait) !== 'card'; })();
            // other seasons never loop because this one did
            out.otherSeasons = Object.keys(S.loop).every((g) => g === 'card:' + LC.season());
            // letters: one never-sent letter left, so it is the only one that may come (over many draws)
            S.cardSeason = key; const plain = D.L.filter((l) => l.k === 'own'), last = plain[plain.length - 1];
            S.sent = {}; D.L.forEach((l, i) => { if (l !== last) S.sent[l.id] = t0 + i * 1000; }); LC.list.forEach((l) => { S.sent[l.id] = t0; }); delete S.loop;
            let bad = 0; for (let i = 0; i < 200; i++) { fresh(); COZY_LETTERS.check(); if (S.wait && S.wait.id !== last.id) bad++; if (S.wait) { delete S.sent[last.id]; } }
            out.lettersNoRepeat = bad;
            // every letter seen: the letters loop, the oldest one that fits first, and no letter twice in a round
            S.sent[last.id] = Date.now(); delete S.loop; const got = [];
            for (let i = 0; i < 40; i++) { fresh(); COZY_LETTERS.check(); if (S.wait) got.push(S.wait.id); }
            const fits = D.L.filter((l) => COZY_LETTERS.eligible(l.id)).sort((a, b) => S.sent[a.id] - S.sent[b.id]);
            out.letterFirst = got[0] === (fits[0] && fits[0].id); out.letterDupes = got.length - new Set(got).size; out.letterCount = got.length;
            // postcards: all seen, so they may come again, still only from places she has played
            localStorage.setItem('arcade.played', JSON.stringify({ racer: Date.now() })); delete S.loop; let posts = 0, wrong = 0;
            for (let i = 0; i < 400; i++) { fresh(); COZY_LETTERS.check(); if (S.wait && COZY_LETTERS.kindOf(S.wait) === 'post') { posts++; if (!LC.BY[S.wait.id].g || LC.BY[S.wait.id].g.indexOf('racer') < 0) wrong++; } }
            out.posts = posts; out.postWrong = wrong;
            // the loop is saved with the letters
            out.saved = !!(JSON.parse(localStorage.getItem('cozy.letters.v1')).loop || {}).post;
            return JSON.stringify(out); })()""", 60))
        ok(loop["unseen"], "a season's unseen card comes before any repeat")
        xm_ids = json.loads(js("JSON.stringify(LETTERS_CARDS.cards.filter((c) => c.s === LETTERS_CARDS.season()).map((c) => c.id))"))
        want = xm_ids[1:] + xm_ids[:1]   # the unseen one came last, so it repeats last
        ok(loop["order"][:len(xm_ids)] == want and loop["order"][-1] == want[0] and loop["round"] == 2, f"a season's cards loop from the beginning ({loop['order']}, round {loop['round']})")
        ok(loop["oneASeason"] and loop["otherSeasons"], "still one card a season, and each season loops on its own")
        ok(loop["lettersNoRepeat"] == 0, f"no letter repeats while one is still unseen ({loop['lettersNoRepeat']})")
        ok(loop["letterFirst"] and loop["letterDupes"] == 0 and loop["letterCount"] > 10, f"letters loop oldest first, none twice in a round ({loop})")
        ok(loop["posts"] > 10 and loop["postWrong"] == 0, f"postcards loop, only from played places ({loop['posts']}, {loop['postWrong']})")
        ok(loop["saved"], "the loop is kept in cozy.letters.v1")
        # letters loop on what she can get now: best and play letters for games never bested or played don't block it
        lz = json.loads(js("""(() => { const S = COZY_LETTERS.state(), LC = LETTERS_CARDS, D = COZY_LETTERS.data, out = {}, t0 = Date.now() - 300 * 864e5;
            const fresh = () => { S.wait = null; S.next = 0; };
            localStorage.setItem('arcade.played', '{}'); localStorage.removeItem('cozy.bests.v1'); localStorage.removeItem('cozy.wardrobe');
            S.cardSeason = LC.seasonKey(); delete S.loop; S.bests = {}; S.sent = {};
            D.L.forEach((l, i) => { if (l.k !== 'best' && l.k !== 'play') S.sent[l.id] = t0 + i * 1000; }); LC.list.forEach((l) => { S.sent[l.id] = t0; });
            const got = []; for (let i = 0; i < 30; i++) { fresh(); COZY_LETTERS.check(); if (S.wait) got.push(S.wait.id); }
            const fits = D.L.filter((l) => COZY_LETTERS.eligible(l.id)).sort((a, b) => S.sent[a.id] - S.sent[b.id]);
            out.count = got.length; out.dupes = got.length - new Set(got).size; out.first = got[0] === (fits[0] && fits[0].id);
            out.noBestPlay = got.every((id) => ['best', 'play'].indexOf(D.L.find((l) => l.id === id).k) < 0);
            // a game she now plays: its never-sent play letter comes ahead of any repeat
            const pl = D.L.find((l) => l.k === 'play'); localStorage.setItem('arcade.played', JSON.stringify({ [pl.g[0]]: Date.now() }));
            fresh(); COZY_LETTERS.check(); out.newPlay = !!S.wait && D.L.find((l) => l.id === S.wait.id).k === 'play' && !got.includes(S.wait.id);
            localStorage.setItem('arcade.played', '{}');
            // a new best: one best letter for it, and never a second for the same best
            const g = (window.ARCADE_GAMES || []).find((x) => x.id === 'sock-drawer') || window.ARCADE_GAMES[0];
            localStorage.setItem('cozy.bests.v1', JSON.stringify({ [g.id + '|endless']: { kind: 'time', value: 95, at: Date.now() - 60000, label: '' } }));
            let bests = 0; for (let i = 0; i < 40; i++) { fresh(); COZY_LETTERS.check(); if (S.wait && D.L.find((l) => l.id === S.wait.id).k === 'best') bests++; }
            out.bests = bests; localStorage.removeItem('cozy.bests.v1');
            return JSON.stringify(out); })()""", 60))
        ok(lz["count"] > 10 and lz["dupes"] == 0 and lz["first"] and lz["noBestPlay"], f"letters loop on what she can get now, oldest first, none twice in a round ({lz})")
        ok(lz["newPlay"], "a letter that newly fits comes ahead of any repeat")
        ok(lz["bests"] == 1, f"a new best brings one best letter, never a second for the same best ({lz['bests']})")
        holidays(b, base, js, wait, ok)
        # an older save (no sent, no loop; or a broken loop) still works
        old = js("""(() => { localStorage.setItem('cozy.letters.v1', JSON.stringify({ v: 1, next: 0, wait: null, read: [], loop: 'x' })); return 1; })()""")
        b.cmd("Page.navigate", url=f"{base}/arcade/town.html?season=winter&time=day"); wait("window.COZY_LETTERS")
        ok(js("!!COZY_LETTERS.state().wait && typeof COZY_LETTERS.state().loop === 'object'"), "an older save still gets its mail")
        # the town's postcards are addressed to the mailbox (option B)
        js("COZY_LETTERS.deliver('post-moon'); document.getElementById('sq-letter').click(); 1")
        ok(wait("!!document.querySelector('.lc-pb svg')", 250) and js("document.querySelector('.lc-pb svg').textContent.indexOf('To the mailbox') >= 0"), "a postcard's back is addressed to the town mailbox")
        errs = [e["params"]["exceptionDetails"].get("exception", {}).get("description", "error")[:200] for e in b.take_events() if e.get("method") == "Runtime.exceptionThrown"]
        ok(not errs, f"no page errors {errs}")
    finally:
        b.close(); srv.shutdown()
    print(f"\n{len(fails)} fail")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()

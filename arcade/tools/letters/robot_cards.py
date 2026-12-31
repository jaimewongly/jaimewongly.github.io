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
  - no page errors, and the words never spill out of a postcard's back.
Exit 1 on any failure."""
import argparse, functools, http.server, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser  # noqa: E402

fails = []
def ok(cond, what):
    print(("PASS " if cond else "FAIL ") + what)
    if not cond: fails.append(what)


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
        # a player who has had letters a while, played the rally and Jazz Jam, and is due a piece of mail (Dec 30: winter)
        now = int(time.time() * 1000)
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

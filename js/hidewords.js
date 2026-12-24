// Words the game never shows by itself: swearing, slurs and crude words.
// A player who spells one still scores it (Jaime's call: that is the player's own word),
// but the game never picks one for "Best word you missed" or the list of missed words.
// BASES holds base words; plurals and -ed / -ing / -er forms are matched automatically.
// A base starting with "=" only matches itself and its plural (for words whose other
// forms are everyday words).
(function () {
  "use strict";

  const BASES = (
    "fuck fucker motherfucker fuckup fuckwit fuckhead fuckface " +
    "shit shitty shite shithead shithole shitface shitfaced bullshit horseshit dipshit apeshit batshit shitload shitstorm " +
    "piss pissy damn goddamn goddam dammit crap crappy " +
    "ass arse asshole arsehole asshat asswipe jackass dumbass badass smartass fatass hardass kickass butthole " +
    "bastard bitch bitchy bitchin bugger bollock bellend wank wanker tosser twat cunt prick dick dickhead dickwad " +
    "cock cocksucker douche douchebag turd slut slutty whore skank skanky hooker " +
    "=tit titty tittie boob boobie pussy penis vagina anus scrotum testicle clit clitoris dildo boner cum jizz spunk semen " +
    "orgasm horny porn porno smut smutty blowjob handjob rimjob fellatio cunnilingus masturbate masturbation jerkoff shag " +
    "rape rapist molest incest pedo pedophile orgy schlong nutsack ballsack queef minge cooch coochie " +
    "beaner bulldyke carpetmuncher chink coolie =coon dago darkie darky dyke fag faggot faggy fagot fudgepacker golliwog gook " +
    "gyp halfbreed hebe heeb homo honkey honky =jap jigaboo jiggaboo jiggerboo kike kyke lesbo lezzie midget =mong mongoloid " +
    "negro nigga nigger paki pickaninny pikey poof poofter raghead redskin =retard retarded sambo shemale slanteye spastic spaz " +
    "=spic spick squaw tard towelhead tranny wetback wog wop zipperhead yid injun kraut polack kaffir"
  ).split(" ");

  const VOWELS = "aeiou";
  const hidden = new Set();
  for (const raw of BASES) {
    const narrow = raw[0] === "=";
    const b = narrow ? raw.slice(1) : raw;
    const last = b[b.length - 1], prev = b[b.length - 2] || "";
    hidden.add(b).add(b + "s").add(b + "es");
    if (narrow) continue;
    const stems = [b];
    if (last === "e") stems.push(b.slice(0, -1));                                      // rape -> raping
    else if (!VOWELS.includes(last) && VOWELS.includes(prev)) stems.push(b + last);    // shag -> shagged
    for (const s of stems) for (const end of ["ed", "ing", "ings", "er", "ers"]) hidden.add(s + end);
    if (last === "e") hidden.add(b + "d").add(b + "r").add(b + "rs");
    if (last === "y") for (const end of ["ies", "ied", "ier", "iest"]) hidden.add(b.slice(0, -1) + end);
  }

  window.Hidewords = {
    count: BASES.length,
    // true when the game must not show this word by itself
    has(word) { return hidden.has(String(word).toLowerCase()); },
    // the words the game may show, in the same order
    clean(words) { return words.filter((w) => !hidden.has(w)); },
  };
})();

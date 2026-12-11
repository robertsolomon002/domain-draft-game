# Domain Draft

A Jujutsu Kaisen draft party game. Each round draws a random sorcerer or curse;
lock them into one of six slots (Mind, Body, Cursed Energy, Cursed Technique,
Domain, Speed) while Kogane, the Culling Game announcer, hypes or roasts every pick.
Solo scores you out of 100%. 1v1 is pass-the-phone, with Same characters or Random
characters, a category-by-category showdown and a Domain Clash at the Domain reveal.
Any placement has a 5% chance to Black Flash for +2 bonus aura (counts in 1v1 only).

Sister game: [Aura Farming Tournament](https://robertsolomon002.github.io/aura-farm-game/).

## Play it

- **Online:** https://robertsolomon002.github.io/domain-draft-game/
- **On iPhone:** open that link in Safari, Share > Add to Home Screen. Works offline after one visit.
- **On a computer:** double-click `index.html`.

## Edit the game

Everything lives in `data.js`: tiers per category, overall tier (draw rarity),
draw odds, points, Black Flash odds, verdicts and every Kogane line. Edit, save, refresh.
Tier `"0"` = zero points (only Toji and Maki in Cursed Energy). Lines must be 150
characters or less.

## Pictures

Drop `images/<id>.jpg` (or .png / .webp), where `<id>` is the character's id in
`data.js` (e.g. `images/sukuna.jpg`). No picture = a name badge, never an error.

## Kogane voice (optional, dev mode)

Voice clips are OFF in normal games. Dev mode: tap the "Domain Draft" title 5 times
(or add `#dev` to the address). It lists every line with its clip file name, shows
which clips exist, plays one on tap, and has the "Play voice clips in normal games"
and "Force Black Flash" switches.

Clips go in `audio/` named as in dev mode or `lines.csv`. `voice-order.json` is the
recording order. `python3 import_clips.py <folder>` renames a folder of downloaded
clips (sorted by time, in recording order) to the right file names.

## Updating

Bump `CACHE` in `sw.js` on every update, or installed phones keep the old version.
All storage keys and caches use the `dd-` prefix so this game never touches the
aura game's data (both live on robertsolomon002.github.io).

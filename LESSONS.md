# Astral project: lessons (why the root rules exist)

## One thing, one name (2026-12-25)
TKB had "Subjects" (flashcard sets) and "Courses" (school classes) side by side, and Trey could not tell which held what:
"there shouldnt be two things named basically the same." Planning the #4 refactor, he made it general: anything
"confusing like that or bad naming needs updated to something else." The same survey found folders that disagreed with
their pages (`lang/` was Vocab Vault, `pythonGame/` was Code Trials, `pogoaccs/` was a raid counter called "POGO Accs").
All were renamed in one pass. Storage keys were left alone on purpose: renaming a localStorage key or a Firestore path
loses everyone's saved data, and nobody sees the key.

## 24px gutter, not 5–10px (2026-12-27)
The old webdesign.md rule capped a tool page's side padding at 5–10px to stop centred, max-width columns. It worked
against that, but pages came out with text pressed to the window edge and no breathing room. Trey, on /EFTsh/sell: "why
would anything be designed with so much dead space on the right side? but then i say that and then the agents never add
any padding for aesthetics." He asked for design cards first, then picked "#2" (Clean dark): full width, a 24px gutter,
24px gaps, 16px rounded cards, a side rail so a wide screen holds more instead of empty space.

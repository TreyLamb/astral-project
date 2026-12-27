# Astral project: lessons (why the root rules exist)

## One thing, one name (2026-12-25)
TKB had "Subjects" (flashcard sets) and "Courses" (school classes) side by side, and Trey could not tell which held what:
"there shouldnt be two things named basically the same." Planning the #4 refactor, he made it general: anything
"confusing like that or bad naming needs updated to something else." The same survey found folders that disagreed with
their pages (`lang/` was Vocab Vault, `pythonGame/` was Code Trials, `pogoaccs/` was a raid counter called "POGO Accs").
All were renamed in one pass. Storage keys were left alone on purpose: renaming a localStorage key or a Firestore path
loses everyone's saved data, and nobody sees the key.

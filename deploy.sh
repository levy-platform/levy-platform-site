#!/bin/bash
# ===================================================================
#  פריסת האתר levy-platform.com — לחיצה אחת
#  שימוש:   ./deploy.sh "תיאור השינוי"
#  או פשוט: ./deploy.sh        (יכניס תיאור אוטומטי עם תאריך)
#  דגל:     ./deploy.sh --force ["תיאור"]  — מפרסם גם אם יש קבצים לא-מוכרים או קבצים שנמחקו
# ===================================================================
cd "$(dirname "$0")" || exit 1

here() { echo "   (בחלון טרמינל חדש מתחילים עם: cd \"$PWD\")"; }
fail() { echo ""; echo "❌ לא פורסם. $1"; here; exit 1; }
list() { echo "$1" | sed 's/^/   • /'; }

FORCE=0
MSG=""
for arg in "$@"; do
  case "$arg" in
    --force) FORCE=1 ;;
    *) MSG="${MSG:+$MSG }$arg" ;;
  esac
done
MSG="${MSG:-עדכון אתר $(date '+%Y-%m-%d %H:%M')}"

echo "📦 בודק שינויים..."
[ -d "$(git rev-parse --git-path rebase-merge)" ] && fail "git באמצע איחוד שלא הסתיים. לביטול שלו: git rebase --abort, ואז מריצים שוב."
[ "$(git branch --show-current)" = "main" ] || fail "אתם לא על הענף main, והאתר החי עולה ממנו. עברו אליו עם: git switch main"

# איחוד גרסאות שלא הסתיים: הסימונים <<<<<<< היו נכנסים לעמודים.
MARKED="$(git -c core.quotePath=false grep -lE '^(<<<<<<<|>>>>>>>) |^=======$' -- ':!amirnet')"
if [ -n "$MARKED" ]; then
  list "$MARKED"
  fail "בקבצים האלה נשארו סימונים של איחוד גרסאות. בוחרים מה נשאר, מוחקים את השורות <<<<<<< ו-======= ו->>>>>>>, ומריצים שוב."
fi

# קבצים לא-מוכרים (untracked) יעלו לאתר החי עם git add -A — עוצרים כאן.
UNTRACKED="$(git -c core.quotePath=false ls-files --others --exclude-standard)"
GONE="$(git -c core.quotePath=false ls-files --deleted)"
if [ -n "$UNTRACKED" ] && [ "$FORCE" -ne 1 ]; then
  echo "❌ לא פורסם. נמצאו קבצים שגיט עוד לא מכיר (untracked), והם היו עולים לאתר החי:"
  list "$UNTRACKED"
  [ -n "$GONE" ] && { echo "   ואלה נמחקו מהמחשב, ועם --force יירדו גם מהאתר:"; list "$GONE"; }
  echo ""
  echo "   קובץ שצריך לעלות: git add \"שם הקובץ\", ואז מריצים שוב."
  echo "   קובץ פרטי: הוסיפו אותו ל-.gitignore."
  echo "   (--force מפרסם את כולם, גם קבצים פרטיים. השתמשו בו רק אם עברתם על הרשימה.)"
  here
  exit 1
fi

# קבצים שנמחקו מהמחשב (למשל CNAME) היו יורדים גם מהאתר החי.
if [ -n "$GONE" ] && [ "$FORCE" -ne 1 ]; then
  list "$GONE"
  fail "הקבצים האלה נמחקו מהמחשב, והיו יורדים גם מהאתר. להחזיר קובץ: git restore \"שם הקובץ\". אם מחקתם בכוונה: ./deploy.sh --force"
fi

git add -A || fail "השמירה ב-git נכשלה."
# איחוד שהסתיים צריך להישמר גם כשנשארה בו הגרסה שלכם ואין מה לשנות (MERGE_HEAD).
if ! git diff --cached --quiet || [ -f "$(git rev-parse --git-path MERGE_HEAD)" ]; then
  git commit -q -m "$MSG" -m "Co-Authored-By: Claude <noreply@anthropic.com>" || fail "השמירה ב-git נכשלה."
fi

# האתר החי יכול להתקדם בלי המחשב הזה (מיזוג ב-GitHub, עדכון של אמירנט), ואז push נדחה.
# לכן קודם מאחדים עם מה שיש שם.
git fetch -q origin main || fail "אין חיבור ל-GitHub. השינוי שמור במחשב, הריצו שוב כשיש רשת."
if ! OUT="$(git merge -q --no-edit origin/main 2>&1)"; then
  BOTH="$(git -c core.quotePath=false diff --name-only --diff-filter=U)"
  git merge --abort 2>/dev/null
  [ -n "$BOTH" ] || fail "האיחוד עם מה שיש באתר החי נכשל. השינוי שמור במחשב. מה ש-git אמר: $OUT"
  list "$BOTH"
  fail "אותו מקום השתנה גם באתר החי. השינוי שמור במחשב. לאיחוד: git merge origin/main, בוחרים מה נשאר במקומות שמסומנים ב-<<<<<<<, ומריצים שוב."
fi

# אותה בדיקה למחיקה שכבר נשמרה ב-git, למשל מתוך VS Code. את amirnet מעדכן סקריפט אחר, והוא מחליף שם קבצים כל הזמן.
LOST="$(git -c core.quotePath=false diff --name-only --diff-filter=D origin/main HEAD -- ':!amirnet')"
if [ -n "$LOST" ] && [ "$FORCE" -ne 1 ]; then
  list "$LOST"
  fail "הקבצים האלה נמצאים באתר החי ונמחקו כאן, והיו יורדים ממנו. להחזיר קובץ: git checkout origin/main -- \"שם הקובץ\". אם מחקתם בכוונה: ./deploy.sh --force"
fi

# מספר גרסה בקישורים ל-CSS ול-JS. דפדפנים שומרים קבצים 10 דקות, ובלי המספר
# מבקר חוזר יכול לקבל עמוד חדש עם עיצוב ישן. המספר משתנה רק כשהקבצים עצמם משתנים.
V="$(cat css/styles.css js/*.js | git hash-object --stdin | cut -c1-7)"
git ls-files -z '*.html' ':!amirnet' | xargs -0 perl -pi -e "s{((?:css|js)/[\\w.-]+\\.(?:css|js))\\?v=\\w+}{\$1?v=$V}g"
STAMP="מספר גרסה לקובצי העיצוב"
git add -u -- '*.html' ':!amirnet' || fail "השמירה ב-git נכשלה." # רק העמודים. קובץ שהגיע לתיקייה בינתיים לא עולה בלי הבדיקות שלמעלה
git diff --cached --quiet || git commit -q -m "$STAMP" || fail "השמירה ב-git נכשלה."

if [ -z "$(git log origin/main..HEAD --oneline)" ]; then
  echo "ℹ️  אין שינויים לפרסם. (ערוך את index.html קודם)"
  exit 0
fi

echo "🚀 מעלה ל-GitHub..."
if ! git push -q origin main; then
  # המספר יחושב מחדש בפרסום הבא. אם הוא נשאר, הוא מתנגש עם המספר שיעלה בינתיים מ-GitHub.
  [ "$(git log -1 --format=%s)" = "$STAMP" ] && git reset -q --keep HEAD~1
  fail "ההעלאה ל-GitHub נכשלה. השינוי שמור במחשב, הריצו שוב."
fi

echo ""
echo "✅ פורסם! האתר יתעדכן תוך כ-1 דקה בכתובת:"
echo "   🌐 https://levy-platform.com"

set -eu
cd Films/review
if [ "$#" -eq 0 ]; then set -- ai investments industries cities poland; fi
for n in "$@"; do
if ! ls "$n"-*.jpg >/dev/null 2>&1; then continue; fi
tile=2x4
if [ "$n" = ai ]; then tile=3x9; fi
ls "$n"-*.jpg|sort -t- -k2n|awk '{print "file " $0}' >"$n.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$n.txt" -vf "scale=560:315,tile=$tile" -frames:v 1 -q:v 2 "sheet-$n.jpg"
done

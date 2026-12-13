#!/bin/sh
set -eu
mkdir -p Films/review
if [ "$#" -eq 0 ]; then set -- 00 01 02 03 04; fi
for n in "$@"; do
  tile=3x2
  if [ "$n" = 00 ]; then tile=4x9; fi
  for f in Films/"$n"*.mp4; do
    case "$f" in *.part.mp4) exit 1 ;; esac
    ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,r_frame_rate,sample_rate,channels -of csv=p=0 "$f" >"Films/review/$n-streams.txt"
    cat "Films/review/$n-streams.txt"
    ffmpeg -hide_banner -nostats -xerror -i "$f" -vf "blackdetect=d=0.25:pix_th=0.014:pic_th=0.99,freezedetect=n=-58dB:d=1.5,scale=400:226,fps=1/4:start_time=0,tile=$tile" -map 0:v -c:v mjpeg -q:v 2 -y "Films/review/encoded-$n-%d.jpg" -map 0:a -af "ebur128=peak=true:framelog=verbose"  -f null - 2>"Films/review/$n-decode.log"
    grep -E 'I:|Peak:|black_start|freeze_start' "Films/review/$n-decode.log" |tail -10
  done
done

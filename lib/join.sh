#!/bin/bash
# lib/join.sh ep out.mp4 [video kbps]  : joins ep/sc/*.mp4 with ep/mix.wav, loudness -14 LUFS
set -e; E=$1; O=$2; K=$3; (for f in $E/sc/[0-9][0-9].mp4; do echo "file '$(basename $f)'"; done) > $E/sc/list.txt
M=$(ffmpeg -nostats -i $E/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$M"|grep "\"$1\""|cut -d'"' -f4; }
V="-c:v copy"; [ -n "$K" ] && V="-c:v libx264 -preset medium -b:v ${K}k -maxrate $((K*2))k -bufsize $((K*4))k -pix_fmt yuv420p"
ffmpeg -v error -y -f concat -i $E/sc/list.txt -i $E/mix.wav -map 0:v -map 1:a -af "loudnorm=I=-14:TP=-1.2:LRA=11:linear=true:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset)" -ar 48000 $V -c:a aac -b:a 224k -shortest -movflags +faststart "$O"
ffmpeg -v error -i "$O" -f null -; ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of csv "$O"; ls -l "$O"
ffmpeg -nostats -i "$O" -vf blackdetect=d=.1 -af ebur128 -f null - 2>&1 | grep -E "black_start" || echo "no black gaps"; ffmpeg -nostats -i "$O" -af ebur128 -f null - 2>&1 | tail -9 | grep "I:"

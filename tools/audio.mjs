// Brings the Cthulhu Wars recordings in as placeholders: node tools/audio.mjs <path to cthulhu-wars>
// They are licensed, so assets/audio stays out of this public repository. To replace one, drop an mp3 with the same name in its place.
import { cpSync, mkdirSync, copyFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const from = `${process.argv[2] ?? '../cthulhu-wars'}/client/public`, to = new URL('../assets/audio/', import.meta.url).pathname;
mkdirSync(`${to}music`, { recursive: true }); cpSync(`${from}/sfx`, `${to}sfx`, { recursive: true }); for (const f of ['menu', 'battle']) copyFileSync(`${from}/music/${f}.mp3`, `${to}music/${f}.mp3`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', '1140', '-i', `${from}/music/table.ogg`, '-b:a', '128k', '-map_metadata', '-1', '-vn', '-af', 'afade=t=in:d=2,afade=t=out:st=1134:d=6', `${to}music/table.mp3`]); console.log('audio is in place');

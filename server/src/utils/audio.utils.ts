import fs from 'fs';
import ffmpeg from 'fluent-ffmpeg';
import { env } from '../config/env.js';

// Set FFmpeg path from environment
ffmpeg.setFfmpegPath(env.FFMPEG_PATH);

// ─── FFmpeg Audio Helpers ─────────────────────────────────────────────────────

export function getAudioDuration(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, meta) => {
      if (err) return reject(err);
      resolve(meta.format.duration ?? 0);
    });
  });
}

/**
 * Fit a raw TTS audio clip to its target duration.
 *
 * Strategy:
 *  - audio < target        : pad silence to fill → returns targetSecs
 *  - ratio 1.00–1.10       : gentle atempo (≤10% speedup, barely perceptible) → returns targetSecs
 *  - ratio > 1.10          : keep natural speech, DO NOT speed up → returns actual audioDuration
 *
 * Returns the actual duration of the output file.
 */
export async function fitAudio(
  input: string,
  output: string,
  targetSecs: number,
): Promise<number> {
  const actualSecs = await getAudioDuration(input).catch(() => 0);

  if (actualSecs <= 0) {
    fs.copyFileSync(input, output);
    return targetSecs;
  }

  if (actualSecs <= targetSecs) {
    // Audio fits or is shorter — pad silence at the end
    if (Math.abs(actualSecs - targetSecs) < 0.05) {
      // Close enough — just copy
      fs.copyFileSync(input, output);
    } else {
      await new Promise<void>((resolve, reject) => {
        ffmpeg(input)
          .audioFilters(`apad=pad_dur=${(targetSecs - actualSecs).toFixed(3)}`)
          .duration(targetSecs)
          .output(output)
          .on('end', () => resolve())
          .on('error', (err: Error) => reject(new Error(`fitAudio pad error: ${err.message}`)))
          .run();
      });
    }
    return targetSecs;
  }

  // Never speed up speech — always keep natural pace for best clarity.
  fs.copyFileSync(input, output);
  return actualSecs;
}

export function concatAudioFiles(inputs: string[], output: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (inputs.length === 1) {
      fs.copyFileSync(inputs[0], output);
      return resolve();
    }

    const cmd = ffmpeg();
    inputs.forEach(f => cmd.input(f));

    const inputLabels = inputs.map((_, i) => `[${i}:a]`).join('');
    cmd
      .complexFilter([`${inputLabels}concat=n=${inputs.length}:v=0:a=1[aout]`])
      .outputOptions(['-map [aout]'])
      .output(output)
      .on('end', () => resolve())
      .on('error', (err: Error) => reject(new Error(`concatAudio error: ${err.message}`)))
      .run();
  });
}

// ─── PCM → WAV ────────────────────────────────────────────────────────────────

export function pcmToWav(pcmBase64: string, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const pcm = Buffer.from(pcmBase64, 'base64');
  const dataSize = pcm.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * channels * bitsPerSample / 8, 28);
  header.writeUInt16LE(channels * bitsPerSample / 8, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcm]);
}

export function decodeTtsAudioToWavBuffer(audioBase64: string, mimeType: string): Buffer {
  const normalizedMime = mimeType.toLowerCase();

  // Gemini TTS may return MP3, WAV, or raw PCM depending on model/version.
  if (normalizedMime.includes('mp3') || normalizedMime.includes('mpeg')) {
    return Buffer.from(audioBase64, 'base64');
  }
  if (normalizedMime.includes('wav') || normalizedMime.includes('wave')) {
    return Buffer.from(audioBase64, 'base64');
  }
  // Fallback: treat as PCM and wrap in WAV header.
  return pcmToWav(audioBase64);
}

export function toVerificationAudio(audioBase64: string, mimeType: string): { mimeType: string; data: string } {
  const normalizedMime = mimeType.toLowerCase();
  if (normalizedMime.includes('mp3') || normalizedMime.includes('mpeg')) {
    return { mimeType: 'audio/mp3', data: audioBase64 };
  }
  if (normalizedMime.includes('wav') || normalizedMime.includes('wave')) {
    return { mimeType: 'audio/wav', data: audioBase64 };
  }
  return { mimeType: 'audio/wav', data: pcmToWav(audioBase64).toString('base64') };
}

// ─── WAV → MP3 Conversion ─────────────────────────────────────────────────────

/**
 * Convert WAV file to MP3 format
 * @param inputPath - Path to input WAV file
 * @param outputPath - Path to output MP3 file (optional, will generate from inputPath if not provided)
 * @param bitrate - MP3 bitrate (default: 192k)
 * @returns Promise<string> - Path to the converted MP3 file
 */
export function convertWavToMp3(
  inputPath: string,
  outputPath?: string,
  bitrate: string = '192k'
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Generate output path if not provided
    const mp3Path = outputPath || inputPath.replace(/\.wav$/i, '.mp3');

    ffmpeg(inputPath)
      .audioBitrate(bitrate)
      .audioCodec('libmp3lame')
      .toFormat('mp3')
      .output(mp3Path)
      .on('end', () => resolve(mp3Path))
      .on('error', (err: Error) => reject(new Error(`WAV to MP3 conversion error: ${err.message}`)))
      .run();
  });
}


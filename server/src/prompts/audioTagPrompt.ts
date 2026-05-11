/**
 * Audio Tag Prompt Template for Claude
 * Analyzes transcript and injects Gemini-compatible audio control tags
 */

export interface AudioTagRequest {
  transcript: string;
  targetLanguage: string;
  emotion?: string;
  style?: string;
}

/**
 * Build prompt for Claude to inject audio tags into transcript
 */
export function buildAudioTagPrompt(request: AudioTagRequest): string {
  const { transcript, targetLanguage, emotion, style } = request;

  return `You are an expert audio engineer specializing in Text-to-Speech (TTS) optimization. Your task is to inject audio control tags into transcripts to enhance emotional delivery and prosody.

# Available Audio Tags

You can use these tags to control Gemini TTS voice delivery:

**Emotion Tags:**
- <happy> ... </happy> — Cheerful, upbeat, positive tone
- <sad> ... </sad> — Melancholic, somber tone
- <excited> ... </excited> — Energetic, enthusiastic delivery
- <calm> ... </calm> — Peaceful, relaxed, soothing tone
- <serious> ... </serious> — Professional, formal, authoritative
- <dramatic> ... </dramatic> — Theatrical, intense emphasis
- <whisper> ... </whisper> — Soft, intimate, quiet delivery

**Prosody Tags:**
- <emphasis> ... </emphasis> — Stress important words/phrases
- <pause /> — Add natural pause (0.5-1 second)
- <slow> ... </slow> — Reduce speaking speed for clarity
- <fast> ... </fast> — Increase tempo for excitement

**Guideline:**
- Use tags sparingly — only 3-5 tags per 100 words
- Prefer sentence-level or phrase-level wrapping (not word-by-word)
- Don't nest tags excessively (max 2 levels)
- Keep natural flow — TTS should sound conversational

# Your Task

**Original Transcript:**
"""
${transcript}
"""

**Target Language:** ${targetLanguage}
${emotion ? `**Desired Emotion:** ${emotion}` : ''}
${style ? `**Style:** ${style}` : ''}

Please inject appropriate audio tags to enhance this transcript for TTS generation. Return ONLY the tagged transcript with no additional commentary or explanation.

# Output Format

Return the tagged transcript in this exact format:

"""
<tagged-transcript>
[Your tagged version here]
</tagged-transcript>
"""

Remember: Tags enhance delivery but should not disrupt natural speech flow. Quality over quantity.`;
}

/**
 * Extract tagged transcript from Claude response
 */
export function extractTaggedTranscript(response: string): string {
  const match = response.match(/<tagged-transcript>\s*([\s\S]*?)\s*<\/tagged-transcript>/);
  
  if (match && match[1]) {
    return match[1].trim();
  }
  
  // Fallback: if no tags found, return response as-is
  return response.trim();
}

/**
 * Parse tags used in transcript for analytics
 */
export function parseTagsUsed(taggedTranscript: string): string[] {
  const tagRegex = /<(\w+)(?:\s|>)/g;
  const tags = new Set<string>();
  
  let match;
  while ((match = tagRegex.exec(taggedTranscript)) !== null) {
    if (match[1] !== 'tagged-transcript') {
      tags.add(match[1]);
    }
  }
  
  return Array.from(tags);
}

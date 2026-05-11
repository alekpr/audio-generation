/**
 * Transcript Generation Prompt Template for Claude
 * Generates polished transcripts from user intent descriptions
 */

export interface TranscriptRequest {
  originalIntent: string;
  inputLanguage: string;
  targetLanguage: string;
  style?: string;
  duration?: number; // Target duration in seconds
  additionalContext?: string;
}

/**
 * Build prompt for Claude to generate transcript from intent
 */
export function buildTranscriptPrompt(request: TranscriptRequest): string {
  const {
    originalIntent,
    inputLanguage,
    targetLanguage,
    style,
    duration,
    additionalContext,
  } = request;

  const targetDurationText = duration
    ? `The transcript should be approximately **${duration} seconds** when spoken naturally (roughly ${Math.floor(duration / 2)} words).`
    : 'The transcript should be concise and impactful (30-90 seconds when spoken).';

  const styleGuidance = getStyleGuidance(style);

  return `You are an expert scriptwriter and content creator specializing in creating engaging spoken-word scripts for Text-to-Speech (TTS) applications.

# Your Task

A user wants to create audio content but isn't sure how to phrase it perfectly. They've provided their intent/idea in **${inputLanguage}**, and you need to generate a polished, natural-sounding transcript in **${targetLanguage}**.

# User's Intent

"""
${originalIntent}
"""

${additionalContext ? `\n# Additional Context\n\n${additionalContext}\n` : ''}

# Requirements

1. **Language**: Write the entire transcript in **${targetLanguage}**
2. **Style**: ${styleGuidance}
3. **Length**: ${targetDurationText}
4. **Natural Speech**: Write how people actually speak, not formal writing
5. **TTS-Friendly**: 
   - Use short, clear sentences
   - Avoid complex punctuation that confuses TTS
   - Write numbers as words (e.g., "twenty-five" not "25")
   - Spell out acronyms if needed (e.g., "A I" not "AI")

# Output Format

Return ONLY the transcript text with no additional commentary, explanations, or metadata. Do not include quotes around the output.

Example output format:
"""
<transcript>
[Your generated transcript here in ${targetLanguage}]
</transcript>
"""

Make it engaging, natural, and ready to be spoken aloud!`;
}

/**
 * Get style-specific guidance
 */
function getStyleGuidance(style?: string): string {
  switch (style) {
    case 'conversational':
      return 'Casual and friendly, like talking to a friend. Use contractions, simple language, and a warm tone.';
    case 'formal':
      return 'Professional and authoritative. Use proper grammar, avoid slang, maintain respectful distance.';
    case 'storytelling':
      return 'Narrative and immersive. Build scenes, use descriptive language, create emotional connection.';
    case 'podcast':
      return 'Engaging and informative. Mix personal anecdotes with facts, use rhetorical questions, keep energy up.';
    case 'educational':
      return 'Clear and instructive. Break down concepts, use examples, ensure understanding without talking down.';
    case 'advertisement':
      return 'Persuasive and energetic. Highlight benefits, create urgency, end with clear call-to-action.';
    default:
      return 'Natural and engaging, appropriate for the context.';
  }
}

/**
 * Extract transcript from Claude response
 */
export function extractTranscript(response: string): string {
  const match = response.match(/<transcript>\s*([\s\S]*?)\s*<\/transcript>/);
  
  if (match && match[1]) {
    return match[1].trim();
  }
  
  // Fallback: return response as-is if no tags found
  return response.trim();
}

/**
 * Estimate word count for target duration
 * Average speaking rate: ~120-150 words per minute (2-2.5 words per second)
 */
export function estimateWordCount(durationSeconds: number): number {
  const wordsPerSecond = 2.2; // Middle ground
  return Math.floor(durationSeconds * wordsPerSecond);
}

/**
 * Estimate duration from word count
 */
export function estimateDuration(wordCount: number): number {
  const wordsPerSecond = 2.2;
  return Math.ceil(wordCount / wordsPerSecond);
}

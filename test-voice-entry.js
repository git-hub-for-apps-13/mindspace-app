// Test script to simulate voice-to-text journal entry creation
const testVoiceEntry = {
  content: "I had a really energetic day today. Woke up early feeling motivated and excited about my art project. My thoughts are racing with creative ideas but I'm trying to stay organized. I noticed I was talking faster than usual during my meeting. Haven't taken my evening medication yet because I got distracted by painting. Sleep has been inconsistent lately, maybe 4 hours last night.",
  inputMethod: "voice",
  transcriptionConfidence: 87
};

console.log('Testing voice-to-text journal entry:');
console.log('Content length:', testVoiceEntry.content.length, 'characters');
console.log('Input method:', testVoiceEntry.inputMethod);
console.log('Transcription confidence:', testVoiceEntry.transcriptionConfidence + '%');
console.log('\nThis entry would be analyzed for:');
console.log('- Sleep patterns (mentioned 4 hours sleep)');
console.log('- Energy levels (energetic, motivated)');
console.log('- Thought patterns (racing thoughts, talking fast)');
console.log('- Medication adherence (forgot evening medication)');
console.log('- Behavioral changes (creative focus, organization attempts)');
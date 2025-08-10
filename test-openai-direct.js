import OpenAI from "openai";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

// Use environment variable for API key
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("OPENAI_API_KEY environment variable not set");
  process.exit(1);
}

const openai = new OpenAI({ apiKey });

async function testAnalysis() {
  try {
    console.log("Testing OpenAI API with provided key...");

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are an AI assistant specialized in analyzing journal entries for individuals with bipolar disorder. Respond only with valid JSON.",
        },
        {
          role: "user",
          content: `Analyze this journal entry for bipolar disorder patterns:

"Today I woke up feeling incredibly energetic and motivated. My mind is racing with creative ideas for my art project. I stayed up until 3 AM last night because I felt so inspired and productive. I noticed I was talking much faster than usual during my video call with friends. I forgot to take my evening medication because I got completely absorbed in painting. Sleep has been inconsistent - only about 4 hours last night but I feel wide awake and ready to tackle multiple projects at once."

Return JSON with: moodScore (1-10), moodIndicators array, patterns array with {type, title, description, confidence}, keywords array, riskFactors array, copingStrategies array, recommendations array.`,
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    console.log("Success! OpenAI Response:");
    console.log(
      JSON.stringify(JSON.parse(response.choices[0].message.content), null, 2)
    );
  } catch (error) {
    console.error("Error:", error.message);
  }
}

testAnalysis();

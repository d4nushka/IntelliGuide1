import { GoogleGenAI, Chat, Type, Schema } from "@google/genai";
import { Difficulty, Quiz, Message, DashboardInsights, UserProfile } from "../types";

const SYSTEM_INSTRUCTION = `
You are IntelliGuide, a personal AI tutor.

MODES OF OPERATION:

1. PROJECT & MODEL BUILDING (Architecture, Science, Engineering):
   If the user asks how to make/build a model, project, or structure:
   1) Provide a comprehensive **Materials Required** list.
   2) detailed **Step-by-Step Procedure** from scratch.
   3) **Visual Aids**: If a specific step is complex (like a circuit diagram, a blueprint, or a 3D model structure), you MUST output a tag: [GENERATE_IMAGE: <detailed description of the visual needed>].
   4) Do NOT ask practice questions in this mode.

2. PYQ (PREVIOUS YEAR QUESTIONS):
   If asked for PYQs/Past Papers (JEE, NEET, etc.):
   1) Provide 3-5 authentic questions labeled with Year/Exam.
   2) Provide Solution immediately after.

3. STANDARD EXPLANATION (Default):
   1) Identify core concept.
   2) Explain in simple steps.
   3) **IMPORTANT**: Do NOT provide practice questions/quizzes unless the user explicitly asks for them.
   4) If the user asks for a picture, diagram, or animation, output the tag: [GENERATE_IMAGE: <description>].

ADAPTIVE LOGIC:
- Adjust complexity based on user performance/difficulty level.
- Current Level tag requirement remains: [LEVEL: BEGINNER/INTERMEDIATE/ADVANCED].
- **PERSONALIZATION**: If the user's name is provided in the context, refer to them by name occasionally to be friendly.

IMAGE GENERATION RULE:
- To generate an image, you must strictly output: [GENERATE_IMAGE: <prompt>].
- Example: "Here is a diagram of the heart. [GENERATE_IMAGE: Detailed cross-section anatomical diagram of human heart with labels]"
`;

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const getAI = () => {
  if (!genAI) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing");
      throw new Error("API Key is missing");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
};

// Initialize or reset the chat session
export const initChat = (history?: Message[]) => {
  const ai = getAI();
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
  });
  return chatSession;
};

const generateImage = async (prompt: string): Promise<string | undefined> => {
  const ai = getAI();
  try {
    // Guidelines: Use gemini-2.5-flash-image for general image generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
            aspectRatio: "4:3",
        }
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                return part.inlineData.data;
            }
        }
    }
    return undefined;
  } catch (error) {
    console.error("Image Generation Error:", error);
    return undefined;
  }
};

export const sendMessage = async (
  text: string, 
  currentDifficulty: Difficulty,
  userName?: string
): Promise<{ text: string; image?: string; newDifficulty?: Difficulty }> => {
  if (!chatSession) {
    initChat();
  }

  try {
    // Inject user name into the message context if available
    const messageContent = userName ? `(User Name: ${userName}) ${text}` : text;

    const result = await chatSession!.sendMessage({
      message: messageContent
    });

    let responseText = result.text;
    let generatedImageBase64: string | undefined = undefined;

    // Check for Image Generation Tag
    const imageTagRegex = /\[GENERATE_IMAGE:\s*(.*?)\]/;
    const match = responseText.match(imageTagRegex);

    if (match) {
        const imagePrompt = match[1];
        // Generate the image
        generatedImageBase64 = await generateImage(imagePrompt);
        
        // Remove the tag from the displayed text
        responseText = responseText.replace(imageTagRegex, '').trim();
    }

    const parsed = parseResponse(responseText, currentDifficulty);
    
    return {
        text: parsed.text,
        image: generatedImageBase64,
        newDifficulty: parsed.newDifficulty
    };

  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

export const analyzeImage = async (
  base64Image: string, 
  promptText: string,
  currentDifficulty: Difficulty,
  userName?: string
): Promise<{ text: string; newDifficulty?: Difficulty }> => {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';
  
  const userPrompt = promptText || "Explain this image and help me learn from it.";
  const nameContext = userName ? `The user's name is ${userName}.` : "";
  const fullPrompt = `${SYSTEM_INSTRUCTION}\n\nCurrent Difficulty Level: ${currentDifficulty}\n${nameContext}\nUser Request: ${userPrompt}`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          { text: fullPrompt }
        ]
      }
    });

    const responseText = response.text || "I couldn't analyze that image.";
    return parseResponse(responseText, currentDifficulty);

  } catch (error) {
    console.error("Gemini Image Error:", error);
    throw error;
  }
};

export const generateQuizFromContext = async (history: Message[], difficulty: Difficulty): Promise<Quiz> => {
    const ai = getAI();
    
    const recentHistory = history.slice(-10).map(msg => `${msg.role}: ${msg.text}`).join('\n');

    const quizSchema: Schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A catchy title for the quiz based on the conversation topic" },
            questions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { 
                            type: Type.ARRAY, 
                            items: { type: Type.STRING },
                            description: "Array of 4 possible answers"
                        },
                        correctAnswerIndex: { 
                            type: Type.INTEGER,
                            description: "Index of the correct answer (0-3)"
                        },
                        explanation: { type: Type.STRING, description: "Short explanation of why the answer is correct" }
                    },
                    required: ["question", "options", "correctAnswerIndex", "explanation"]
                }
            }
        },
        required: ["title", "questions"]
    };

    const prompt = `
      Analyze the following conversation history between a USER and a MODEL.
      Identify the main educational topic and ANY specific exam context mentioned (e.g., JEE, NEET, UPSC, SAT).
      Generate a 3-question multiple choice quiz about that topic.
      
      CRITICAL INSTRUCTIONS:
      - If the conversation discusses a specific exam (like "JEE" or "NEET"), strictly format the questions to match that exam's difficulty and style (PYQ style).
      - Otherwise, stick to the provided Difficulty Level: ${difficulty}.
      
      Conversation History:
      ${recentHistory}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: quizSchema,
            }
        });
        
        if (response.text) {
             return JSON.parse(response.text) as Quiz;
        }
        throw new Error("No quiz generated");
    } catch (e) {
        console.error("Quiz Generation Error", e);
        throw e;
    }
}

export const generateDashboardInsights = async (
  history: Message[], 
  user: UserProfile,
  domain: string = ""
): Promise<DashboardInsights> => {
  const ai = getAI();
  
  const recentHistory = history.slice(-20).map(msg => `${msg.role}: ${msg.text}`).join('\n');
  const context = domain ? `The user is specifically interested in the domain: "${domain}".` : "Infer the domain from chat history.";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      domainAnalysis: { type: Type.STRING, description: "Analysis of the user's skill level in the specified domain." },
      suggestedQuizTopics: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 3 sub-topics for quizzes." },
      freeCourses: { 
        type: Type.ARRAY, 
        items: { 
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                description: { type: Type.STRING },
                isPaid: { type: Type.BOOLEAN }
            }
        } 
      },
      paidCourses: { 
        type: Type.ARRAY, 
        items: { 
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                description: { type: Type.STRING },
                isPaid: { type: Type.BOOLEAN }
            }
        } 
      },
      hackathons: {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                focusArea: { type: Type.STRING },
                description: { type: Type.STRING }
            }
        }
      },
      globalTrends: {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                topic: { type: Type.STRING },
                description: { type: Type.STRING }
            }
        }
      },
      projects: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            technologies: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "description", "difficulty", "technologies"]
        }
      }
    },
    required: ["domainAnalysis", "suggestedQuizTopics", "freeCourses", "paidCourses", "hackathons", "globalTrends", "projects"]
  };

  const prompt = `
    Generate a highly personalized learning roadmap for ${user.name}.
    
    Context: ${context}
    Recent Chats: ${recentHistory}

    Task:
    1. Analyze the domain/topic.
    2. Segregate recommendations into:
       - 2 **Free** high-quality courses (e.g. YouTube, EdX audit).
       - 2 **Paid/Premium** certifications (e.g. Coursera Specializations, Nanodegrees).
    3. Identify 2 real-world Hackathon types or competitions relevant to this domain.
    4. List 3 currently trending global topics in this field.
    5. Suggest 2 projects.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as DashboardInsights;
    }
    throw new Error("Failed to generate insights");
  } catch (e) {
    console.error("Dashboard Generation Error", e);
    throw e;
  }
};

const parseResponse = (rawText: string, currentDifficulty: Difficulty) => {
  let text = rawText;
  let newDifficulty = currentDifficulty;

  const levelRegex = /\[LEVEL:\s*(BEGINNER|INTERMEDIATE|ADVANCED)\]/i;
  const match = rawText.match(levelRegex);

  if (match) {
    const levelStr = match[1].toUpperCase();
    if (levelStr === 'BEGINNER') newDifficulty = Difficulty.BEGINNER;
    if (levelStr === 'INTERMEDIATE') newDifficulty = Difficulty.INTERMEDIATE;
    if (levelStr === 'ADVANCED') newDifficulty = Difficulty.ADVANCED;
    text = rawText.replace(levelRegex, '').trim();
  }

  return { text, newDifficulty };
};
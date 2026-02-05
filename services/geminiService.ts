
import { GoogleGenAI, Type } from "@google/genai";
import { Professor, Room, Course, ScheduleResponse, GlobalConstraints } from "../types";

export const generateScheduleWithAI = async (
  professors: Professor[],
  rooms: Room[],
  courses: Course[],
  globals: GlobalConstraints
): Promise<ScheduleResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
    You are an expert academic registrar and scheduler. 
    Your task is to generate a weekly university schedule based on input data.
    
    HARD CONSTRAINTS (MANDATORY):
    1. CO-TAUGHT CLASSES: A class may have multiple professors. NO professor assigned to a class can be teaching another class at the same time.
    2. ROOMS: No room can host two classes at the same time.
    3. LOCKED/FROZEN: Respect isLocked=true exactly.
    4. EXPLICIT CONFLICTS: If a course has conflictingCourseIds, it MUST NOT overlap in time with any of those courses.
    5. GLOBAL TIME RULES: Use Minute Offset ${globals.minuteOffset} for non-locked classes. Range: ${globals.startHour} to ${globals.endHour}.
    6. DURATION:
       - '4 times/week for 50 mins': standard 4-day block.
       - '2 times/week for 1 hour 50 mins': standard 2-day block.
       - 'Other (specify duration)': interpret the customDuration field logic.
    
    SOFT CONSTRAINTS:
    - Honor professor narratives and room preferences.

    Provide valid JSON matching the schema. Use courseNumber in the response.
  `;

  const prompt = `
    INPUT DATA:
    Global Constraints: ${JSON.stringify(globals)}
    Professors: ${JSON.stringify(professors)}
    Rooms: ${JSON.stringify(rooms)}
    Courses: ${JSON.stringify(courses)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  courseId: { type: Type.STRING },
                  courseName: { type: Type.STRING },
                  courseNumber: { type: Type.STRING },
                  professorNames: { type: Type.ARRAY, items: { type: Type.STRING } },
                  roomName: { type: Type.STRING },
                  days: { type: Type.ARRAY, items: { type: Type.STRING } },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                  department: { type: Type.STRING }
                },
                required: ["courseId", "courseName", "courseNumber", "professorNames", "roomName", "days", "startTime", "endTime", "department"]
              }
            },
            generationSummary: { type: Type.STRING }
          },
          required: ["classes", "generationSummary"]
        }
      }
    });

    return JSON.parse(response.text) as ScheduleResponse;
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};

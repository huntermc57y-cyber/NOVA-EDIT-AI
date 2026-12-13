
/* =====================================
   NOVA EDIT AI - AI EDITOR
   File: ai-editor.js
===================================== */

(function () {
  "use strict";

  let currentPlan = null;

  function buildPrompt(userPrompt, videoInfo) {
    if (!userPrompt || !userPrompt.trim()) {
      throw new Error("Please describe the edit you want.");
    }

    const videoDetails = videoInfo
      ? window.NovaVideoAnalysis.getVideoSummary(videoInfo)
      : "No video metadata provided.";

    return `
You are the AI editing assistant for NOVA EDIT AI.

Create a practical video editing plan based on the user's request.

VIDEO INFORMATION:
${videoDetails}

USER EDITING REQUEST:
${userPrompt}

Return ONLY valid JSON in this format:

{
  "title": "Short edit title",
  "style": "Editing style",
  "description": "Short explanation",
  "steps": [
    {
      "action": "trim",
      "start": 0,
      "end": 10,
      "reason": "Remove unnecessary opening"
    },
    {
      "action": "effect",
      "name": "brightness",
      "value": 110,
      "reason": "Improve visibility"
    }
  ],
  "musicSuggestion": "Music style suggestion",
  "notes": ["Important editing note"]
}

Rules:
- Do not invent video content.
- Use only practical editing instructions.
- Keep all timestamps within the video duration when known.
- Do not claim an edit has already been applied.
- Return JSON only.
`;
  }

  function extractJSON(response) {
    const cleaned = response
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1 || end < start) {
      throw new Error("AI did not return valid JSON.");
    }

    return JSON.parse(cleaned.slice(start, end + 1));
  }

  async function createEditPlan(userPrompt, videoInfo = null) {
    if (!window.NovaGemini) {
      throw new Error("Gemini connector is not loaded.");
    }

    if (videoInfo && !window.NovaVideoAnalysis) {
      throw new Error("Video analysis module is not loaded.");
    }

    const prompt = buildPrompt(userPrompt, videoInfo);
    const response = await window.NovaGemini.generateText(prompt);

    const plan = extractJSON(response);

    if (!plan || !Array.isArray(plan.steps)) {
      throw new Error("AI returned an invalid editing plan.");
    }

    currentPlan = plan;

    return plan;
  }

  function getCurrentPlan() {
    return currentPlan
      ? JSON.parse(JSON.stringify(currentPlan))
      : null;
  }

  function clearPlan() {
    currentPlan = null;
  }

  window.NovaAIEditor = {
    createEditPlan,
    getCurrentPlan,
    clearPlan
  };

})();

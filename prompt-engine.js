/* =====================================
   NOVA EDIT AI - PROMPT ENGINE
   File: prompt-engine.js
===================================== */

(function () {
  "use strict";

  const editingStyles = {
    cinematic: {
      name: "Cinematic",
      instructions: "Use cinematic pacing, balanced contrast, subtle color grading and smooth transitions."
    },

    gaming: {
      name: "Gaming",
      instructions: "Use energetic cuts, highlight important moments, sync edits with action and use impactful effects."
    },

    vlog: {
      name: "Vlog",
      instructions: "Keep the story natural, remove unnecessary pauses and maintain a friendly visual flow."
    },

    reels: {
      name: "Short Reels",
      instructions: "Create a fast-paced vertical social video with an engaging opening and concise storytelling."
    },

    professional: {
      name: "Professional",
      instructions: "Use clean cuts, consistent colors, readable titles and balanced audio."
    },

    dramatic: {
      name: "Dramatic",
      instructions: "Build suspense with deliberate pacing, strong visual contrast and carefully timed transitions."
    }
  };

  function buildPrompt(userRequest, style = "cinematic") {
    if (typeof userRequest !== "string" || !userRequest.trim()) {
      throw new Error("Please enter an editing request.");
    }

    const selectedStyle =
      editingStyles[style] || editingStyles.cinematic;

    return `
NOVA EDIT AI - PROFESSIONAL VIDEO EDITING REQUEST

USER INSTRUCTIONS:
${userRequest.trim()}

SELECTED STYLE:
${selectedStyle.name}

STYLE GUIDELINES:
${selectedStyle.instructions}

TASK:
1. Understand the user's editing goal.
2. Create a practical editing plan.
3. Keep timestamps within the available video duration.
4. Suggest suitable effects and transitions.
5. Suggest audio and text improvements where appropriate.
6. Never invent scenes that have not been analyzed.
7. Return valid JSON only.

The plan must be realistic and suitable for a video editor.
`;
  }

  function getAvailableStyles() {
    return Object.keys(editingStyles).map((key) => ({
      id: key,
      name: editingStyles[key].name,
      instructions: editingStyles[key].instructions
    }));
  }

  window.NovaPromptEngine = {
    buildPrompt,
    getAvailableStyles
  };

})();


/* =====================================
   NOVA EDIT AI - GEMINI AI CONNECTOR
   File: gemini.js
===================================== */

(function () {
  "use strict";

  let apiKey = "";
  let model = "gemini-2.5-flash";

  function setApiKey(key) {
    if (typeof key !== "string" || !key.trim()) {
      throw new Error("A valid Gemini API key is required.");
    }

    apiKey = key.trim();
  }

  function clearApiKey() {
    apiKey = "";
  }

  function setModel(modelName) {
    if (typeof modelName !== "string" || !modelName.trim()) {
      throw new Error("A valid model name is required.");
    }

    model = modelName.trim();
  }

  async function generateText(prompt) {
    if (!apiKey) {
      throw new Error("Gemini API key is not configured.");
    }

    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new Error("Please enter a prompt.");
    }

    const endpoint =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 4096
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || `Gemini API error: ${response.status}`
      );
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    return text;
  }

  window.NovaGemini = {
    setApiKey,
    clearApiKey,
    setModel,
    generateText
  };

})();

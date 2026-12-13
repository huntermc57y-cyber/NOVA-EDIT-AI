
/* =====================================
   NOVA EDIT AI - AI TIMELINE
   File: ai-timeline.js
===================================== */

(function () {
  "use strict";

  const allowedActions = [
    "trim",
    "split",
    "effect",
    "transition",
    "text",
    "music",
    "volume"
  ];

  function validateStep(step, duration) {
    if (!step || typeof step !== "object") {
      return false;
    }

    if (!allowedActions.includes(step.action)) {
      return false;
    }

    if (step.action === "trim") {
      const start = Number(step.start);
      const end = Number(step.end);

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        end <= start
      ) {
        return false;
      }

      if (Number.isFinite(duration) && end > duration) {
        return false;
      }
    }

    if (step.action === "effect") {
      if (
        typeof step.name !== "string" ||
        !Number.isFinite(Number(step.value))
      ) {
        return false;
      }
    }

    return true;
  }

  function convertPlan(plan, videoInfo = null) {
    if (!plan || !Array.isArray(plan.steps)) {
      throw new Error("Invalid AI editing plan.");
    }

    const duration = Number(videoInfo?.duration);

    const actions = plan.steps
      .filter((step) => validateStep(step, duration))
      .map((step, index) => ({
        id: `ai-action-${index + 1}`,
        action: step.action,
        details: { ...step },
        status: "pending"
      }));

    return {
      title: plan.title || "AI Generated Edit",
      style: plan.style || "Custom",
      description: plan.description || "",
      actions,
      musicSuggestion: plan.musicSuggestion || "",
      notes: Array.isArray(plan.notes) ? plan.notes : [],
      totalActions: actions.length
    };
  }

  function markActionStatus(timeline, actionId, status) {
    if (!timeline || !Array.isArray(timeline.actions)) {
      return false;
    }

    const allowedStatuses = [
      "pending",
      "completed",
      "failed"
    ];

    if (!allowedStatuses.includes(status)) {
      return false;
    }

    const action = timeline.actions.find(
      (item) => item.id === actionId
    );

    if (!action) return false;

    action.status = status;

    return true;
  }

  function getPendingActions(timeline) {
    if (!timeline || !Array.isArray(timeline.actions)) {
      return [];
    }

    return timeline.actions.filter(
      (action) => action.status === "pending"
    );
  }

  window.NovaAITimeline = {
    convertPlan,
    markActionStatus,
    getPendingActions
  };

})();

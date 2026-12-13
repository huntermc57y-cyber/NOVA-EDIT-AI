
/* =========================================
   NOVA EDIT AI
   MULTI-TRACK TIMELINE ENGINE
   File: timeline.js
   Version: 1.0
========================================= */

"use strict";

(function () {

  // =====================================
  // 1. TIMELINE STATE
  // =====================================

  const timelineState = {
    tracks: [
      {
        id: "video-track-1",
        name: "Video 1",
        type: "video",
        clips: []
      },
      {
        id: "video-track-2",
        name: "Video 2",
        type: "video",
        clips: []
      },
      {
        id: "audio-track-1",
        name: "Audio 1",
        type: "audio",
        clips: []
      },
      {
        id: "text-track-1",
        name: "Text 1",
        type: "text",
        clips: []
      }
    ],

    zoom: 1,
    duration: 0,
    selectedClipId: null
  };


  // =====================================
  // 2. UNIQUE ID GENERATOR
  // =====================================

  function createId() {

    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return (
      "clip-" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 9)
    );

  }


  // =====================================
  // 3. FIND TRACK
  // =====================================

  function getTrack(trackId) {

    return timelineState.tracks.find(
      track => track.id === trackId
    ) || null;

  }


  // =====================================
  // 4. FIND CLIP
  // =====================================

  function getClip(clipId) {

    for (const track of timelineState.tracks) {

      const clip = track.clips.find(
        item => item.id === clipId
      );

      if (clip) {
        return {
          clip,
          track
        };
      }

    }

    return null;

  }


  // =====================================
  // 5. ADD TRACK
  // =====================================

  function addTrack(type, name) {

    const allowedTypes = [
      "video",
      "audio",
      "text"
    ];

    if (!allowedTypes.includes(type)) {
      throw new Error("Invalid track type.");
    }

    const track = {
      id: createId(),
      name: name || type + " Track",
      type,
      clips: []
    };

    timelineState.tracks.push(track);

    return track;

  }


  // =====================================
  // 6. REMOVE TRACK
  // =====================================

  function removeTrack(trackId) {

    const index = timelineState.tracks.findIndex(
      track => track.id === trackId
    );

    if (index === -1) {
      return false;
    }

    const track = timelineState.tracks[index];

    if (track.clips.some(
      clip => clip.id === timelineState.selectedClipId
    )) {
      timelineState.selectedClipId = null;
    }

    timelineState.tracks.splice(index, 1);

    updateDuration();

    return true;

  }


  // =====================================
  // 7. ADD CLIP
  // =====================================

  function addClip(trackId, clipData) {

    const track = getTrack(trackId);

    if (!track) {
      throw new Error("Track not found.");
    }

    const start = Number(clipData.start ?? 0);
    const duration = Number(clipData.duration);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(duration) ||
      start < 0 ||
      duration <= 0
    ) {
      throw new Error("Invalid clip timing.");
    }

    const clip = {

      id: createId(),

      name: clipData.name || "Untitled Clip",

      type: track.type,

      start,

      duration,

      end: start + duration,

      source: clipData.source || null,

      muted: false,

      locked: false,

      metadata: clipData.metadata || {}

    };

    track.clips.push(clip);

    sortClips(track);

    updateDuration();

    return clip;

  }


  // =====================================
  // 8. SORT CLIPS
  // =====================================

  function sortClips(track) {

    track.clips.sort(
      (a, b) => a.start - b.start
    );

  }


  // =====================================
  // 9. REMOVE CLIP
  // =====================================

  function removeClip(clipId) {

    const result = getClip(clipId);

    if (!result) {
      return false;
    }

    const { clip, track } = result;

    track.clips = track.clips.filter(
      item => item.id !== clip.id
    );

    if (timelineState.selectedClipId === clipId) {
      timelineState.selectedClipId = null;
    }

    updateDuration();

    return true;

  }


  // =====================================
  // 10. MOVE CLIP
  // =====================================

  function moveClip(clipId, newStart, newTrackId) {

    const result = getClip(clipId);

    if (!result) {
      return false;
    }

    const start = Number(newStart);

    if (!Number.isFinite(start) || start < 0) {
      return false;
    }

    const destinationTrack = newTrackId
      ? getTrack(newTrackId)
      : result.track;

    if (!destinationTrack) {
      return false;
    }

    if (destinationTrack.type !== result.clip.type) {
      return false;
    }

    const clip = result.clip;

    result.track.clips = result.track.clips.filter(
      item => item.id !== clipId
    );

    clip.start = start;
    clip.end = start + clip.duration;

    destinationTrack.clips.push(clip);

    sortClips(destinationTrack);

    updateDuration();

    return true;

  }


  // =====================================
  // 11. UPDATE CLIP DURATION
  // =====================================

  function updateClipDuration(clipId, duration) {

    const result = getClip(clipId);

    if (!result) {
      return false;
    }

    const newDuration = Number(duration);

    if (
      !Number.isFinite(newDuration) ||
      newDuration <= 0
    ) {
      return false;
    }

    result.clip.duration = newDuration;

    result.clip.end =
      result.clip.start + newDuration;

    updateDuration();

    return true;

  }


  // =====================================
  // 12. SPLIT CLIP
  // =====================================

  function splitClip(clipId, splitTime) {

    const result = getClip(clipId);

    if (!result) {
      return null;
    }

    const clip = result.clip;

    const time = Number(splitTime);

    const relativeTime = time - clip.start;

    if (
      !Number.isFinite(time) ||
      relativeTime <= 0 ||
      relativeTime >= clip.duration
    ) {
      return null;
    }

    const firstDuration = relativeTime;

    const secondDuration =
      clip.duration - relativeTime;

    clip.duration = firstDuration;
    clip.end = clip.start + firstDuration;

    const secondClip = {

      ...clip,

      id: createId(),

      name: clip.name + " (Split)",

      start: time,

      duration: secondDuration,

      end: time + secondDuration

    };

    result.track.clips.push(secondClip);

    sortClips(result.track);

    updateDuration();

    return secondClip;

  }


  // =====================================
  // 13. SELECT CLIP
  // =====================================

  function selectClip(clipId) {

    const result = getClip(clipId);

    if (!result) {
      return false;
    }

    timelineState.selectedClipId = clipId;

    return result.clip;

  }


  // =====================================
  // 14. SET TIMELINE ZOOM
  // =====================================

  function setZoom(value) {

    const zoom = Number(value);

    if (
      !Number.isFinite(zoom) ||
      zoom < 0.25 ||
      zoom > 5
    ) {
      return false;
    }

    timelineState.zoom = zoom;

    return true;

  }


  // =====================================
  // 15. UPDATE TOTAL DURATION
  // =====================================

  function updateDuration() {

    let maximumEnd = 0;

    timelineState.tracks.forEach(track => {

      track.clips.forEach(clip => {

        maximumEnd = Math.max(
          maximumEnd,
          clip.end
        );

      });

    });

    timelineState.duration = maximumEnd;

  }


  // =====================================
  // 16. GET TIMELINE STATE
  // =====================================

  function getState() {

    return JSON.parse(
      JSON.stringify(timelineState)
    );

  }


  // =====================================
  // 17. CLEAR TIMELINE
  // =====================================

  function clearTimeline() {

    timelineState.tracks.forEach(track => {
      track.clips = [];
    });

    timelineState.selectedClipId = null;

    timelineState.duration = 0;

  }


  // =====================================
  // 18. PUBLIC TIMELINE API
  // =====================================

  window.NovaTimeline = {

    addTrack,

    removeTrack,

    addClip,

    removeClip,

    moveClip,

    updateClipDuration,

    splitClip,

    selectClip,

    setZoom,

    getTrack,

    getClip,

    getState,

    clearTimeline

  };


  // =====================================
  // 19. INITIALIZATION
  // =====================================

  console.log(
    "NOVA EDIT AI Timeline Engine loaded."
  );

})();

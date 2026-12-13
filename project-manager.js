
/* =====================================
   NOVA EDIT AI - PROJECT MANAGER
   File: project-manager.js
===================================== */

(function () {
  "use strict";

  let activeProjectId = null;

  function getStorage() {
    if (!window.NovaStorage) {
      throw new Error("Storage system is not connected.");
    }

    return window.NovaStorage;
  }

  function createProject(name = "Untitled Project") {
    const projectName = String(name).trim();

    if (!projectName) {
      throw new Error("Project name cannot be empty.");
    }

    const project = getStorage().saveProject({
      name: projectName,
      version: 1,
      createdAt: new Date().toISOString(),
      timeline: {
        clips: [],
        tracks: []
      },
      settings: {
        resolution: "1920x1080",
        frameRate: 30,
        format: "mp4"
      }
    });

    activeProjectId = project.id;

    return project;
  }

  function openProject(id) {
    const project = getStorage().getProject(id);

    if (!project) {
      throw new Error("Project not found.");
    }

    activeProjectId = project.id;

    return project;
  }

  function renameProject(id, newName) {
    const name = String(newName).trim();

    if (!name) {
      throw new Error("Project name cannot be empty.");
    }

    const project = getStorage().getProject(id);

    if (!project) {
      throw new Error("Project not found.");
    }

    return getStorage().saveProject({
      ...project,
      name
    });
  }

  function deleteProject(id) {
    const deleted = getStorage().deleteProject(id);

    if (deleted && activeProjectId === id) {
      activeProjectId = null;
    }

    return deleted;
  }

  function getAllProjects() {
    return getStorage().getProjects();
  }

  function getActiveProject() {
    if (!activeProjectId) return null;

    return getStorage().getProject(activeProjectId);
  }

  function closeProject() {
    activeProjectId = null;
  }

  window.NovaProjectManager = {
    createProject,
    openProject,
    renameProject,
    deleteProject,
    getAllProjects,
    getActiveProject,
    closeProject
  };

})();

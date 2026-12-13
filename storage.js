
/* =====================================
   NOVA EDIT AI - STORAGE SYSTEM
   File: storage.js
===================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "nova_edit_ai_projects";

  function getProjects() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const projects = saved ? JSON.parse(saved) : [];

      return Array.isArray(projects) ? projects : [];
    } catch (error) {
      console.error("Could not load projects:", error);
      return [];
    }
  }

  function saveProjects(projects) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(projects)
      );

      return true;
    } catch (error) {
      console.error("Could not save projects:", error);
      throw new Error(
        "Storage is full or unavailable. Try removing large project data."
      );
    }
  }

  function saveProject(project) {
    if (!project || typeof project !== "object") {
      throw new Error("Invalid project.");
    }

    const projects = getProjects();

    const id = project.id || (
      window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `project-${Date.now()}`
    );

    const savedProject = {
      ...project,
      id,
      updatedAt: new Date().toISOString()
    };

    const index = projects.findIndex(
      (item) => item.id === id
    );

    if (index >= 0) {
      projects[index] = savedProject;
    } else {
      projects.push(savedProject);
    }

    saveProjects(projects);

    return savedProject;
  }

  function getProject(id) {
    return getProjects().find(
      (project) => project.id === id
    ) || null;
  }

  function deleteProject(id) {
    const projects = getProjects();

    const updated = projects.filter(
      (project) => project.id !== id
    );

    if (updated.length === projects.length) {
      return false;
    }

    saveProjects(updated);
    return true;
  }

  function clearProjects() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function getStorageInfo() {
    const projects = getProjects();

    return {
      totalProjects: projects.length,
      storageAvailable: typeof localStorage !== "undefined"
    };
  }

  window.NovaStorage = {
    getProjects,
    saveProject,
    getProject,
    deleteProject,
    clearProjects,
    getStorageInfo
  };

})();

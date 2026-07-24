import api from "./index";

export const getAvailableCases = (params) => {
  return api.get("/manual-pull/available-cases", { params });
};

export const getArchiveCases = (params) => {
  return api.get("/manual-pull/archive-cases", { params });
};

export const pullCase = (data) => api.post("/manual-pull/pull-case", data);

export const getMyWorklist = (params) =>
  api.get("/manual-pull/worklist", { params });

export const getProcessingStages = () =>
  api.get("/manual-pull/processing-stages");

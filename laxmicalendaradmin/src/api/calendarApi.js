import axiosClient from './axiosClient';

const BASE = '/calendar';

export const calendarApi = {
  createCalendarYear: (year) => axiosClient.post(`${BASE}/years`, { year }),
  listCalendarYears: () => axiosClient.get(`${BASE}/years`),
  getCalendarYear: (yearId) => axiosClient.get(`${BASE}/years/${yearId}`),
  uploadPdf: (yearId, file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('pdf', file);
    return axiosClient.post(`${BASE}/years/${yearId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  listMonthPages: (yearId) => axiosClient.get(`${BASE}/years/${yearId}/months`),
  getMonthPage: (monthPageId) => axiosClient.get(`${BASE}/months/${monthPageId}`),

  getTouchPoints: (monthPageId) => axiosClient.get(`${BASE}/months/${monthPageId}/touch-points`),
  saveTouchPoint: (monthPageId, date, rect) =>
    axiosClient.put(`${BASE}/months/${monthPageId}/touch-points/${date}`, rect),
  deleteTouchPoint: (monthPageId, date) =>
    axiosClient.delete(`${BASE}/months/${monthPageId}/touch-points/${date}`),

  getAdLinks: (yearId) => axiosClient.get(`${BASE}/years/${yearId}/ad-links`),
  saveAdLinks: (yearId, urls) => axiosClient.put(`${BASE}/years/${yearId}/ad-links`, { urls }),

  listVersions: (monthPageId) => axiosClient.get(`${BASE}/months/${monthPageId}/versions`),
  restoreVersion: (monthPageId, versionNumber) =>
    axiosClient.post(`${BASE}/months/${monthPageId}/versions/${versionNumber}/restore`),

  publishCalendarYear: (yearId) => axiosClient.post(`${BASE}/years/${yearId}/publish`),
  archiveCalendarYear: (yearId) => axiosClient.post(`${BASE}/years/${yearId}/archive`),

  // Goes through axiosClient (not a raw <img src>) specifically so the response
  // interceptor's silent-refresh-and-retry applies here too - a plain <img> tag
  // can't benefit from that, so it just breaks once the access token expires.
  getFileBlob: (relativePath) => axiosClient.get(`${BASE}/files/${relativePath}`, { responseType: 'blob' }),
};

export default calendarApi;

import axios from "axios";

const api = axios.create({ baseURL: "/api", timeout: 20000 });
api.interceptors.request.use(config => {
  const adminToken = sessionStorage.getItem("bharatvani-admin-token");
  if (adminToken) config.headers["X-Admin-Token"] = adminToken;
  return config;
});

export async function healthCheck() {
  const { data } = await api.get("/health");
  return data;
}
export async function registerComplaint(payload) {
  const { data } = await api.post("/complaints", payload);
  return data;
}
export async function trackComplaint(complaintId) {
  const { data } = await api.get(`/complaints/${encodeURIComponent(complaintId)}`);
  return data;
}
export async function analyzeVoiceComplaint(input) {
  const { data } = await api.post("/voice/analyze", input);
  return data;
}
export async function getComplaintImage(url) {
  const { data } = await api.get(url.replace(/^\/api/, ""), { responseType: "blob" });
  return URL.createObjectURL(data);
}
export async function listComplaints() {
  const { data } = await api.get("/admin/complaints");
  return data;
}
export async function updateComplaintStatus(id, status) {
  const { data } = await api.patch(`/admin/complaints/${id}/status`, { status });
  return data;
}
export default api;

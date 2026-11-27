import backend from "~backend/client";

export function getAuthBackend() {
  const token = localStorage.getItem("hch_token");
  if (!token) return backend;
  return backend.with({
    requestInit: {
      headers: { "Authorization": `Bearer ${token}` },
    },
  });
}

// const API = import.meta.env.VITE_API_URL;

// export async function apiFetch(path: string, options: RequestInit = {}) {
//   return fetch(`${API}${path}`, {
//     credentials: "include",
//     headers: {
//       "Content-Type": "application/json",
//       ...(options.headers || {}),
//     },
//     ...options,
//   });
// }
const API = import.meta.env.VITE_API_URL;

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API}${path}`, {
    ...options,
    credentials: options.credentials ?? "include",
    // Debe ir después de options: de lo contrario, options.headers reemplaza
    // Authorization cuando una pantalla agrega Content-Type.
    headers,
  });

  // 🔴 MANEJO GLOBAL DEL ERROR
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/";
    // ❗ NO return acá
  }

  // ✅ SIEMPRE devolver res
  return res;
}

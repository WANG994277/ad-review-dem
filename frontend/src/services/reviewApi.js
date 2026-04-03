const API_BASE =
  import.meta.env.VITE_BACKEND_API_BASE || "http://127.0.0.1:8020/api/v1";

async function parseJson(resp) {
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data?.detail || "请求失败");
  }
  return data;
}

export async function reviewText({ industry, texts, custom_rule }) {
  const resp = await fetch(`${API_BASE}/review/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ industry, texts, custom_rule })
  });
  return parseJson(resp);
}

export async function reviewImage({ industry, image, custom_rule }) {
  const formData = new FormData();
  formData.append("industry", industry);
  formData.append("custom_rule", custom_rule || "");
  formData.append("image", image);

  // Intentionally no ad text field for image review.
  const resp = await fetch(`${API_BASE}/review/image`, {
    method: "POST",
    body: formData
  });
  return parseJson(resp);
}

export async function reviewDoc() {
  const resp = await fetch(`${API_BASE}/review/doc`, { method: "POST" });
  return parseJson(resp);
}

export async function reviewFont() {
  const resp = await fetch(`${API_BASE}/review/font`, { method: "POST" });
  return parseJson(resp);
}

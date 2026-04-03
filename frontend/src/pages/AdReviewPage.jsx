import { useMemo, useState } from "react";
import FeatureBadge from "../components/FeatureBadge";
import { REVIEW_TABS } from "../constants/reviewTabs";
import { reviewDoc, reviewFont, reviewImage, reviewText } from "../services/reviewApi";

export default function AdReviewPage() {
  const [tab, setTab] = useState("text");
  const [industry, setIndustry] = useState("ecommerce");
  const [customRule, setCustomRule] = useState("");
  const [textValue, setTextValue] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const currentTab = useMemo(() => REVIEW_TABS.find((t) => t.id === tab), [tab]);

  async function handleSubmit() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      let data;
      if (tab === "text") {
        data = await reviewText({
          industry,
          texts: textValue ? [textValue] : [],
          custom_rule: customRule
        });
      } else if (tab === "image") {
        if (!imageFile) throw new Error("请先上传图片");
        data = await reviewImage({
          industry,
          image: imageFile,
          custom_rule: customRule
        });
      } else if (tab === "doc") {
        data = await reviewDoc();
      } else {
        data = await reviewFont();
      }
      setResult(data);
    } catch (e) {
      setError(e.message || "提交失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>智能广告审查</h1>
      <p style={{ color: "#475569" }}>Dify 工作流已通过 FastAPI 代理接入。</p>

      <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
        {REVIEW_TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: tab === item.id ? "#e0e7ff" : "#fff",
              cursor: "pointer"
            }}
          >
            {item.label}
            <FeatureBadge show={item.developing} />
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 12 }}>
        <label>行业：</label>
        <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="ecommerce">电商零售</option>
          <option value="medical">医疗健康</option>
          <option value="finance">金融理财</option>
          <option value="education">教育培训</option>
        </select>
      </div>

      {tab === "text" && (
        <textarea
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          placeholder="输入广告文案"
          rows={8}
          style={{ width: "100%", marginBottom: 12 }}
        />
      )}

      {tab === "image" && (
        <div style={{ marginBottom: 12 }}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>
            图片审查仅需上传图片，无需填写广告文案文字。
          </p>
        </div>
      )}

      <textarea
        value={customRule}
        onChange={(e) => setCustomRule(e.target.value)}
        placeholder="自定义审查侧重点（选填）"
        rows={3}
        style={{ width: "100%", marginBottom: 12 }}
      />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "审查中..." : `提交${currentTab?.label || ""}`}
      </button>

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      {result && (
        <pre
          style={{
            marginTop: 16,
            padding: 12,
            background: "#0f172a",
            color: "#e2e8f0",
            borderRadius: 8,
            overflowX: "auto"
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}

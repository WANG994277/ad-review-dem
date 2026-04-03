export default function FeatureBadge({ show }) {
  if (!show) return null;
  return (
    <span
      style={{
        marginLeft: 8,
        fontSize: 12,
        color: "#b45309",
        background: "#fef3c7",
        padding: "2px 8px",
        borderRadius: 999
      }}
    >
      开发中
    </span>
  );
}

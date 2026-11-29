import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getAdminData, isAdmin, logout } from "./api";

const th = { textAlign: "left", padding: "8px", borderBottom: "1px solid #ddd" };
const td = { padding: "8px", borderBottom: "1px solid #eee" };

function Table({ rows, cols }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr>{cols.map((c) => <th key={c} style={th}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id}>
              {cols.map((c) => (
                <td key={c} style={td}>
                  {c === "createdAt"
                    ? new Date(r[c]).toLocaleString()
                    : Array.isArray(r[c]) ? r[c].join(", ") : r[c]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin()) return;
    getAdminData().then(setData).catch((e) => setError(e.message));
  }, []);

  if (!isAdmin()) return <Navigate to="/login" replace />;
  if (error) return <p style={{ padding: 24 }}>{error}</p>;
  if (!data) return <p style={{ padding: 24 }}>Loading...</p>;

  const { stats } = data;
  const cards = [
    ["Participants", stats.totalParticipants],
    ["Teams", stats.totalTeams],
    ["Users", stats.totalUsers],
    ["Feedback", stats.totalFeedback],
  ];

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Admin Dashboard</h1>
        <button onClick={() => { logout(); window.location.href = "/login"; }}>Logout</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: "16px 0" }}>
        {cards.map(([label, value]) => (
          <div key={label} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16 }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
            <div>{label}</div>
          </div>
        ))}
      </div>

      <h2>Recent registrations</h2>
      <Table rows={stats.recentRegistrations} cols={["name", "email", "teamName", "createdAt"]} />
      <h2>All registrations</h2>
      <Table rows={data.registrations} cols={["name", "email", "phone", "college", "skills", "teamName", "createdAt"]} />
      <h2>Feedback</h2>
      <Table rows={data.feedback} cols={["name", "rating", "message", "createdAt"]} />
      <h2>Users</h2>
      <Table rows={data.users} cols={["name", "email", "role", "createdAt"]} />
    </div>
  );
}
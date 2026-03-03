import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart, Scatter, ZAxis, Cell, LineChart, Line, ReferenceLine } from "recharts";

// ── DATA ──
const lagPerf = [
  { model: "Random Forest", target: "Max Deformation", R2: 0.7703, R2cv: 0.6438, RMSE: 0.0749, RMSEcv: 0.0953 },
  { model: "Random Forest", target: "Von Mises Stress", R2: 0.2359, R2cv: 0.7986, RMSE: 30.88, RMSEcv: 31.28 },
  { model: "Random Forest", target: "Total Energy", R2: 0.9881, R2cv: 0.9915, RMSE: 47.54, RMSEcv: 40.49 },
  { model: "SVR (RBF)", target: "Max Deformation", R2: -0.371, R2cv: -0.371, RMSE: 0.183, RMSEcv: 0.1127 },
  { model: "SVR (RBF)", target: "Von Mises Stress", R2: -0.5153, R2cv: 0.7544, RMSE: 43.48, RMSEcv: 29.34 },
  { model: "SVR (RBF)", target: "Total Energy", R2: 0.6821, R2cv: 0.9374, RMSE: 245.82, RMSEcv: 141.10 },
  { model: "Polynomial", target: "Max Deformation", R2: 0.7693, R2cv: 0.611, RMSE: 0.0872, RMSEcv: 0.1019 },
  { model: "Polynomial", target: "Von Mises Stress", R2: -0.7698, R2cv: 0.7038, RMSE: 35.43, RMSEcv: 31.67 },
  { model: "Polynomial", target: "Total Energy", R2: 0.5087, R2cv: 1.0, RMSE: 390.76, RMSEcv: 0.90 },
  { model: "XGBoost", target: "Max Deformation", R2: 0.82, R2cv: 0.3616, RMSE: 0.077, RMSEcv: 0.1038 },
  { model: "XGBoost", target: "Von Mises Stress", R2: -2.1487, R2cv: 0.773, RMSE: 40.36, RMSEcv: 45.15 },
  { model: "XGBoost", target: "Total Energy", R2: 0.4231, R2cv: 0.9669, RMSE: 423.43, RMSEcv: 85.58 },
];

const sphPerf = [
  { model: "Random Forest", target: "Max Deformation", R2: 0.9938, R2cv: 0.9892, RMSE: 0.0041, RMSEcv: 0.0048 },
  { model: "Random Forest", target: "Von Mises Stress", R2: 0.9148, R2cv: 0.8195, RMSE: 18.37, RMSEcv: 21.14 },
  { model: "Random Forest", target: "Total Energy", R2: 0.9962, R2cv: 0.9946, RMSE: 29.18, RMSEcv: 36.77 },
  { model: "SVR (RBF)", target: "Max Deformation", R2: -0.0108, R2cv: -0.0054, RMSE: 0.0527, RMSEcv: 0.0587 },
  { model: "SVR (RBF)", target: "Von Mises Stress", R2: 0.9643, R2cv: 0.9781, RMSE: 11.89, RMSEcv: 4.72 },
  { model: "SVR (RBF)", target: "Total Energy", R2: 0.9656, R2cv: 0.97, RMSE: 88.11, RMSEcv: 99.73 },
  { model: "Polynomial", target: "Max Deformation", R2: 0.2648, R2cv: 0.9953, RMSE: 0.039, RMSEcv: 0.0033 },
  { model: "Polynomial", target: "Von Mises Stress", R2: -0.6448, R2cv: 1.0, RMSE: 53.45, RMSEcv: 0.0 },
  { model: "Polynomial", target: "Total Energy", R2: 0.4992, R2cv: 1.0, RMSE: 311.89, RMSEcv: 0.0014 },
  { model: "XGBoost", target: "Max Deformation", R2: 0.2562, R2cv: 0.9795, RMSE: 0.0392, RMSEcv: 0.0065 },
  { model: "XGBoost", target: "Von Mises Stress", R2: -1.4918, R2cv: 0.9663, RMSE: 65.79, RMSEcv: 11.21 },
  { model: "XGBoost", target: "Total Energy", R2: 0.4625, R2cv: 0.9948, RMSE: 323.10, RMSEcv: 48.65 },
];

const lagValid = [
  { case: "A (Edge)", bird: 122.5, blade: 645, ansysDef: 0.5261, ansysStress: 1192.1, time: 33, mlDef: 0.6288, mlStress: 1159.2, rationale: "Min Bird / Max Blade: high-divergence inputs" },
  { case: "B (Edge)", bird: 247.5, blade: 395, ansysDef: 0.7988, ansysStress: 1183.2, time: 25, mlDef: 0.6887, mlStress: 1168.2, rationale: "Max Bird / Min Blade: inverse symmetry check" },
  { case: "C (Center)", bird: 185, blade: 520, ansysDef: 0.9433, ansysStress: 1165.2, time: 22, mlDef: 0.8603, mlStress: 1170.2, rationale: "Pure Interpolation: heart of training range" },
  { case: "D (Extrap.)", bird: 260, blade: 660, ansysDef: 0.8683, ansysStress: 1244.2, time: 28, mlDef: 0.8304, mlStress: 1213.7, rationale: "Upper Extrapolation: beyond training bounds" },
  { case: "E (Off-Diag)", bird: 210, blade: 450, ansysDef: 0.6787, ansysStress: 1146.4, time: 30, mlDef: 0.7024, mlStress: 1168.1, rationale: "Moderate Asymmetry: fast bird, lower RPM" },
];

const sphValid = [
  { case: "A (Edge)", bird: 122.5, blade: 645, ansysDef: 0.5203, ansysStress: 1252.2, time: 28, mlDef: 0.4158, mlStress: 1118.4, rationale: "Min Bird / Max Blade" },
  { case: "B (Edge)", bird: 247.5, blade: 395, ansysDef: 0.3217, ansysStress: 1187.6, time: 30, mlDef: 0.3264, mlStress: 992.0, rationale: "Max Bird / Min Blade" },
  { case: "C (Center)", bird: 185, blade: 520, ansysDef: 0.4193, ansysStress: 1192.5, time: 24, mlDef: 0.3923, mlStress: 1099.0, rationale: "Pure Interpolation" },
  { case: "D (Extrap.)", bird: 260, blade: 660, ansysDef: 0.5272, ansysStress: 1237.8, time: 31, mlDef: 0.4158, mlStress: 1118.4, rationale: "Upper Extrapolation" },
  { case: "E (Off-Diag)", bird: 210, blade: 450, ansysDef: 0.3640, ansysStress: 1165.7, time: 27, mlDef: 0.3264, mlStress: 992.0, rationale: "Moderate Asymmetry" },
];

const featureImpLag = [
  { feature: "Vb × ω", deformation: 0.2733, stress: 0.2187, energy: 0.2467 },
  { feature: "ω²", deformation: 0.2027, stress: 0.2316, energy: 0.2213 },
  { feature: "ω", deformation: 0.1981, stress: 0.2302, energy: 0.2139 },
  { feature: "Vb", deformation: 0.1964, stress: 0.1953, energy: 0.2009 },
  { feature: "Vb²", deformation: 0.1295, stress: 0.1241, energy: 0.1172 },
];

const models = ["Random Forest", "SVR (RBF)", "Polynomial", "XGBoost"];
const targets = ["Max Deformation", "Von Mises Stress", "Total Energy"];
const modelColors = { "Random Forest": "#0ea5e9", "SVR (RBF)": "#8b5cf6", "Polynomial": "#f59e0b", "XGBoost": "#ef4444" };

const ACCENT = "#0ea5e9";
const DARK = "#0f172a";
const CARD = "#1e293b";
const CARD2 = "#334155";
const SURFACE = "#0f172a";
const TEXT = "#e2e8f0";
const MUTED = "#94a3b8";
const SUCCESS = "#22c55e";
const WARN = "#f59e0b";
const DANGER = "#ef4444";

function r2Color(v) { return v >= 0.9 ? SUCCESS : v >= 0.5 ? WARN : DANGER; }
function pctError(a, p) { return Math.abs(((p - a) / a) * 100).toFixed(1); }

function Chip({ children, color = ACCENT }) {
  return (
    <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: 0.5, background: color + "22", color, border: `1px solid ${color}44` }}>
      {children}
    </span>
  );
}

function Tab({ active, children, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "10px 22px", border: "none", cursor: "pointer", fontFamily: "'JetBrains Mono', monospace",
      fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
      background: active ? ACCENT : "transparent", color: active ? "#fff" : MUTED,
      borderRadius: "8px 8px 0 0", transition: "all .2s",
    }}>
      {children}
    </button>
  );
}

function Select({ value, onChange, options, label }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: MUTED, fontWeight: 600 }}>
      {label}
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        background: CARD2, color: TEXT, border: `1px solid ${ACCENT}44`, borderRadius: 6,
        padding: "6px 12px", fontSize: 13, fontFamily: "'JetBrains Mono', monospace", cursor: "pointer", outline: "none",
      }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function Card({ children, style = {} }) {
  return (
    <div style={{ background: CARD, borderRadius: 12, padding: 20, border: `1px solid ${CARD2}`, ...style }}>
      {children}
    </div>
  );
}

function MetricBox({ label, value, sub, color = ACCENT }) {
  return (
    <div style={{ textAlign: "center", padding: "12px 16px", background: DARK, borderRadius: 10, border: `1px solid ${CARD2}`, minWidth: 110 }}>
      <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: 0.5, marginBottom: 4, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: DARK, border: `1px solid ${CARD2}`, borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <div style={{ fontWeight: 700, color: TEXT, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || p.fill, marginBottom: 2 }}>
          {p.name}: <strong>{typeof p.value === "number" ? p.value.toFixed(4) : p.value}</strong>
        </div>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────
// ML PERFORMANCE TAB
// ──────────────────────────────────────────
function PerformanceTab() {
  const [selTarget, setTarget] = useState("Max Deformation");
  const [metric, setMetric] = useState("R2");

  const barData = useMemo(() => {
    return models.map(m => {
      const lag = lagPerf.find(d => d.model === m && d.target === selTarget);
      const sph = sphPerf.find(d => d.model === m && d.target === selTarget);
      return {
        model: m,
        "Lagrangian (Test)": lag?.[metric === "R2" ? "R2" : "RMSE"] ?? 0,
        "Lagrangian (5-fold CV)": lag?.[metric === "R2" ? "R2cv" : "RMSEcv"] ?? 0,
        "SPH (Test)": sph?.[metric === "R2" ? "R2" : "RMSE"] ?? 0,
        "SPH (5-fold CV)": sph?.[metric === "R2" ? "R2cv" : "RMSEcv"] ?? 0,
      };
    });
  }, [selTarget, metric]);

  const radarData = useMemo(() => {
    return targets.map(t => {
      const row = { target: t.replace("Max ", "").replace("Total ", "") };
      models.forEach(m => {
        const sph = sphPerf.find(d => d.model === m && d.target === t);
        row[m] = Math.max(0, sph?.R2 ?? 0);
      });
      return row;
    });
  }, []);

  const bestLag = lagPerf.filter(d => d.target === selTarget).reduce((a, b) => a.R2 > b.R2 ? a : b);
  const bestSph = sphPerf.filter(d => d.target === selTarget).reduce((a, b) => a.R2 > b.R2 ? a : b);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Controls */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <Select label="Target:" value={selTarget} onChange={setTarget} options={targets} />
        <Select label="Metric:" value={metric} onChange={setMetric} options={["R2", "RMSE"]} />
      </div>

      {/* Summary metrics */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <MetricBox label="Best LAG Model" value={bestLag.R2.toFixed(2)} sub={bestLag.model} color={r2Color(bestLag.R2)} />
        <MetricBox label="Best SPH Model" value={bestSph.R2.toFixed(2)} sub={bestSph.model} color={r2Color(bestSph.R2)} />
        <MetricBox label="SPH Advantage" value={`+${(bestSph.R2 - bestLag.R2).toFixed(2)}`} sub="R² difference" color={bestSph.R2 > bestLag.R2 ? SUCCESS : DANGER} />
        <MetricBox label="Dataset Size" value="n=50" sub="per formulation" color={MUTED} />
      </div>

      {/* Main chart */}
      <Card>
        <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 12 }}>
          {metric === "R2" ? "R² Score" : "RMSE"} Comparison — {selTarget}
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={barData} barGap={2} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke={CARD2} />
            <XAxis dataKey="model" tick={{ fill: MUTED, fontSize: 11 }} />
            <YAxis tick={{ fill: MUTED, fontSize: 11 }} domain={metric === "R2" ? [-1, 1] : undefined} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {metric === "R2" && <ReferenceLine y={0} stroke={MUTED} strokeDasharray="4 4" />}
            <Bar dataKey="Lagrangian (Test)" fill="#f97316" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Lagrangian (5-fold CV)" fill="#fb923c88" radius={[4, 4, 0, 0]} />
            <Bar dataKey="SPH (Test)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            <Bar dataKey="SPH (5-fold CV)" fill="#0ea5e988" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Radar + Feature Importance side by side */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 8 }}>SPH R² Radar — All Targets</div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={CARD2} />
              <PolarAngleAxis dataKey="target" tick={{ fill: MUTED, fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 1]} tick={{ fill: MUTED, fontSize: 10 }} />
              {models.map(m => (
                <Radar key={m} name={m} dataKey={m} stroke={modelColors[m]} fill={modelColors[m]} fillOpacity={0.15} strokeWidth={2} />
              ))}
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Feature Importance (Lagrangian RF)</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={featureImpLag} layout="vertical" barGap={1}>
              <CartesianGrid strokeDasharray="3 3" stroke={CARD2} />
              <XAxis type="number" domain={[0, 0.3]} tick={{ fill: MUTED, fontSize: 10 }} />
              <YAxis type="category" dataKey="feature" tick={{ fill: TEXT, fontSize: 12, fontWeight: 600 }} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="deformation" name="Deformation" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="stress" name="Stress" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="energy" name="Energy" fill="#22c55e" radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Full table */}
      <Card>
        <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 12 }}>Complete Performance Table — {selTarget}</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                {["Model", "Form.", "R² (Test)", "R² (CV)", "RMSE (Test)", "RMSE (CV)", "Status"].map(h => (
                  <th key={h} style={{ padding: "8px 10px", textAlign: "left", color: MUTED, fontWeight: 700, borderBottom: `2px solid ${CARD2}`, letterSpacing: 0.5, fontSize: 11, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...lagPerf.filter(d => d.target === selTarget).map(d => ({ ...d, form: "LAG" })),
                ...sphPerf.filter(d => d.target === selTarget).map(d => ({ ...d, form: "SPH" }))].map((d, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${CARD2}22`, background: i % 2 === 0 ? "transparent" : DARK + "66" }}>
                  <td style={{ padding: "8px 10px", color: TEXT, fontWeight: 600 }}>{d.model}</td>
                  <td style={{ padding: "8px 10px" }}><Chip color={d.form === "SPH" ? ACCENT : "#f97316"}>{d.form}</Chip></td>
                  <td style={{ padding: "8px 10px", color: r2Color(d.R2), fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{d.R2.toFixed(4)}</td>
                  <td style={{ padding: "8px 10px", color: r2Color(d.R2cv), fontFamily: "'JetBrains Mono', monospace" }}>{d.R2cv.toFixed(4)}</td>
                  <td style={{ padding: "8px 10px", color: TEXT, fontFamily: "'JetBrains Mono', monospace" }}>{d.RMSE.toFixed(4)}</td>
                  <td style={{ padding: "8px 10px", color: MUTED, fontFamily: "'JetBrains Mono', monospace" }}>{d.RMSEcv.toFixed(4)}</td>
                  <td style={{ padding: "8px 10px" }}>
                    {d.R2 >= 0.9 ? <Chip color={SUCCESS}>Excellent</Chip> :
                     d.R2 >= 0.5 ? <Chip color={WARN}>Moderate</Chip> :
                     <Chip color={DANGER}>Poor</Chip>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ──────────────────────────────────────────
// VALIDATION EXPLORER TAB
// ──────────────────────────────────────────
function ValidationTab() {
  const [form, setForm] = useState("SPH");
  const data = form === "SPH" ? sphValid : lagValid;

  const compData = data.map(d => ({
    case: d.case,
    "ANSYS Def.": d.ansysDef,
    "ML Def.": d.mlDef,
    "ANSYS Stress": d.ansysStress,
    "ML Stress": d.mlStress,
    defError: pctError(d.ansysDef, d.mlDef),
    stressError: pctError(d.ansysStress, d.mlStress),
  }));

  const scatterDef = data.map(d => ({ x: d.ansysDef, y: d.mlDef, name: d.case }));
  const scatterStress = data.map(d => ({ x: d.ansysStress, y: d.mlStress, name: d.case }));

  const avgDefErr = (data.reduce((s, d) => s + parseFloat(pctError(d.ansysDef, d.mlDef)), 0) / data.length).toFixed(1);
  const avgStressErr = (data.reduce((s, d) => s + parseFloat(pctError(d.ansysStress, d.mlStress)), 0) / data.length).toFixed(1);
  const totalSimTime = data.reduce((s, d) => s + d.time, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Select label="Formulation:" value={form} onChange={setForm} options={["SPH", "Lagrangian"]} />
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <MetricBox label="Avg Def. Error" value={`${avgDefErr}%`} sub="across 5 cases" color={parseFloat(avgDefErr) < 15 ? SUCCESS : WARN} />
        <MetricBox label="Avg Stress Error" value={`${avgStressErr}%`} sub="across 5 cases" color={parseFloat(avgStressErr) < 10 ? SUCCESS : WARN} />
        <MetricBox label="Total Sim Time" value={`${totalSimTime} min`} sub="5 ANSYS runs" color="#f97316" />
        <MetricBox label="ML Inference" value="<1 sec" sub="all 5 predictions" color={SUCCESS} />
        <MetricBox label="Speed-up" value={`~${Math.round(totalSimTime * 60 / 0.005)}×`} sub="wall-clock ratio" color={ACCENT} />
      </div>

      {/* Scatter plots */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Deformation: ANSYS vs ML</div>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke={CARD2} />
              <XAxis dataKey="x" name="ANSYS" type="number" tick={{ fill: MUTED, fontSize: 11 }} label={{ value: "ANSYS (m)", fill: MUTED, fontSize: 11, position: "bottom", offset: -2 }} />
              <YAxis dataKey="y" name="ML" type="number" tick={{ fill: MUTED, fontSize: 11 }} label={{ value: "ML (m)", fill: MUTED, fontSize: 11, angle: -90, position: "insideLeft" }} />
              <Tooltip content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: DARK, border: `1px solid ${CARD2}`, borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
                    <div style={{ fontWeight: 700, color: TEXT }}>{d.name}</div>
                    <div style={{ color: MUTED }}>ANSYS: {d.x.toFixed(4)} m</div>
                    <div style={{ color: ACCENT }}>ML: {d.y.toFixed(4)} m</div>
                    <div style={{ color: WARN }}>Error: {pctError(d.x, d.y)}%</div>
                  </div>
                );
              }} />
              <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke={SUCCESS} strokeDasharray="6 4" strokeWidth={1.5} />
              <Scatter data={scatterDef} fill={ACCENT}>
                {scatterDef.map((_, i) => <Cell key={i} fill={ACCENT} r={7} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 11, color: MUTED, marginTop: 4 }}>Dashed line = perfect prediction</div>
        </Card>

        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Stress: ANSYS vs ML</div>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke={CARD2} />
              <XAxis dataKey="x" name="ANSYS" type="number" tick={{ fill: MUTED, fontSize: 11 }} label={{ value: "ANSYS (MPa)", fill: MUTED, fontSize: 11, position: "bottom", offset: -2 }} />
              <YAxis dataKey="y" name="ML" type="number" tick={{ fill: MUTED, fontSize: 11 }} label={{ value: "ML (MPa)", fill: MUTED, fontSize: 11, angle: -90, position: "insideLeft" }} />
              <Tooltip content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: DARK, border: `1px solid ${CARD2}`, borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
                    <div style={{ fontWeight: 700, color: TEXT }}>{d.name}</div>
                    <div style={{ color: MUTED }}>ANSYS: {d.x.toFixed(1)} MPa</div>
                    <div style={{ color: "#ef4444" }}>ML: {d.y.toFixed(1)} MPa</div>
                    <div style={{ color: WARN }}>Error: {pctError(d.x, d.y)}%</div>
                  </div>
                );
              }} />
              <ReferenceLine segment={[{ x: 900, y: 900 }, { x: 1300, y: 1300 }]} stroke={SUCCESS} strokeDasharray="6 4" strokeWidth={1.5} />
              <Scatter data={scatterStress} fill="#ef4444">
                {scatterStress.map((_, i) => <Cell key={i} fill="#ef4444" r={7} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 11, color: MUTED, marginTop: 4 }}>Dashed line = perfect prediction</div>
        </Card>
      </div>

      {/* Error bar chart */}
      <Card>
        <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 12 }}>Percentage Error by Validation Case</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={compData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={CARD2} />
            <XAxis dataKey="case" tick={{ fill: MUTED, fontSize: 11 }} />
            <YAxis tick={{ fill: MUTED, fontSize: 11 }} label={{ value: "Error (%)", fill: MUTED, fontSize: 11, angle: -90, position: "insideLeft" }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="defError" name="Deformation Error %" fill={ACCENT} radius={[4, 4, 0, 0]} />
            <Bar dataKey="stressError" name="Stress Error %" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Full validation table */}
      <Card>
        <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 12 }}>Detailed Validation Data — {form}</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                {["Case", "Bird (m/s)", "Blade (rad/s)", "ANSYS Def (m)", "ML Def (m)", "Def Err%", "ANSYS σ (MPa)", "ML σ (MPa)", "σ Err%", "Sim Time"].map(h => (
                  <th key={h} style={{ padding: "8px 6px", textAlign: "center", color: MUTED, fontWeight: 700, borderBottom: `2px solid ${CARD2}`, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.3, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => {
                const de = pctError(d.ansysDef, d.mlDef);
                const se = pctError(d.ansysStress, d.mlStress);
                return (
                  <tr key={i} style={{ borderBottom: `1px solid ${CARD2}22`, background: i % 2 === 0 ? "transparent" : DARK + "66" }}>
                    <td style={{ padding: "8px 6px", color: TEXT, fontWeight: 700, textAlign: "center" }}>{d.case}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: TEXT }}>{d.bird}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: TEXT }}>{d.blade}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: MUTED }}>{d.ansysDef.toFixed(4)}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: ACCENT }}>{d.mlDef.toFixed(4)}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontWeight: 700, color: parseFloat(de) < 10 ? SUCCESS : WARN }}>{de}%</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: MUTED }}>{d.ansysStress.toFixed(1)}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", color: "#ef4444" }}>{d.mlStress.toFixed(1)}</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", fontWeight: 700, color: parseFloat(se) < 10 ? SUCCESS : WARN }}>{se}%</td>
                    <td style={{ padding: "8px 6px", textAlign: "center", color: MUTED }}>{d.time} min</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ──────────────────────────────────────────
// MAIN APP
// ──────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("perf");

  return (
    <div style={{ minHeight: "100vh", background: SURFACE, color: TEXT, fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace", padding: 0 }}>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a2744 100%)`, borderBottom: `1px solid ${CARD2}`, padding: "24px 28px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg, ${ACCENT}, #6366f1)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
            🛩️
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.5, color: "#fff" }}>
              Bird Strike ML Dashboard
            </h1>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 2, letterSpacing: 0.3 }}>
              Physics-Informed Surrogate Modeling — SPH vs Lagrangian
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
          <Tab active={tab === "perf"} onClick={() => setTab("perf")}>📊 ML Performance</Tab>
          <Tab active={tab === "valid"} onClick={() => setTab("valid")}>🎯 Validation Explorer</Tab>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "24px 28px", maxWidth: 1200, margin: "0 auto" }}>
        {tab === "perf" ? <PerformanceTab /> : <ValidationTab />}
      </div>
    </div>
  );
}

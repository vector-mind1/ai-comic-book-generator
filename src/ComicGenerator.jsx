import { useState } from "react";

const DUMMY_PROJECTS = [
  { id: 1, name: "Space Rangers", title: "Beyond the Stars", author: "Alex Kim", pages: 8 },
  { id: 2, name: "Dragon Quest", title: "Fire & Ice", author: "Jordan Lee", pages: 6 },
];

const KDP_DEFAULTS = {
  "6x9":    { marginTop: 0.75, marginBottom: 0.75, marginInside: 0.875, marginOutside: 0.5, safeArea: 0.125, bleedSize: 0.125 },
  "7x10":   { marginTop: 0.75, marginBottom: 0.75, marginInside: 0.875, marginOutside: 0.5, safeArea: 0.125, bleedSize: 0.125 },
  "8.5x11": { marginTop: 1.0,  marginBottom: 1.0,  marginInside: 1.0,   marginOutside: 0.75, safeArea: 0.125, bleedSize: 0.125 },
  "custom": { marginTop: 0.75, marginBottom: 0.75, marginInside: 0.875, marginOutside: 0.5, safeArea: 0.125, bleedSize: 0.125 },
};

const BOOK_SIZES = [
  { label: "6 × 9 inches", value: "6x9", w: 6, h: 9 },
  { label: "7 × 10 inches", value: "7x10", w: 7, h: 10 },
  { label: "8.5 × 11 inches", value: "8.5x11", w: 8.5, h: 11 },
  { label: "Custom", value: "custom", w: null, h: null },
];

const DUMMY_OUTLINE = (form) => [
  { chapter: "Cover", description: `"${form.bookTitle}" — a comic by ${form.authorName}. ${form.coverDescription}` },
  { chapter: "Acknowledgements", description: form.acknowledgements || "Special thanks to everyone who made this journey possible." },
  { chapter: "Act 1 — The Beginning", description: `We're introduced to ${form.characterDescription || "our hero"} in ${form.setting || "a vibrant world"}. ${form.storyIdea ? form.storyIdea.slice(0, 80) + "..." : "The adventure begins."}` },
  { chapter: "Act 2 — Rising Tension", description: `Conflict escalates as our hero faces an unexpected challenge. Alliances are tested and secrets are revealed.` },
  { chapter: "Act 3 — The Climax", description: `The ultimate showdown. Our hero must use every skill and ally to overcome the greatest obstacle yet.` },
  { chapter: "Act 4 — Resolution", description: `Peace returns. The hero reflects on the journey and looks toward a hopeful future.` },
];

const DUMMY_PAGES = (form) => {
  const total = Math.max(3, parseInt(form.pages) || 5);
  const pages = [
    { id: 1, label: "Cover", type: "cover", content: { title: form.bookTitle || "My Comic", author: form.authorName || "Unknown", desc: form.coverDescription || "An epic adventure awaits." } },
    { id: 2, label: "Acknowledgements", type: "ack", content: { text: form.acknowledgements || "Special thanks to everyone who supported this project." } },
  ];
  for (let i = 3; i <= total; i++) {
    pages.push({ id: i, label: `Page ${i}`, type: "story", content: { panel: i - 2, text: i === 3 ? `${form.characterDescription || "Our hero"} stands at the edge of ${form.setting || "an unknown world"}, ready for adventure.` : i === 4 ? `The plot thickens as a mysterious stranger appears with a cryptic message.` : `Panel ${i - 2}: The story continues, pulling the reader deeper into the world.` } });
  }
  return pages;
};

const defaultFormat = {
  bookSize: "6x9",
  customWidth: "",
  customHeight: "",
  bleed: "yes",
  publishingTarget: "KDP Print",
  orientation: "Portrait",
  readingDirection: "Left to Right",
};

const defaultForm = {
  name: "", storyIdea: "", characterDescription: "", setting: "",
  bookTitle: "", authorName: "", coverDescription: "", acknowledgements: "", pages: "6",
  format: defaultFormat,
};

const s = {
  wrap: { fontFamily: "var(--font-sans)", maxWidth: 760, margin: "0 auto", padding: "2rem 1rem", color: "var(--color-text-primary)" },
  header: { display: "flex", alignItems: "center", gap: 12, marginBottom: "2rem" },
  logo: { width: 38, height: 38, background: "#534AB7", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 500, fontSize: 18 },
  btn: { padding: "9px 20px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "transparent", cursor: "pointer", fontSize: 14, color: "var(--color-text-primary)" },
  btnPrimary: { padding: "9px 20px", border: "none", borderRadius: "var(--border-radius-md)", background: "#534AB7", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 500 },
  btnSm: { padding: "6px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "transparent", cursor: "pointer", fontSize: 13, color: "var(--color-text-primary)" },
  card: { background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" },
  input: { width: "100%", padding: "8px 12px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 14, boxSizing: "border-box" },
  label: { display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 6 },
  field: { marginBottom: "1.25rem" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" },
  sectionTitle: { fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "1rem", paddingBottom: 8, borderBottom: "0.5px solid var(--color-border-tertiary)" },
  divider: { borderTop: "0.5px solid var(--color-border-tertiary)", margin: "1.5rem 0" },
};

function ToggleGroup({ options, value, onChange, cols = 2 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
      {options.map(opt => {
        const active = value === opt.value;
        return (
          <button key={opt.value} onClick={() => onChange(opt.value)} style={{ padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: active ? "1.5px solid #534AB7" : "0.5px solid var(--color-border-secondary)", background: active ? "#EEEDFE" : "var(--color-background-primary)", color: active ? "#3C3489" : "var(--color-text-primary)", cursor: "pointer", fontSize: 13, fontWeight: active ? 500 : 400, textAlign: "left" }}>
            {opt.label}
            {opt.note && <div style={{ fontSize: 11, color: active ? "#534AB7" : "var(--color-text-secondary)", marginTop: 2 }}>{opt.note}</div>}
          </button>
        );
      })}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [form, setForm] = useState(defaultForm);
  const [outline, setOutline] = useState([]);
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [projects, setProjects] = useState(DUMMY_PROJECTS);
  const [editingOutline, setEditingOutline] = useState(false);
  const [editableOutline, setEditableOutline] = useState([]);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setFormat = (k, v) => {
    setForm(f => {
      const newFmt = { ...f.format, [k]: v };
      if (k === "publishingTarget" && v === "KDP Print") {
        const sizeKey = newFmt.bookSize;
        newFmt._kdpDefaults = KDP_DEFAULTS[sizeKey] || KDP_DEFAULTS["custom"];
      }
      if (k === "bookSize" && form.format.publishingTarget === "KDP Print") {
        newFmt._kdpDefaults = KDP_DEFAULTS[v] || KDP_DEFAULTS["custom"];
      }
      return { ...f, format: newFmt };
    });
  };

  const generateOutline = () => { setOutline(DUMMY_OUTLINE(form)); setScreen("outline"); };

  const approveComic = () => {
    const pg = DUMMY_PAGES(form);
    setPages(pg);
    setSelectedPage(pg[0]);
    setProjects(p => [...p, { id: Date.now(), name: form.name || "Untitled", title: form.bookTitle || "My Comic", author: form.authorName || "Unknown", pages: parseInt(form.pages) || 5 }]);
    setScreen("viewer");
  };

  const startEdit = () => { setEditableOutline(outline.map(o => ({ ...o }))); setEditingOutline(true); };
  const saveEdit = () => { setOutline(editableOutline); setEditingOutline(false); };

  const Header = ({ back, backLabel }) => (
    <div style={s.header}>
      <div style={s.logo}>C</div>
      <span style={{ fontSize: 20, fontWeight: 500 }}>Comic Book Generator</span>
      <div style={{ flex: 1 }} />
      {back && <button style={s.btn} onClick={() => setScreen(back)}>{backLabel || "← Back"}</button>}
    </div>
  );

  const fmt = form.format;
  const selectedSize = BOOK_SIZES.find(b => b.value === fmt.bookSize);

  if (screen === "home") return (
    <div style={s.wrap}>
      <Header />
      <div style={{ textAlign: "center", padding: "3rem 0 2rem" }}>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 8, letterSpacing: 1 }}>CREATE · DESIGN · PUBLISH</div>
        <h1 style={{ fontSize: 32, fontWeight: 500, margin: "0 0 0.75rem" }}>Your comic, your story</h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: 16, margin: "0 0 2.5rem" }}>Turn your ideas into fully outlined comic books in minutes.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button style={s.btnPrimary} onClick={() => { setForm(defaultForm); setScreen("create"); }}>+ Create new project</button>
          <button style={s.btn} onClick={() => setScreen("projects")}>My projects</button>
        </div>
      </div>
    </div>
  );

  if (screen === "projects") return (
    <div style={s.wrap}>
      <Header back="home" backLabel="← Home" />
      <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: "1.5rem" }}>My projects</h2>
      {projects.length === 0 && <p style={{ color: "var(--color-text-secondary)" }}>No projects yet. Create your first one!</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {projects.map(p => (
          <div key={p.id} style={{ ...s.card, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 44, height: 56, background: "#EEEDFE", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>📖</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500, fontSize: 15 }}>{p.title}</div>
              <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{p.name} · by {p.author} · {p.pages} pages</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "1.5rem" }}>
        <button style={s.btnPrimary} onClick={() => { setForm(defaultForm); setScreen("create"); }}>+ New project</button>
      </div>
    </div>
  );

  if (screen === "create") return (
    <div style={s.wrap}>
      <Header back="home" backLabel="← Home" />
      <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Create new project</h2>
      <p style={{ color: "var(--color-text-secondary)", fontSize: 14, marginBottom: "1.75rem" }}>Fill in the details below to generate your comic outline.</p>
      <div style={s.card}>

        {/* ── Story Details ── */}
        <div style={s.sectionTitle}>Story details</div>
        <div style={s.grid2}>
          <div style={s.field}>
            <label style={s.label}>Project name</label>
            <input style={s.input} value={form.name} onChange={e => setField("name", e.target.value)} placeholder="e.g. Space Rangers" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Book title</label>
            <input style={s.input} value={form.bookTitle} onChange={e => setField("bookTitle", e.target.value)} placeholder="e.g. Beyond the Stars" />
          </div>
        </div>
        <div style={s.grid2}>
          <div style={s.field}>
            <label style={s.label}>Author name</label>
            <input style={s.input} value={form.authorName} onChange={e => setField("authorName", e.target.value)} placeholder="e.g. Alex Kim" />
          </div>
          <div style={s.field}>
            <label style={s.label}>Number of pages</label>
            <input style={s.input} type="number" min={3} max={30} value={form.pages} onChange={e => setField("pages", e.target.value)} placeholder="e.g. 8" />
          </div>
        </div>
        <div style={s.field}>
          <label style={s.label}>Story idea</label>
          <textarea style={{ ...s.input, height: 80, resize: "vertical" }} value={form.storyIdea} onChange={e => setField("storyIdea", e.target.value)} placeholder="Briefly describe your story..." />
        </div>
        <div style={s.field}>
          <label style={s.label}>Character description</label>
          <input style={s.input} value={form.characterDescription} onChange={e => setField("characterDescription", e.target.value)} placeholder="Who is the main character?" />
        </div>
        <div style={s.field}>
          <label style={s.label}>Setting / environment</label>
          <input style={s.input} value={form.setting} onChange={e => setField("setting", e.target.value)} placeholder="Where does the story take place?" />
        </div>
        <div style={s.field}>
          <label style={s.label}>Cover page description</label>
          <input style={s.input} value={form.coverDescription} onChange={e => setField("coverDescription", e.target.value)} placeholder="Describe what the cover should look like" />
        </div>
        <div style={s.field}>
          <label style={s.label}>Acknowledgements</label>
          <textarea style={{ ...s.input, height: 64, resize: "vertical" }} value={form.acknowledgements} onChange={e => setField("acknowledgements", e.target.value)} placeholder="Thank you notes, dedications..." />
        </div>

        <div style={s.divider} />

        {/* ── Book Format ── */}
        <div style={s.sectionTitle}>Book format</div>

        <div style={s.field}>
          <label style={s.label}>Book size</label>
          <ToggleGroup cols={2} value={fmt.bookSize} onChange={v => setFormat("bookSize", v)} options={[
            { label: "6 × 9 inches", value: "6x9", note: "Standard trade" },
            { label: "7 × 10 inches", value: "7x10", note: "Larger format" },
            { label: "8.5 × 11 inches", value: "8.5x11", note: "US Letter" },
            { label: "Custom", value: "custom", note: "Enter dimensions" },
          ]} />
          {fmt.bookSize === "custom" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
              <div>
                <label style={{ ...s.label, marginBottom: 4 }}>Width (inches)</label>
                <input style={s.input} type="number" step="0.25" min="1" value={fmt.customWidth} onChange={e => setFormat("customWidth", e.target.value)} placeholder="e.g. 5.5" />
              </div>
              <div>
                <label style={{ ...s.label, marginBottom: 4 }}>Height (inches)</label>
                <input style={s.input} type="number" step="0.25" min="1" value={fmt.customHeight} onChange={e => setFormat("customHeight", e.target.value)} placeholder="e.g. 8.5" />
              </div>
            </div>
          )}
        </div>

        <div style={s.grid2}>
          <div style={s.field}>
            <label style={s.label}>Bleed</label>
            <ToggleGroup cols={2} value={fmt.bleed} onChange={v => setFormat("bleed", v)} options={[
              { label: "Yes", value: "yes", note: "0.125\" bleed" },
              { label: "No", value: "no", note: "No bleed" },
            ]} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Orientation</label>
            <ToggleGroup cols={2} value={fmt.orientation} onChange={v => setFormat("orientation", v)} options={[
              { label: "Portrait", value: "Portrait" },
              { label: "Landscape", value: "Landscape" },
            ]} />
          </div>
        </div>

        <div style={s.field}>
          <label style={s.label}>Publishing target</label>
          <ToggleGroup cols={3} value={fmt.publishingTarget} onChange={v => setFormat("publishingTarget", v)} options={[
            { label: "KDP Print", value: "KDP Print", note: "Print on demand" },
            { label: "Digital PDF", value: "Digital PDF", note: "Screen optimised" },
            { label: "Both", value: "Both", note: "All formats" },
          ]} />
          {(fmt.publishingTarget === "KDP Print" || fmt.publishingTarget === "Both") && (
            <div style={{ marginTop: 10, padding: "10px 14px", background: "#EEEDFE", borderRadius: "var(--border-radius-md)", fontSize: 13, color: "#3C3489", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{ fontSize: 16 }}>ℹ️</span>
              <span>KDP-friendly margins and safe areas will be applied automatically based on your selected size ({selectedSize?.label || "custom"}).</span>
            </div>
          )}
        </div>

        <div style={s.field}>
          <label style={s.label}>Reading direction</label>
          <ToggleGroup cols={2} value={fmt.readingDirection} onChange={v => setFormat("readingDirection", v)} options={[
            { label: "Left to Right", value: "Left to Right", note: "Western style" },
            { label: "Right to Left", value: "Right to Left (Manga)", note: "Manga style" },
          ]} />
        </div>

        <div style={{ textAlign: "right", marginTop: 8 }}>
          <button style={s.btnPrimary} onClick={generateOutline}>Generate outline →</button>
        </div>
      </div>
    </div>
  );

  if (screen === "outline") return (
    <div style={s.wrap}>
      <Header back="create" backLabel="← Edit form" />
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.5rem" }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Story outline</h2>
          <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: "4px 0 0" }}>{form.bookTitle || "Untitled"} · {form.pages} pages · {form.format.bookSize === "custom" ? `${form.format.customWidth || "?"}×${form.format.customHeight || "?"} in` : BOOK_SIZES.find(b=>b.value===form.format.bookSize)?.label} · {form.format.publishingTarget}</p>
        </div>
        <div style={{ flex: 1 }} />
        {!editingOutline && <>
          <button style={s.btnSm} onClick={startEdit}>Edit outline</button>
          <button style={s.btnSm} onClick={() => setOutline(DUMMY_OUTLINE(form))}>Regenerate</button>
          <button style={s.btnPrimary} onClick={approveComic}>Approve & generate →</button>
        </>}
        {editingOutline && <>
          <button style={s.btnSm} onClick={() => setEditingOutline(false)}>Cancel</button>
          <button style={s.btnPrimary} onClick={saveEdit}>Save changes</button>
        </>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {(editingOutline ? editableOutline : outline).map((item, i) => (
          <div key={i} style={{ ...s.card, display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ minWidth: 28, height: 28, borderRadius: "50%", background: "#EEEDFE", color: "#3C3489", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 500, marginTop: 2 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 4 }}>{item.chapter}</div>
              {editingOutline
                ? <textarea style={{ ...s.input, height: 72, resize: "vertical" }} value={editableOutline[i].description} onChange={e => { const o = [...editableOutline]; o[i] = { ...o[i], description: e.target.value }; setEditableOutline(o); }} />
                : <div style={{ fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{item.description}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (screen === "viewer") return (
    <div style={{ ...s.wrap, maxWidth: 900 }}>
      <Header back="outline" backLabel="← Outline" />
      <div style={{ display: "flex", gap: 20, minHeight: 520 }}>
        <div style={{ width: 200, flexShrink: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 12 }}>Pages</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pages.map(p => (
              <button key={p.id} onClick={() => setSelectedPage(p)} style={{ textAlign: "left", padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: selectedPage?.id === p.id ? "1.5px solid #534AB7" : "0.5px solid var(--color-border-tertiary)", background: selectedPage?.id === p.id ? "#EEEDFE" : "var(--color-background-primary)", color: selectedPage?.id === p.id ? "#3C3489" : "var(--color-text-primary)", cursor: "pointer", fontSize: 14, fontWeight: selectedPage?.id === p.id ? 500 : 400 }}>
                <div style={{ fontSize: 11, color: selectedPage?.id === p.id ? "#534AB7" : "var(--color-text-secondary)", marginBottom: 1 }}>Page {p.id}</div>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          {selectedPage ? (
            <div style={{ ...s.card, minHeight: 460 }}>
              {selectedPage.type === "cover" && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, textAlign: "center", padding: "2rem" }}>
                  <div style={{ width: 80, height: 80, background: "#534AB7", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: "1.5rem" }}>📖</div>
                  <h1 style={{ fontSize: 28, fontWeight: 500, margin: "0 0 0.5rem" }}>{selectedPage.content.title}</h1>
                  <div style={{ fontSize: 15, color: "var(--color-text-secondary)", marginBottom: "1.5rem" }}>by {selectedPage.content.author}</div>
                  <div style={{ fontSize: 14, color: "var(--color-text-secondary)", maxWidth: 340, lineHeight: 1.7, padding: "1rem", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)" }}>{selectedPage.content.desc}</div>
                </div>
              )}
              {selectedPage.type === "ack" && (
                <div style={{ padding: "2rem" }}>
                  <h2 style={{ fontSize: 22, fontWeight: 500, marginBottom: "1.5rem" }}>Acknowledgements</h2>
                  <p style={{ fontSize: 15, color: "var(--color-text-secondary)", lineHeight: 1.8 }}>{selectedPage.content.text}</p>
                </div>
              )}
              {selectedPage.type === "story" && (
                <div style={{ padding: "1.5rem" }}>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 12 }}>Panel {selectedPage.content.panel}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                    {[1,2].map(n => (
                      <div key={n} style={{ height: 130, background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Panel {(selectedPage.content.panel-1)*4+n}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: "1rem" }}>
                    {[3,4].map(n => (
                      <div key={n} style={{ height: 130, background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Panel {(selectedPage.content.panel-1)*4+n}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "12px 16px", fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.7, borderLeft: "3px solid #534AB7" }}>
                    {selectedPage.content.text}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ ...s.card, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 460, color: "var(--color-text-secondary)" }}>Select a page to preview</div>
          )}
        </div>
      </div>
    </div>
  );
}
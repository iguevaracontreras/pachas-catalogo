import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "./supabase";

const ACCENT = "#F97316";
const DARK = "#0F0F0F";
const SURFACE = "#1A1A1A";
const BORDER = "#2A2A2A";
const MUTED = "#555";
const TEXT = "#E8E8E8";
const SUBTEXT = "#888";
const GREEN = "#22c55e";
const RED = "#ef4444";

const styles = {
  app: { minHeight: "100vh", background: DARK, color: TEXT, fontFamily: "'DM Mono', 'Courier New', monospace" },
  header: { borderBottom: `1px solid ${BORDER}`, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, background: DARK },
  logo: { fontSize: 17, fontWeight: 700, letterSpacing: "0.08em", color: ACCENT, textTransform: "uppercase" },
  logoSub: { fontSize: 10, color: MUTED, letterSpacing: "0.2em", textTransform: "uppercase", marginTop: 1 },
  headerBtns: { display: "flex", gap: 8 },
  addBtn: { background: ACCENT, color: "#fff", border: "none", borderRadius: 6, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit" },
  scanBtn: { background: "transparent", color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: 6, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit" },
  toolbar: { padding: "12px 18px", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", borderBottom: `1px solid ${BORDER}` },
  searchInput: { background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 6, color: TEXT, padding: "8px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", flex: 1, minWidth: 140 },
  filterChip: { border: `1px solid ${BORDER}`, borderRadius: 20, padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.05em", whiteSpace: "nowrap" },
  countBadge: { fontSize: 11, color: SUBTEXT, marginLeft: "auto", letterSpacing: "0.05em" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: 10, padding: "14px 18px" },
  card: { background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden", cursor: "pointer", transition: "border-color 0.15s, transform 0.15s", position: "relative" },
  cardImg: { width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block", background: "#111" },
  cardNoImg: { width: "100%", aspectRatio: "4/3", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: MUTED },
  cardBody: { padding: "7px 9px" },
  cardRef: { fontSize: 12, fontWeight: 700, color: TEXT, letterSpacing: "0.05em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  cardCables: { fontSize: 11, color: ACCENT, marginTop: 2, letterSpacing: "0.08em" },
  badge: { position: "absolute", top: 6, right: 6, background: ACCENT, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 4, padding: "2px 5px" },
  empty: { textAlign: "center", padding: "60px 20px", color: SUBTEXT },
  emptyIcon: { fontSize: 44, marginBottom: 10 },
  emptyText: { fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-line" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
  modal: { background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 10, width: "100%", maxWidth: 420, maxHeight: "92vh", overflowY: "auto" },
  modalHeader: { padding: "13px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" },
  modalTitle: { fontSize: 13, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" },
  closeBtn: { background: "none", border: "none", color: SUBTEXT, fontSize: 20, cursor: "pointer", lineHeight: 1, padding: 0, fontFamily: "inherit" },
  modalBody: { padding: 16 },
  label: { fontSize: 11, color: SUBTEXT, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6, display: "block" },
  input: { width: "100%", background: DARK, border: `1px solid ${BORDER}`, borderRadius: 6, color: TEXT, padding: "9px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box", marginBottom: 14 },
  imgUploadArea: { border: `2px dashed ${BORDER}`, borderRadius: 8, padding: "18px", textAlign: "center", cursor: "pointer", marginBottom: 14, fontSize: 12, color: SUBTEXT },
  imgPreview: { width: "100%", borderRadius: 6, marginBottom: 10, display: "block", maxHeight: 200, objectFit: "contain", background: "#111" },
  saveBtn: { width: "100%", background: ACCENT, color: "#fff", border: "none", borderRadius: 6, padding: "11px", fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit", marginBottom: 8 },
  deleteBtn: { width: "100%", background: "none", color: RED, border: `1px solid ${RED}`, borderRadius: 6, padding: "9px", fontSize: 12, cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit" },
  detailImg: { width: "100%", maxHeight: 240, objectFit: "contain", background: "#111", display: "block", borderBottom: `1px solid ${BORDER}` },
  detailBody: { padding: 16 },
  detailRef: { fontSize: 22, fontWeight: 700, letterSpacing: "0.05em", marginBottom: 4 },
  detailCables: { fontSize: 14, color: ACCENT, letterSpacing: "0.1em", marginBottom: 10 },
  detailDesc: { fontSize: 13, color: SUBTEXT, lineHeight: 1.6 },
  detailActions: { display: "flex", gap: 8, padding: "0 16px 16px" },
  actionBtn: { flex: 1, background: "none", border: `1px solid ${BORDER}`, color: TEXT, borderRadius: 6, padding: "9px", fontSize: 12, cursor: "pointer", letterSpacing: "0.05em", fontFamily: "inherit", textTransform: "uppercase" },
  toast: { position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "10px 18px", fontSize: 13, color: TEXT, zIndex: 999, whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(0,0,0,0.5)" },
};

// ─── MAIN ──────────────────────────────────────────────────────────────────
export default function PachasCatalog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCables, setFilterCables] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [showScan, setShowScan] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("pachas").select("*").order("created_at", { ascending: false });
    if (!error) setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const cableOptions = [...new Set(items.map(i => i.cables).filter(Boolean))].sort((a, b) => a - b);

  const filtered = items.filter(item => {
    const matchSearch = !search || item.ref.toLowerCase().includes(search.toLowerCase()) || (item.desc || "").toLowerCase().includes(search.toLowerCase());
    const matchCables = !filterCables || item.cables === filterCables;
    return matchSearch && matchCables;
  });

  const handleSave = async (item) => {
    if (item.id) {
      const { error } = await supabase.from("pachas").update({ ref: item.ref, cables: item.cables, desc: item.desc, img_url: item.img_url }).eq("id", item.id);
      if (!error) { showToast("✅ Pacha actualizada"); fetchItems(); }
    } else {
      const { error } = await supabase.from("pachas").insert([{ ref: item.ref, cables: item.cables, desc: item.desc, img_url: item.img_url }]);
      if (!error) { showToast("✅ Pacha agregada"); fetchItems(); }
    }
    setShowAdd(false); setEditItem(null);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("pachas").delete().eq("id", id);
    if (!error) { showToast("🗑️ Pacha eliminada"); fetchItems(); }
    setEditItem(null); setDetailItem(null);
  };

  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />

      <div style={styles.header}>
        <div><div style={styles.logo}>Pachas</div><div style={styles.logoSub}>Catálogo de repuestos</div></div>
        <div style={styles.headerBtns}>
          <button style={styles.scanBtn} onClick={() => setShowScan(true)}>🔍 Reconocer</button>
          <button style={styles.addBtn} onClick={() => setShowAdd(true)}>+ Agregar</button>
        </div>
      </div>

      <div style={styles.toolbar}>
        <input style={styles.searchInput} placeholder="Buscar referencia..." value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <FilterChip label="Todos" active={!filterCables} onClick={() => setFilterCables(null)} />
          {cableOptions.map(c => <FilterChip key={c} label={`${c} cab.`} active={filterCables === c} onClick={() => setFilterCables(c === filterCables ? null : c)} />)}
        </div>
        <span style={styles.countBadge}>{filtered.length} ref.</span>
      </div>

      {loading ? (
        <div style={styles.empty}><div style={styles.emptyIcon}>⏳</div><div style={{ color: SUBTEXT, fontSize: 13 }}>Cargando inventario...</div></div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>{items.length === 0 ? "🔌" : "🔍"}</div>
          <div style={styles.emptyText}>{items.length === 0 ? "Aún no hay pachas.\nToca \"+  Agregar\" para empezar." : "Sin resultados."}</div>
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map(item => <PachaCard key={item.id} item={item} onClick={() => setDetailItem(item)} />)}
        </div>
      )}

      {(showAdd || editItem) && <PachaFormModal item={editItem} onSave={handleSave} onDelete={editItem ? () => handleDelete(editItem.id) : null} onClose={() => { setShowAdd(false); setEditItem(null); }} />}
      {detailItem && <DetailModal item={detailItem} onClose={() => setDetailItem(null)} onEdit={() => { setEditItem(detailItem); setDetailItem(null); }} />}
      {showScan && <ScanModal items={items} onClose={() => setShowScan(false)} onSelectResult={(item) => { setShowScan(false); setDetailItem(item); }} />}
      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button style={{ ...styles.filterChip, background: active ? ACCENT : "transparent", color: active ? "#fff" : SUBTEXT, borderColor: active ? ACCENT : BORDER }} onClick={onClick}>
      {label}
    </button>
  );
}

function PachaCard({ item, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <div style={{ ...styles.card, borderColor: hover ? ACCENT : BORDER, transform: hover ? "translateY(-2px)" : "none" }} onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {item.cables && <div style={styles.badge}>{item.cables}c</div>}
      {item.img_url ? <img src={item.img_url} alt={item.ref} style={styles.cardImg} /> : <div style={styles.cardNoImg}>🔌</div>}
      <div style={styles.cardBody}>
        <div style={styles.cardRef}>{item.ref}</div>
        {item.cables && <div style={styles.cardCables}>{item.cables} cables</div>}
      </div>
    </div>
  );
}

// ─── FORM MODAL ────────────────────────────────────────────────────────────
function PachaFormModal({ item, onSave, onDelete, onClose }) {
  const [ref, setRef] = useState(item?.ref || "");
  const [cables, setCables] = useState(item?.cables || "");
  const [desc, setDesc] = useState(item?.desc || "");
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(item?.img_url || null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const handleImg = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setImgFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImgPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const valid = ref.trim() && cables;

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    let img_url = item?.img_url || null;

    if (imgFile) {
      const ext = imgFile.name.split(".").pop();
      const filename = `${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("pachas-fotos").upload(filename, imgFile, { upsert: true });
      if (!uploadError) {
        const { data } = supabase.storage.from("pachas-fotos").getPublicUrl(filename);
        img_url = data.publicUrl;
      }
    }

    await onSave({ id: item?.id, ref: ref.trim(), cables: Number(cables), desc, img_url });
    setSaving(false);
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>{item ? "Editar pacha" : "Nueva pacha"}</span>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <div style={styles.modalBody}>
          <label style={styles.label}>Referencia *</label>
          <input style={styles.input} placeholder="Ej: PAC-1042" value={ref} onChange={e => setRef(e.target.value)} />
          <label style={styles.label}>Número de cables *</label>
          <input style={styles.input} type="number" placeholder="Ej: 8" value={cables} onChange={e => setCables(e.target.value)} />
          <label style={styles.label}>Descripción (opcional)</label>
          <input style={styles.input} placeholder="Notas adicionales..." value={desc} onChange={e => setDesc(e.target.value)} />
          <label style={styles.label}>Foto</label>
          {imgPreview ? (
            <div style={{ marginBottom: 14 }}>
              <img src={imgPreview} alt="" style={styles.imgPreview} />
              <button style={{ ...styles.actionBtn, width: "100%", flex: "none" }} onClick={() => { setImgPreview(null); setImgFile(null); }}>Cambiar foto</button>
            </div>
          ) : (
            <div style={styles.imgUploadArea} onClick={() => fileRef.current.click()}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>📷</div>
              <div>Toca para tomar o subir foto</div>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleImg} />
            </div>
          )}
          <button style={{ ...styles.saveBtn, opacity: (valid && !saving) ? 1 : 0.5, cursor: valid ? "pointer" : "not-allowed" }} onClick={handleSave} disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </button>
          {onDelete && <button style={styles.deleteBtn} onClick={onDelete}>Eliminar pacha</button>}
        </div>
      </div>
    </div>
  );
}

// ─── DETAIL MODAL ──────────────────────────────────────────────────────────
function DetailModal({ item, onClose, onEdit }) {
  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={{ ...styles.modal, maxWidth: 380 }} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>Detalle</span>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        {item.img_url ? <img src={item.img_url} alt={item.ref} style={styles.detailImg} /> : <div style={{ ...styles.cardNoImg, height: 180, borderBottom: `1px solid ${BORDER}` }}>🔌</div>}
        <div style={styles.detailBody}>
          <div style={styles.detailRef}>{item.ref}</div>
          {item.cables && <div style={styles.detailCables}>{item.cables} cables</div>}
          {item.desc && <div style={styles.detailDesc}>{item.desc}</div>}
        </div>
        <div style={styles.detailActions}>
          <button style={styles.actionBtn} onClick={onEdit}>✏️ Editar</button>
          <button style={{ ...styles.actionBtn, color: ACCENT, borderColor: ACCENT }} onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

// ─── SCAN MODAL ────────────────────────────────────────────────────────────
function ScanModal({ items, onClose, onSelectResult }) {
  const [photo, setPhoto] = useState(null);
  const [photoBase64, setPhotoBase64] = useState(null);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [aiMessage, setAiMessage] = useState("");
  const fileRef = useRef();

  const handlePhoto = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setPhoto(ev.target.result);
      setPhotoBase64(ev.target.result.split(",")[1]);
      setStatus("idle"); setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!photoBase64) return;
    if (items.length === 0) { setStatus("error"); setAiMessage("No hay pachas en el inventario todavía."); return; }
    setStatus("analyzing"); setResult(null); setAiMessage("");

    const inventoryText = items.map(i => `- Ref: ${i.ref} | Cables: ${i.cables}${i.desc ? ` | Desc: ${i.desc}` : ""}`).join("\n");
    const withImgs = items.filter(i => i.img_url).slice(0, 6);

    const contentBlocks = [
      {
        type: "text",
        text: `Eres un experto en identificar conectores eléctricos automotrices (pachas/conectores).

Inventario disponible (${items.length} referencias):
${inventoryText}

Analiza la foto de la pacha desconocida y responde SOLO con JSON puro sin markdown:
{"found": true/false, "ref": "referencia o null", "cables": número_o_null, "confidence": "alta/media/baja", "description": "descripción breve de la pacha fotografiada", "reason": "explicación breve"}`
      },
      { type: "image", source: { type: "base64", media_type: "image/jpeg", data: photoBase64 } }
    ];

    if (withImgs.length > 0) {
      contentBlocks.push({ type: "text", text: "Fotos de referencia del inventario para comparación visual:" });
      for (const invItem of withImgs) {
        try {
          const resp = await fetch(invItem.img_url);
          const blob = await resp.blob();
          const b64 = await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result.split(",")[1]); r.readAsDataURL(blob); });
          contentBlocks.push({ type: "text", text: `[${invItem.ref} - ${invItem.cables} cables]` });
          contentBlocks.push({ type: "image", source: { type: "base64", media_type: blob.type || "image/jpeg", data: b64 } });
        } catch { /* skip if can't fetch */ }
      }
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: contentBlocks }] })
      });
      const data = await response.json();
      const text = data.content?.find(b => b.type === "text")?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

      if (parsed.found) {
        const match = items.find(i => i.ref === parsed.ref);
        setResult({ ...parsed, item: match || null });
        setStatus("found");
      } else {
        setResult(parsed);
        setStatus("notfound");
      }
      setAiMessage(parsed.reason || "");
    } catch {
      setStatus("error");
      setAiMessage("Error al analizar. Intenta de nuevo.");
    }
  };

  const confidenceColor = c => c === "alta" ? GREEN : c === "media" ? ACCENT : RED;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={{ ...styles.modal, maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>🔍 Reconocer pacha</span>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <div style={styles.modalBody}>
          {photo ? (
            <div style={{ marginBottom: 14 }}>
              <img src={photo} alt="pacha" style={{ ...styles.imgPreview, maxHeight: 220 }} />
              <button style={{ ...styles.actionBtn, width: "100%", flex: "none", marginBottom: 8 }} onClick={() => { setPhoto(null); setStatus("idle"); setResult(null); }}>Cambiar foto</button>
            </div>
          ) : (
            <div style={{ ...styles.imgUploadArea, padding: "28px 18px" }} onClick={() => fileRef.current.click()}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📷</div>
              <div style={{ fontSize: 13, color: TEXT, marginBottom: 4 }}>Toma o sube foto de la pacha</div>
              <div style={{ fontSize: 11, color: SUBTEXT }}>La IA la comparará con el inventario</div>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handlePhoto} />
            </div>
          )}

          {photo && status !== "analyzing" && (
            <button style={{ ...styles.saveBtn, marginBottom: 14 }} onClick={analyze}>✨ Analizar con IA</button>
          )}

          {status === "analyzing" && (
            <div style={{ textAlign: "center", padding: "20px 0", color: SUBTEXT, fontSize: 13 }}>
              <AnalyzingSpinner />
              <div style={{ marginTop: 10 }}>Analizando pacha...</div>
              <div style={{ fontSize: 11, marginTop: 4, color: MUTED }}>Comparando con {items.length} referencias</div>
            </div>
          )}

          {status === "found" && result && (
            <div style={{ border: `1px solid ${GREEN}`, borderRadius: 8, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ background: `${GREEN}22`, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
                <span>✅</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: GREEN }}>¡Pacha encontrada!</span>
                <span style={{ marginLeft: "auto", fontSize: 10, color: confidenceColor(result.confidence), border: `1px solid ${confidenceColor(result.confidence)}`, borderRadius: 4, padding: "2px 6px" }}>{result.confidence}</span>
              </div>
              {result.item?.img_url && <img src={result.item.img_url} alt={result.ref} style={{ width: "100%", maxHeight: 150, objectFit: "contain", background: "#111", display: "block" }} />}
              <div style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 2 }}>{result.ref}</div>
                {result.cables && <div style={{ fontSize: 13, color: ACCENT, marginBottom: 6 }}>{result.cables} cables</div>}
                {result.description && <div style={{ fontSize: 12, color: SUBTEXT, marginBottom: 6, lineHeight: 1.5 }}>{result.description}</div>}
                <div style={{ fontSize: 11, color: MUTED, fontStyle: "italic", lineHeight: 1.4 }}>{aiMessage}</div>
              </div>
              {result.item && (
                <div style={{ padding: "0 14px 12px" }}>
                  <button style={{ ...styles.saveBtn, marginBottom: 0 }} onClick={() => onSelectResult(result.item)}>Ver detalle completo</button>
                </div>
              )}
            </div>
          )}

          {status === "notfound" && result && (
            <div style={{ border: `1px solid ${RED}`, borderRadius: 8, padding: "14px", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span>❌</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: RED }}>No encontrada en inventario</span>
              </div>
              {result.description && <div style={{ fontSize: 12, color: SUBTEXT, marginBottom: 6, lineHeight: 1.5 }}>{result.description}</div>}
              <div style={{ fontSize: 11, color: MUTED, fontStyle: "italic", lineHeight: 1.4 }}>{aiMessage}</div>
            </div>
          )}

          {status === "error" && (
            <div style={{ border: `1px solid ${RED}`, borderRadius: 8, padding: "14px", marginBottom: 8, fontSize: 13, color: RED }}>⚠️ {aiMessage}</div>
          )}

          <button style={{ ...styles.actionBtn, width: "100%", flex: "none", marginTop: 4 }} onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}

function AnalyzingSpinner() {
  const [frame, setFrame] = useState(0);
  useEffect(() => { const t = setInterval(() => setFrame(f => (f + 1) % 4), 400); return () => clearInterval(t); }, []);
  return <div style={{ fontSize: 32 }}>{["🔍", "🔎", "🔍", "🔎"][frame]}</div>;
}

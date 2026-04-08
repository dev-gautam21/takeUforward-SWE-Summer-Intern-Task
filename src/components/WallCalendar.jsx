import { useState, useCallback, useMemo } from "react";
import "./WallCalendar.css";

// ─── helpers ────────────────────────────────────────────────────────────────
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const MONTH_THEMES = [
  { gradient: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)", accent: "#e94560", label: "Winter Frost" },
  { gradient: "linear-gradient(135deg,#2d1b69 0%,#11998e 100%)", accent: "#f7971e", label: "Aurora" },
  { gradient: "linear-gradient(135deg,#1d4350 0%,#a43931 100%)", accent: "#f7d774", label: "Spring Bloom" },
  { gradient: "linear-gradient(135deg,#134e5e 0%,#71b280 100%)", accent: "#ffcc02", label: "Fresh Greens" },
  { gradient: "linear-gradient(135deg,#0f2027 0%,#203a43 50%,#2c5364 100%)", accent: "#f64f59", label: "Ocean Depth" },
  { gradient: "linear-gradient(135deg,#373b44 0%,#4286f4 100%)", accent: "#f9ca24", label: "Summer Sky" },
  { gradient: "linear-gradient(135deg,#fc4a1a 0%,#f7b733 100%)", accent: "#fff", label: "Midsummer" },
  { gradient: "linear-gradient(135deg,#141e30 0%,#243b55 100%)", accent: "#f093fb", label: "Late Harvest" },
  { gradient: "linear-gradient(135deg,#3a1c71 0%,#d76d77 50%,#ffaf7b 100%)", accent: "#fff", label: "Amber Dusk" },
  { gradient: "linear-gradient(135deg,#093028 0%,#237a57 100%)", accent: "#f7971e", label: "Golden Fall" },
  { gradient: "linear-gradient(135deg,#1c1c1c 0%,#434343 100%)", accent: "#c0c0c0", label: "Silver Fog" },
  { gradient: "linear-gradient(135deg,#0a0a0a 0%,#1a1a2e 100%)", accent: "#a78bfa", label: "Midnight Snow" },
];

const US_HOLIDAYS = {
  "1-1": "New Year's Day 🎆",
  "7-4": "Independence Day 🇺🇸",
  "10-31": "Halloween 🎃",
  "11-11": "Veterans Day 🎖️",
  "12-25": "Christmas 🎄",
  "12-31": "New Year's Eve 🥂",
  "2-14": "Valentine's Day ❤️",
  "3-17": "St. Patrick's Day 🍀",
};

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function isSameDay(a, b) {
  return a && b && a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isInRange(date, start, end) {
  if (!start || !end) return false;
  const t = date.getTime();
  const s = Math.min(start.getTime(), end.getTime());
  const e = Math.max(start.getTime(), end.getTime());
  return t > s && t < e;
}

function formatDate(d) {
  if (!d) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ─── Decorative SVG ──────────────────────────────────────────────────────────
function CalendarArt({ theme, month }) {
  const shapes = [
    { cx: 60, cy: 60, r: 40 },
    { cx: 160, cy: 40, r: 25 },
    { cx: 220, cy: 90, r: 50 },
    { cx: 100, cy: 130, r: 30 },
    { cx: 260, cy: 50, r: 15 },
  ];

  const monthNames = MONTHS[month];

  return (
    <div className="cal-art" style={{ background: theme.gradient }}>
      <svg
        viewBox="0 0 300 180"
        xmlns="http://www.w3.org/2000/svg"
        className="cal-art-svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="blur1">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id="blur2">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {shapes.map((s, i) => (
          <circle
            key={i}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill={theme.accent}
            opacity={0.08 + i * 0.04}
            filter="url(#blur1)"
          />
        ))}
        {/* Grid lines */}
        {[40, 80, 120, 160].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={180} stroke={theme.accent} strokeWidth="0.3" opacity="0.15" />
        ))}
        {[45, 90, 135].map((y) => (
          <line key={y} x1={0} y1={y} x2={300} y2={y} stroke={theme.accent} strokeWidth="0.3" opacity="0.15" />
        ))}
        {/* Month name big */}
        <text
          x="20"
          y="120"
          fontSize="52"
          fontFamily="Georgia, serif"
          fill={theme.accent}
          opacity="0.18"
          fontStyle="italic"
        >
          {monthNames}
        </text>
        {/* Accent ring */}
        <circle cx="270" cy="155" r="60" fill="none" stroke={theme.accent} strokeWidth="0.6" opacity="0.25" />
        <circle cx="270" cy="155" r="40" fill="none" stroke={theme.accent} strokeWidth="0.4" opacity="0.2" />
      </svg>

      <div className="cal-art-text">
        <span className="cal-art-label">{theme.label}</span>
        <h2 className="cal-art-month">{monthNames}</h2>
      </div>

      {/* Binder rings */}
      <div className="binder-rings">
        {[18, 38, 58, 78].map((pct) => (
          <div key={pct} className="ring" style={{ left: `${pct}%` }} />
        ))}
      </div>
    </div>
  );
}

// ─── Note chip ───────────────────────────────────────────────────────────────
function NoteChip({ note, onDelete }) {
  return (
    <div className="note-chip">
      <span className="note-chip-icon">📌</span>
      <span className="note-chip-text">{note}</span>
      <button className="note-chip-del" onClick={onDelete} aria-label="Delete note">×</button>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function WallCalendar() {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [notes, setNotes] = useState({});          // key: "YYYY-M-D", value: string[]
  const [monthNotes, setMonthNotes] = useState({}); // key: "YYYY-M"
  const [noteInput, setNoteInput] = useState("");
  const [monthNoteInput, setMonthNoteInput] = useState("");
  const [selecting, setSelecting] = useState("start"); // "start" | "end"
  const [flipping, setFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState("next");

  const theme = MONTH_THEMES[viewMonth];
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const monthKey = `${viewYear}-${viewMonth}`;

  // Effective end for range preview
  const effectiveEnd = endDate || (selecting === "end" ? hoverDate : null);

  // Navigate months with flip animation
  const navigate = useCallback((dir) => {
    setFlipDir(dir);
    setFlipping(true);
    setTimeout(() => {
      setViewMonth((m) => {
        const next = m + (dir === "next" ? 1 : -1);
        if (next > 11) { setViewYear((y) => y + 1); return 0; }
        if (next < 0) { setViewYear((y) => y - 1); return 11; }
        return next;
      });
      setFlipping(false);
    }, 300);
  }, []);

  const handleDayClick = useCallback((day) => {
    const clicked = new Date(viewYear, viewMonth, day);
    if (selecting === "start") {
      setStartDate(clicked);
      setEndDate(null);
      setSelecting("end");
    } else {
      if (startDate && clicked < startDate) {
        setEndDate(startDate);
        setStartDate(clicked);
      } else {
        setEndDate(clicked);
      }
      setSelecting("start");
    }
  }, [selecting, viewYear, viewMonth, startDate]);

  const addNote = useCallback(() => {
    if (!noteInput.trim()) return;
    const key = startDate
      ? `${startDate.getFullYear()}-${startDate.getMonth()}-${startDate.getDate()}`
      : `${viewYear}-${viewMonth}-general`;
    setNotes((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), noteInput.trim()],
    }));
    setNoteInput("");
  }, [noteInput, startDate, viewYear, viewMonth]);

  const addMonthNote = useCallback(() => {
    if (!monthNoteInput.trim()) return;
    setMonthNotes((prev) => ({
      ...prev,
      [monthKey]: [...(prev[monthKey] || []), monthNoteInput.trim()],
    }));
    setMonthNoteInput("");
  }, [monthNoteInput, monthKey]);

  const deleteNote = useCallback((key, idx) => {
    setNotes((prev) => {
      const arr = [...(prev[key] || [])];
      arr.splice(idx, 1);
      return { ...prev, [key]: arr };
    });
  }, []);

  const deleteMonthNote = useCallback((idx) => {
    setMonthNotes((prev) => {
      const arr = [...(prev[monthKey] || [])];
      arr.splice(idx, 1);
      return { ...prev, [monthKey]: arr };
    });
  }, [monthKey]);

  const clearSelection = () => { setStartDate(null); setEndDate(null); setSelecting("start"); };

  // Build grid cells
  const cells = useMemo(() => {
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return [...blanks, ...days];
  }, [firstDay, daysInMonth]);

  // Count days in selection
  const rangeCount = useMemo(() => {
    if (!startDate || !effectiveEnd) return 0;
    const diff = Math.abs(effectiveEnd - startDate) / (1000 * 60 * 60 * 24);
    return Math.round(diff) + 1;
  }, [startDate, effectiveEnd]);

  return (
    <div className="cal-wrapper">
      <div className={`cal-card ${flipping ? `flip-${flipDir}` : ""}`}>

        {/* ── Top art panel ── */}
        <CalendarArt theme={theme} month={viewMonth} />

        {/* ── Navigation bar ── */}
        <div className="cal-nav">
          <button className="nav-btn" onClick={() => navigate("prev")} aria-label="Previous month">‹</button>
          <div className="cal-nav-title">
            <span className="nav-month">{MONTHS[viewMonth]}</span>
            <span className="nav-year">{viewYear}</span>
          </div>
          <button className="nav-btn" onClick={() => navigate("next")} aria-label="Next month">›</button>
        </div>

        {/* ── Calendar grid ── */}
        <div className="cal-body">
          <div className="day-headers">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="day-header">{d}</div>
            ))}
          </div>

          <div className="day-grid">
            {cells.map((day, idx) => {
              if (!day) return <div key={`blank-${idx}`} className="day-cell blank" />;

              const date = new Date(viewYear, viewMonth, day);
              const holidayKey = `${viewMonth + 1}-${day}`;
              const holiday = US_HOLIDAYS[holidayKey];
              const isToday = isSameDay(date, today);
              const isStart = isSameDay(date, startDate);
              const isEnd = isSameDay(date, endDate);
              const inRange = isInRange(date, startDate, effectiveEnd);
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;

              // notes badge
              const noteKey = `${viewYear}-${viewMonth}-${day}`;
              const dayNotes = notes[noteKey] || [];

              let cls = "day-cell";
              if (isToday) cls += " today";
              if (isStart) cls += " range-start";
              if (isEnd) cls += " range-end";
              if (inRange) cls += " in-range";
              if (isWeekend) cls += " weekend";
              if (holiday) cls += " holiday";

              return (
                <div
                  key={day}
                  className={cls}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => selecting === "end" && setHoverDate(new Date(viewYear, viewMonth, day))}
                  onMouseLeave={() => setHoverDate(null)}
                  title={holiday || ""}
                  style={
                    isStart || isEnd
                      ? { "--accent": theme.accent, "--accent-bg": theme.gradient }
                      : {}
                  }
                >
                  <span className="day-num">{day}</span>
                  {holiday && <span className="holiday-dot" title={holiday} />}
                  {dayNotes.length > 0 && (
                    <span className="notes-badge">{dayNotes.length}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Selection summary ── */}
        {(startDate || endDate) && (
          <div className="selection-bar" style={{ "--theme-accent": theme.accent }}>
            <div className="sel-dates">
              <span className="sel-label">From</span>
              <strong>{formatDate(startDate)}</strong>
              {endDate && (
                <>
                  <span className="sel-arrow">→</span>
                  <span className="sel-label">To</span>
                  <strong>{formatDate(endDate)}</strong>
                  <span className="sel-count">{rangeCount}d</span>
                </>
              )}
              {!endDate && selecting === "end" && (
                <span className="sel-prompt">Pick end date…</span>
              )}
            </div>
            <button className="clear-btn" onClick={clearSelection}>✕ Clear</button>
          </div>
        )}

        {/* ── Notes panel ── */}
        <div className="notes-panel">
          <div className="notes-section">
            <h3 className="notes-heading">
              <span>📅 Month Notes</span>
              <span className="notes-sub">{MONTHS[viewMonth]} {viewYear}</span>
            </h3>
            <div className="note-input-row">
              <input
                className="note-input"
                placeholder="Add a note for this month…"
                value={monthNoteInput}
                onChange={(e) => setMonthNoteInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addMonthNote()}
                maxLength={120}
              />
              <button className="note-add-btn" onClick={addMonthNote} aria-label="Add month note">+</button>
            </div>
            <div className="notes-list">
              {(monthNotes[monthKey] || []).map((n, i) => (
                <NoteChip key={i} note={n} onDelete={() => deleteMonthNote(i)} />
              ))}
              {!(monthNotes[monthKey] || []).length && (
                <p className="notes-empty">No month notes yet.</p>
              )}
            </div>
          </div>

          {startDate && (
            <div className="notes-section">
              <h3 className="notes-heading">
                <span>🗓️ Day Notes</span>
                <span className="notes-sub">{formatDate(startDate)}</span>
              </h3>
              <div className="note-input-row">
                <input
                  className="note-input"
                  placeholder={`Note for ${formatDate(startDate)}…`}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addNote()}
                  maxLength={120}
                />
                <button className="note-add-btn" onClick={addNote} aria-label="Add day note">+</button>
              </div>
              <div className="notes-list">
                {(() => {
                  const k = `${startDate.getFullYear()}-${startDate.getMonth()}-${startDate.getDate()}`;
                  const arr = notes[k] || [];
                  return arr.length
                    ? arr.map((n, i) => <NoteChip key={i} note={n} onDelete={() => deleteNote(k, i)} />)
                    : <p className="notes-empty">No notes for this day.</p>;
                })()}
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="cal-footer">
          <span>Click a day to start selecting · Click again to end selection</span>
        </div>
      </div>
    </div>
  );
}

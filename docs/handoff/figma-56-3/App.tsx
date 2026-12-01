import { useCallback, useEffect, useMemo, useState } from "react";

const A = "/assets";

const machines = ["binary-increment.json", "unary-addition.json", "binary-parity.json"];

const navItems = [
  { id: "machine", label: "Machine", count: "01", icon: "4a920.svg" },
  { id: "library", label: "Library", count: "03", icon: "7a25e.svg" },
  { id: "history", label: "History", count: "00", icon: "f69bd.svg" },
  { id: "settings", label: "Settings", count: "", icon: "7177d.svg" },
];

function Chevron({ open, asset }: { open: boolean; asset: string }) {
  return (
    <span className={`chevron ${open ? "chevron-open" : ""}`}>
      <img src={`${A}/${asset}`} alt="" />
    </span>
  );
}

function Sidebar({
  collapsed,
  activeView,
  onCollapse,
  onEditMachine,
  onNewMachine,
  onNavigate,
}: {
  collapsed: boolean;
  activeView: "machine" | "settings" | "editor" | "creator";
  onCollapse: () => void;
  onEditMachine: () => void;
  onNewMachine: () => void;
  onNavigate: (view: "machine" | "settings") => void;
}) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [machineOpen, setMachineOpen] = useState(false);
  const [workspace, setWorkspace] = useState("Workspace 01");
  const [machine, setMachine] = useState(machines[0]);

  return (
    <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <button
        className="collapse-button"
        onClick={onCollapse}
        aria-label={collapsed ? "Open menu" : "Collapse menu"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="4" width="17" height="16" rx="2" />
          <path d="M9 4v16" />
          <path className="collapse-arrow" d={collapsed ? "m13 9 3 3-3 3" : "m16 9-3 3 3 3"} />
        </svg>
      </button>

      <div className="rail-mark">TM</div>
      <div className="sidebar-content">
        <section className="side-section">
          <p className="eyebrow">WORKSPACE</p>
          <button
            className="selector workspace-selector"
            onClick={() => setWorkspaceOpen((value) => !value)}
            aria-expanded={workspaceOpen}
          >
            <span className="workspace-emblem">
              <img src={`${A}/fdb7f.svg`} alt="" />
            </span>
            <span className="selector-copy">
              <strong>{workspace}</strong>
              <small>Personal workspace</small>
            </span>
            <Chevron open={workspaceOpen} asset="6d81a.svg" />
          </button>
          {workspaceOpen && (
            <div className="dropdown">
              {["Workspace 01", "Workspace 02"].map((item) => (
                <button
                  key={item}
                  className={workspace === item ? "selected" : ""}
                  onClick={() => {
                    setWorkspace(item);
                    setWorkspaceOpen(false);
                  }}
                >
                  <span>▦</span>
                  {item}
                </button>
              ))}
            </div>
          )}
        </section>

        <nav className="side-nav" aria-label="Workspace">
          {navItems.map((item) => (
            <button
              className={
                item.id === "machine"
                  ? activeView === "machine" || activeView === "editor" || activeView === "creator"
                    ? "active"
                    : ""
                  : activeView === item.id
                    ? "active"
                    : ""
              }
              key={item.label}
              onClick={() => {
                if (item.id === "machine" || item.id === "settings") onNavigate(item.id);
              }}
            >
              <img src={`${A}/${item.icon}`} alt="" />
              <span>{item.label}</span>
              <small>{item.count}</small>
            </button>
          ))}
        </nav>

        <div className="divider" />

        <section className="side-section machines">
          <p className="eyebrow">STARTER MACHINES</p>
          <button
            className="selector machine-selector"
            onClick={() => setMachineOpen((value) => !value)}
            aria-expanded={machineOpen}
          >
            <img src={`${A}/fe78e.svg`} alt="" />
            <span>{machine}</span>
            <Chevron open={machineOpen} asset="5f446.svg" />
          </button>
          {machineOpen && (
            <div className="machine-list">
              {machines.map((item) => (
                <button
                  key={item}
                  className={machine === item ? "selected" : ""}
                  onClick={() => {
                    setMachine(item);
                    setMachineOpen(false);
                  }}
                >
                  <img src={`${A}/f0855.svg`} alt="" />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          )}
          <button className="edit-machine" onClick={onEditMachine}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 20h4l11-11-4-4L4 16z" />
              <path d="m13.5 6.5 4 4M4 16l4 4" />
            </svg>
            <span>Edit machine</span>
            <small>OPEN</small>
          </button>
          <button className="new-machine" onClick={onNewMachine}>
            <img src={`${A}/6ac29.svg`} alt="" />
            <span>New machine</span>
          </button>
        </section>

        <footer className="side-status">
          <span className="ready-dot">
            <img src={`${A}/66e3e.svg`} alt="" />
          </span>
          <span>Ready to build</span>
          <small>LOCAL</small>
        </footer>
      </div>
    </aside>
  );
}

function NewMachineView({ onBack }: { onBack: () => void }) {
  const [creationMode, setCreationMode] = useState<"manual" | "json">("manual");

  return (
    <section className="creator-view" aria-labelledby="creator-title">
      <header className="editor-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE <span>/</span> MACHINES <span>/</span> NEW
          </p>
          <h1 id="creator-title">New machine</h1>
          <p>Build the formal definition manually or import a compatible source file.</p>
        </div>
        <div className="editor-header-actions">
          <span>NEW DEFINITION</span>
          <button onClick={onBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            CANCEL
          </button>
        </div>
      </header>

      <div className="creator-content">
        <div className="editor-statusbar">
          <span>SETUP / MACHINE DEFINITION</span>
          <b>[ {creationMode === "manual" ? "MANUAL BUILDER" : "JSON IMPORT"} ]</b>
          <small>TM SCHEMA 1.0</small>
        </div>

        <div className="creation-mode-switch" role="tablist" aria-label="Creation method">
          <button
            className={creationMode === "manual" ? "active" : ""}
            onClick={() => setCreationMode("manual")}
            role="tab"
            aria-selected={creationMode === "manual"}
          >
            <span>01</span>
            <strong>BUILD MANUALLY</strong>
            <small>Define the formal 7-tuple</small>
          </button>
          <button
            className={creationMode === "json" ? "active" : ""}
            onClick={() => setCreationMode("json")}
            role="tab"
            aria-selected={creationMode === "json"}
          >
            <span>02</span>
            <strong>IMPORT JSON</strong>
            <small>Load an existing definition</small>
          </button>
        </div>

        {creationMode === "manual" ? (
          <div className="manual-builder">
            <div className="tuple-strip">
              <div>
                <small>FORMAL DEFINITION</small>
                <strong>M = ( Q, Σ, Γ, δ, q₀, □, F )</strong>
              </div>
              {[
                ["Q", "STATES"],
                ["Σ", "INPUT ALPHABET"],
                ["Γ", "TAPE ALPHABET"],
                ["δ", "TRANSITIONS"],
                ["q₀", "INITIAL"],
                ["□", "BLANK"],
                ["F", "ACCEPT"],
              ].map(([symbol, label]) => (
                <span key={label}>
                  <b>{symbol}</b>
                  <small>{label}</small>
                </span>
              ))}
            </div>

            <div className="manual-workspace">
              <article className="manual-definition">
                <header>
                  <div>
                    <small>01 / SEVEN-TUPLE INPUT</small>
                    <h2>Machine definition</h2>
                  </div>
                  <b>7 / 7 FIELDS</b>
                </header>
                <label>MACHINE NAME</label>
                <div className="manual-input wide">
                  <span>M</span>
                  <strong>binary-incrementer</strong>
                </div>
                <div className="manual-fields">
                  {[
                    ["Q", "STATES", "{ q0, q1, q2 }"],
                    ["Σ", "INPUT ALPHABET", "{ 0, 1 }"],
                    ["Γ", "TAPE ALPHABET", "{ 0, 1, _ }"],
                    ["q₀", "INITIAL STATE", "q0"],
                    ["□", "BLANK SYMBOL", "_"],
                    ["F", "ACCEPT STATES", "{ q2 }"],
                  ].map(([symbol, label, value]) => (
                    <div className="manual-field" key={label}>
                      <span>{symbol}</span>
                      <div>
                        <small>{label}</small>
                        <strong>{value}</strong>
                      </div>
                      <button type="button">EDIT</button>
                    </div>
                  ))}
                </div>
              </article>

              <article className="graph-builder">
                <header>
                  <div>
                    <small>02 / TRANSITION FUNCTION δ</small>
                    <h2>State graph builder</h2>
                  </div>
                  <div className="graph-tools">
                    <button type="button">+ STATE</button>
                    <button type="button">+ RULE</button>
                  </div>
                </header>
                <div className="builder-canvas">
                  <div className="builder-grid-lines" />
                  <span className="builder-start">START</span>
                  <i className="builder-edge edge-one" />
                  <i className="builder-edge edge-two" />
                  <span className="builder-rule rule-one">_ → _, L</span>
                  <span className="builder-rule rule-two">0 → 1, S</span>
                  <button className="builder-node node-q0" type="button">
                    <strong>q0</strong>
                    <small>INITIAL</small>
                  </button>
                  <button className="builder-node node-q1" type="button">
                    <strong>q1</strong>
                    <small>STATE</small>
                  </button>
                  <button className="builder-node node-q2" type="button">
                    <strong>q2</strong>
                    <small>ACCEPT</small>
                  </button>
                </div>
                <div className="builder-footer">
                  <span>03 STATES</span>
                  <span>02 TRANSITIONS</span>
                  <b>SELECT A NODE TO EDIT</b>
                </div>
              </article>
            </div>
          </div>
        ) : (
          <div className="creator-grid import-mode">
            <article className="creator-card creator-alphabet">
              <div className="creator-card-number">01</div>
              <header>
                <small>MACHINE LANGUAGE</small>
                <h2>Review the alphabet</h2>
                <p>The imported alphabet will be validated before creating the machine.</p>
              </header>
              <label htmlFor="machine-name">MACHINE NAME</label>
              <div className="creator-text-field">
                <span>&gt;</span>
                <input id="machine-name" value="untitled-machine" readOnly />
                <small>.JSON</small>
              </div>
              <label>EXPECTED SYMBOLS</label>
              <div className="creator-symbols">
                {["0", "1", "_"].map((symbol) => (
                  <button className="selected" type="button" key={symbol}>
                    <strong>{symbol}</strong>
                    <small>{symbol === "_" ? "BLANK" : "SYMBOL"}</small>
                  </button>
                ))}
                <button className="add-symbol" type="button">
                  <strong>+</strong>
                  <small>ADD</small>
                </button>
              </div>
              <div className="creator-note">
                <span>ALPHABET PREVIEW</span>
                <strong>{"{ 0, 1, _ }"}</strong>
              </div>
            </article>

            <article className="creator-card creator-source">
              <div className="creator-card-number">02</div>
              <header>
                <small>MACHINE SOURCE</small>
                <h2>Upload definition</h2>
                <p>
                  Choose the JSON file containing states, transitions and initial configuration.
                </p>
              </header>
              <div className="creator-dropzone">
                <span className="file-mark">JSON</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 16V5m0 0L8 9m4-4 4 4" />
                  <path d="M5 14v5h14v-5" />
                </svg>
                <strong>DROP YOUR MACHINE FILE</strong>
                <p>Drag and drop a compatible file here</p>
                <button type="button">SELECT .JSON FILE</button>
              </div>
              <div className="creator-file-specs">
                <div>
                  <small>FORMAT</small>
                  <strong>.JSON</strong>
                </div>
                <div>
                  <small>MAX SIZE</small>
                  <strong>2 MB</strong>
                </div>
                <div>
                  <small>STATUS</small>
                  <strong>WAITING</strong>
                </div>
              </div>
            </article>
          </div>
        )}

        <footer className="creator-footer">
          <p>
            <span>REQUIRED</span>{" "}
            {creationMode === "manual"
              ? "Complete the 7-tuple and transition graph before continuing."
              : "Alphabet and JSON source must be defined before continuing."}
          </p>
          <div>
            <button type="button" onClick={onBack}>
              CANCEL
            </button>
            <button className="create-machine" type="button">
              CREATE MACHINE
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

function MachineEditor({ onBack }: { onBack: () => void }) {
  return (
    <section className="editor-view" aria-labelledby="editor-title">
      <header className="editor-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE <span>/</span> BINARY-INCREMENT.JSON <span>/</span> EDIT
          </p>
          <h1 id="editor-title">Edit machine</h1>
          <p>Define the symbols, states and source file for this machine.</p>
        </div>
        <div className="editor-header-actions">
          <span>UNSAVED DRAFT</span>
          <button onClick={onBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            BACK TO MACHINE
          </button>
        </div>
      </header>

      <div className="editor-content">
        <div className="editor-statusbar">
          <span>EDITOR / MACHINE DEFINITION</span>
          <b>[ BINARY INCREMENTER ]</b>
          <small>SCHEMA VERSION 1.0</small>
        </div>

        <div className="editor-grid">
          <article className="editor-card alphabet-editor">
            <header>
              <div>
                <small>01 / LANGUAGE</small>
                <h2>Machine alphabet</h2>
              </div>
              <span>03 SYMBOLS</span>
            </header>
            <p>Symbols the machine is allowed to read and write on the tape.</p>
            <label>ALPHABET SYMBOLS</label>
            <div className="symbol-list">
              {[
                ["0", "BINARY ZERO"],
                ["1", "BINARY ONE"],
                ["_", "BLANK SYMBOL"],
              ].map(([symbol, label]) => (
                <div className="symbol-row" key={symbol}>
                  <span>{symbol}</span>
                  <strong>{label}</strong>
                  <button type="button" aria-label={`Remove ${symbol}`}>
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button className="editor-add-button" type="button">
              + ADD SYMBOL
            </button>
          </article>

          <article className="editor-card states-editor">
            <header>
              <div>
                <small>02 / LOGIC</small>
                <h2>Machine states</h2>
              </div>
              <span>03 STATES</span>
            </header>
            <p>Manage each state and assign its role within the execution flow.</p>
            <div className="state-editor-list">
              <div className="state-editor-row active">
                <span>q0</span>
                <div>
                  <strong>SCAN RIGHT</strong>
                  <small>INITIAL STATE</small>
                </div>
                <b>START</b>
                <button type="button">•••</button>
              </div>
              <div className="state-editor-row">
                <span>q1</span>
                <div>
                  <strong>APPLY CARRY</strong>
                  <small>STANDARD STATE</small>
                </div>
                <b>STATE</b>
                <button type="button">•••</button>
              </div>
              <div className="state-editor-row accept">
                <span>q2</span>
                <div>
                  <strong>COMPLETE</strong>
                  <small>FINAL STATE</small>
                </div>
                <b>ACCEPT</b>
                <button type="button">•••</button>
              </div>
            </div>
            <button className="editor-add-button" type="button">
              + ADD STATE
            </button>
          </article>

          <article className="editor-card import-editor">
            <header>
              <div>
                <small>03 / SOURCE</small>
                <h2>Import machine</h2>
              </div>
              <span>JSON ONLY</span>
            </header>
            <p>Replace the current draft using a compatible machine definition.</p>
            <div className="json-dropzone">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 16V5m0 0L8 9m4-4 4 4" />
                <path d="M5 14v5h14v-5" />
              </svg>
              <strong>DROP MACHINE FILE HERE</strong>
              <span>or select it from your computer</span>
              <button type="button">CHOOSE .JSON FILE</button>
            </div>
            <div className="json-requirements">
              <span>MAX FILE SIZE</span>
              <strong>2 MB</strong>
              <span>EXPECTED TYPE</span>
              <strong>APPLICATION/JSON</strong>
            </div>
          </article>
        </div>

        <footer className="editor-footer">
          <div>
            <span>VALIDATION STATUS</span>
            <strong>READY FOR CHANGES</strong>
          </div>
          <div>
            <button type="button">DISCARD CHANGES</button>
            <button className="save-machine" type="button">
              SAVE MACHINE
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

function SettingsView({ onBack }: { onBack: () => void }) {
  return (
    <section className="settings-view" aria-labelledby="settings-title">
      <header className="settings-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE <span>/</span> SYSTEM
          </p>
          <h1 id="settings-title">Configuration</h1>
          <p>Adjust your local workspace and interface environment.</p>
        </div>
        <button className="settings-close" onClick={onBack}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          BACK TO MACHINE
        </button>
      </header>

      <div className="settings-content">
        <div className="settings-intro">
          <span>SYS / PREFERENCES</span>
          <b>[ LOCAL CONFIGURATION ]</b>
          <small>03 MODULES ONLINE</small>
        </div>

        <div className="settings-grid">
          <article className="settings-card directory-card">
            <div className="settings-card-heading">
              <span className="settings-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 7.5h7l2 2h9v9.5H3z" />
                  <path d="M3 7.5V5h7l2 2" />
                </svg>
              </span>
              <div>
                <small>01 / STORAGE</small>
                <h2>Working directory</h2>
              </div>
              <b>LOCAL</b>
            </div>
            <p>Select the folder where machine definitions and execution files will be stored.</p>
            <label htmlFor="working-directory">CURRENT PATH</label>
            <div className="directory-field">
              <span id="working-directory">~/Documents/turing-machines</span>
              <button type="button">BROWSE</button>
            </div>
            <small className="settings-hint">WRITE ACCESS / AVAILABLE</small>
          </article>

          <article className="settings-card sound-card">
            <div className="settings-card-heading">
              <span className="settings-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 10v4h3l4 3V7l-4 3z" />
                  <path d="M16 9.5c1.4 1.4 1.4 3.6 0 5" />
                  <path d="M18.5 7c2.8 2.8 2.8 7.2 0 10" />
                </svg>
              </span>
              <div>
                <small>02 / AUDIO</small>
                <h2>Sound volume</h2>
              </div>
              <b>72%</b>
            </div>
            <p>Set the level for machine steps, state changes and completion sound effects.</p>
            <div className="volume-scale">
              <span>MIN</span>
              <span>OUTPUT LEVEL</span>
              <span>MAX</span>
            </div>
            <input aria-label="Sound volume" type="range" min="0" max="100" defaultValue="72" />
            <div className="volume-meter" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, index) => (
                <i className={index < 12 ? "active" : ""} key={index} />
              ))}
            </div>
          </article>

          <article className="settings-card color-card">
            <div className="settings-card-heading">
              <span className="settings-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 3.5v17M3.5 12h17" />
                </svg>
              </span>
              <div>
                <small>03 / APPEARANCE</small>
                <h2>Interface color</h2>
              </div>
              <b>GREEN</b>
            </div>
            <p>
              Choose a phosphor color. The black background, Kode Mono font and subtle glow remain.
            </p>
            <div className="color-options">
              <button className="color-option selected" type="button">
                <span className="color-swatch green" />
                <span>
                  <strong>GREEN</strong>
                  <small>#A5FF00 / DEFAULT</small>
                </span>
                <i>ACTIVE</i>
              </button>
              <button className="color-option" type="button">
                <span className="color-swatch white" />
                <span>
                  <strong>WHITE</strong>
                  <small>#D3D3D3 / NEUTRAL</small>
                </span>
              </button>
              <button className="color-option" type="button">
                <span className="color-swatch orange" />
                <span>
                  <strong>ORANGE</strong>
                  <small>#D3881E / AMBER</small>
                </span>
              </button>
            </div>
          </article>
        </div>

        <footer className="settings-footer">
          <span>CHANGES APPLY TO THIS WORKSPACE</span>
          <div>
            <button type="button">RESTORE DEFAULTS</button>
            <button className="save-settings" type="button">
              SAVE CONFIGURATION
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

function StateGraph() {
  return (
    <div className="graph-panel">
      <div className="panel-heading">
        <span>STATE NETWORK</span>
        <b>[ 03 NODES / 06 RULES ]</b>
        <div>
          <button>+ State</button>
          <button>+ Rule</button>
        </div>
      </div>
      <div className="graph-viewport">
        <div className="graph-canvas">
          <span className="start-label">START</span>
          <img className="start-arrow" src={`${A}/b1d9b.svg`} alt="" />
          <img className="loop loop-q0" src={`${A}/a0b2b.svg`} alt="" />
          <span className="rule rule-q0-a">0 → 0, R</span>
          <span className="rule rule-q0-b">1 → 1, R</span>
          <img className="line line-01" src={`${A}/8df4e.svg`} alt="" />
          <span className="rule rule-01">_ → _, L</span>
          <img className="loop loop-q1" src={`${A}/ab9fc.svg`} alt="" />
          <span className="rule rule-q1">1 → 0, L</span>
          <img className="line line-12" src={`${A}/8df4e.svg`} alt="" />
          <span className="rule rule-12-a">0 → 1, S</span>
          <span className="rule rule-12-b">_ → 1, S</span>

          <div className="graph-node q0">
            <img src={`${A}/74258.svg`} alt="" />
            <strong>q0</strong>
            <small>SCAN / INITIAL</small>
          </div>
          <div className="graph-node q1">
            <img src={`${A}/2380f.svg`} alt="" />
            <strong>q1</strong>
            <small>STATE 01</small>
          </div>
          <div className="graph-node q2">
            <img className="outer" src={`${A}/48749.svg`} alt="" />
            <img className="inner" src={`${A}/11c84.svg`} alt="" />
            <strong>q2</strong>
            <small>ACCEPT</small>
          </div>
        </div>
      </div>
    </div>
  );
}

function MachineInput() {
  const [input, setInput] = useState("101101");
  const [head, setHead] = useState(3);
  const [running, setRunning] = useState(false);
  const cells = useMemo(() => ["_", "_", ...input.split(""), "_", "_"], [input]);

  return (
    <div className="input-panel">
      <div className="panel-heading">
        <span>MACHINE INPUT</span>
        <b>[ LIVE TAPE / BINARY ]</b>
        <div className="signal">{running ? "EXECUTING" : "STANDBY"}</div>
      </div>

      <div className="input-workspace">
        <div className="input-copy">
          <p className="eyebrow">INITIAL TAPE</p>
          <h2>Feed the machine.</h2>
          <p>
            Enter a binary sequence. The head starts on the first symbol and the tape extends
            infinitely in both directions.
          </p>
          <label htmlFor="machine-input">INPUT SEQUENCE</label>
          <div className="terminal-input">
            <span>&gt;</span>
            <input
              id="machine-input"
              value={input}
              inputMode="numeric"
              maxLength={14}
              onChange={(event) => setInput(event.target.value.replace(/[^01]/g, ""))}
              aria-describedby="input-hint"
            />
            <i className="cursor" />
          </div>
          <small id="input-hint">
            {input.length.toString().padStart(2, "0")} CELLS · BINARY ONLY
          </small>
        </div>

        <div className="tape-console">
          <div className="console-topline">
            <span>TAPE PREVIEW</span>
            <span>
              HEAD @{" "}
              {Math.max(0, head - 2)
                .toString()
                .padStart(2, "0")}
            </span>
          </div>
          <div
            className="head-marker"
            style={{ left: `calc(${head} * (100% / ${cells.length}) + (50% / ${cells.length}))` }}
          >
            ▼
          </div>
          <div className="tape">
            {cells.map((cell, index) => (
              <button
                key={`${index}-${cell}`}
                className={index === head ? "head-cell" : ""}
                onClick={() => setHead(index)}
                aria-label={`Tape cell ${index}: ${cell}`}
              >
                <small>{(index - 2).toString().padStart(2, "0")}</small>
                <strong>{cell}</strong>
              </button>
            ))}
          </div>
          <div className="machine-state">
            <div>
              <small>CURRENT STATE</small>
              <strong>q0</strong>
            </div>
            <div>
              <small>READ SYMBOL</small>
              <strong>{cells[head] ?? "_"}</strong>
            </div>
            <div>
              <small>STEP</small>
              <strong>000</strong>
            </div>
          </div>
          <div className="run-controls">
            <button onClick={() => setRunning((value) => !value)}>
              {running ? "■ STOP" : "▶ RUN MACHINE"}
            </button>
            <button onClick={() => setHead((value) => Math.min(cells.length - 1, value + 1))}>
              STEP +1
            </button>
            <button
              onClick={() => {
                setHead(2);
                setRunning(false);
              }}
            >
              RESET
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

type ExecutionState = {
  tape: string[];
  head: number;
  machineState: "q0" | "q1" | "q2";
  step: number;
  halted: boolean;
  lastRule: string;
  lastMove: "R" | "L" | "S";
};

const createExecution = (): ExecutionState => ({
  tape: ["_", "_", "_", ..."101101".split(""), "_", "_", "_", "_"],
  head: 3,
  machineState: "q0",
  step: 0,
  halted: false,
  lastRule: "READY / NO RULE APPLIED",
  lastMove: "S",
});

function ExecutionDeck() {
  const [execution, setExecution] = useState<ExecutionState>(createExecution);
  const [running, setRunning] = useState(false);

  const advance = useCallback(() => {
    setExecution((current) => {
      if (current.halted) return current;

      const tape = [...current.tape];
      const read = tape[current.head] ?? "_";
      let head = current.head;
      let machineState = current.machineState;
      let halted = false;
      let lastRule = "";
      let lastMove: "R" | "L" | "S" = "S";

      if (machineState === "q0" && read !== "_") {
        head += 1;
        lastMove = "R";
        lastRule = `${machineState}: ${read} → ${read}, R`;
      } else if (machineState === "q0") {
        machineState = "q1";
        head -= 1;
        lastMove = "L";
        lastRule = "q0: _ → _, L";
      } else if (machineState === "q1" && read === "1") {
        tape[head] = "0";
        head -= 1;
        lastMove = "L";
        lastRule = "q1: 1 → 0, L";
      } else if (machineState === "q1") {
        tape[head] = "1";
        machineState = "q2";
        halted = true;
        lastRule = `q1: ${read} → 1, S`;
      }

      return {
        tape,
        head,
        machineState,
        step: current.step + 1,
        halted,
        lastRule,
        lastMove,
      };
    });
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(advance, 650);
    return () => window.clearInterval(timer);
  }, [advance, running]);

  useEffect(() => {
    if (execution.halted) setRunning(false);
  }, [execution.halted]);

  const reset = () => {
    setRunning(false);
    setExecution(createExecution());
  };

  const readSymbol = execution.tape[execution.head] ?? "_";
  const stateStatus = execution.halted ? "HALTED" : execution.step === 0 ? "INITIAL" : "RUNNING";

  return (
    <section className="execution-deck" aria-label="Live tape and state inspector">
      <div className="live-tape">
        <header className="execution-heading">
          <div>
            <strong>TAPE / LIVE EXECUTION</strong>
            <span className={execution.halted ? "halted" : ""}>
              {execution.halted ? "DONE" : running ? "LIVE" : "READY"}
            </span>
          </div>
          <b>HEAD @ {execution.head - 3}</b>
        </header>

        <div className="unbounded-label">← UNBOUNDED TAPE →</div>
        <div className="live-tape-viewport">
          <span className="live-head" aria-hidden="true">
            <i>HEAD</i>
            <b>▼</b>
          </span>
          <div
            className="live-tape-track"
            style={{
              transform: `translateX(-${((execution.head + 0.5) / execution.tape.length) * 100}%)`,
            }}
          >
            {execution.tape.map((symbol, index) => (
              <div className={`live-cell ${index === execution.head ? "is-head" : ""}`} key={index}>
                <small>{index - 3}</small>
                <strong>{symbol}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="tape-legend">
          <span>BLANK SYMBOL: _</span>
          <span>POSITION: {execution.head - 3}</span>
          <span>DIRECTION: {execution.lastMove}</span>
        </div>
        <div className="execution-controls">
          <button
            className="primary-control"
            onClick={() => !execution.halted && setRunning((value) => !value)}
          >
            {running
              ? "■ PAUSE EXECUTION"
              : execution.halted
                ? "✓ MACHINE HALTED"
                : "▶ RUN MACHINE"}
          </button>
          <button onClick={advance} disabled={running || execution.halted}>
            STEP +1
          </button>
          <button onClick={reset}>RESET</button>
        </div>
      </div>

      <aside className="state-inspector">
        <header className="execution-heading">
          <strong>STATE INSPECTOR</strong>
          <b>/ {execution.step.toString().padStart(2, "0")}</b>
        </header>
        <div className="inspector-state">
          <span>{stateStatus}</span>
          <strong>{execution.machineState}</strong>
        </div>
        <div className="inspector-rule">
          <small>CURRENT / SELECTED</small>
          <strong>{execution.lastRule}</strong>
        </div>
        <div className="inspector-grid">
          <div>
            <small>READ</small>
            <strong>{readSymbol}</strong>
          </div>
          <div>
            <small>WRITE</small>
            <strong>
              {execution.machineState === "q1" ? (readSymbol === "1" ? "0" : "1") : readSymbol}
            </strong>
          </div>
          <div>
            <small>MOVE</small>
            <strong>{execution.lastMove}</strong>
          </div>
          <div>
            <small>NEXT STATE</small>
            <strong>{execution.machineState}</strong>
          </div>
        </div>
        <p className="inspector-note">
          {execution.halted
            ? "Input accepted. The increment operation is complete."
            : execution.machineState === "q0"
              ? "Scan right until the end of the input. Then carry one back through the tape."
              : "Carry the increment left until a zero or blank symbol is found."}
        </p>
      </aside>
    </section>
  );
}

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<"machine" | "settings" | "editor" | "creator">(
    "machine",
  );
  const [tab, setTab] = useState<"graph" | "table" | "input">("graph");
  const [teaching, setTeaching] = useState(false);

  return (
    <main className="app-shell">
      <Sidebar
        collapsed={collapsed}
        activeView={activeView}
        onCollapse={() => setCollapsed((value) => !value)}
        onEditMachine={() => setActiveView("editor")}
        onNewMachine={() => setActiveView("creator")}
        onNavigate={setActiveView}
      />
      <section className="machine-view">
        {activeView === "creator" ? (
          <NewMachineView onBack={() => setActiveView("machine")} />
        ) : activeView === "editor" ? (
          <MachineEditor onBack={() => setActiveView("machine")} />
        ) : activeView === "settings" ? (
          <SettingsView onBack={() => setActiveView("machine")} />
        ) : (
          <>
            <header className="machine-header">
              <div>
                <p className="breadcrumb">
                  WORKSPACE <span>/</span> MACHINE 001
                </p>
                <h1>Binary Incrementer</h1>
                <p>One tape. Three states. A little more than before.</p>
              </div>
              <button
                className="header-settings"
                onClick={() => setActiveView("settings")}
                aria-label="Open configuration"
              >
                <img src={`${A}/7177d.svg`} alt="" />
              </button>
            </header>

            <div className="tabs" role="tablist" aria-label="Machine views">
              <button className={tab === "graph" ? "active" : ""} onClick={() => setTab("graph")}>
                01 / State graph
              </button>
              <button className={tab === "table" ? "active" : ""} onClick={() => setTab("table")}>
                02 / Transition table
              </button>
              <button className={tab === "input" ? "active" : ""} onClick={() => setTab("input")}>
                03 / Machine input
              </button>
            </div>

            <label className="teaching-bar">
              <input
                type="checkbox"
                checked={teaching}
                onChange={(event) => setTeaching(event.target.checked)}
              />
              <span>Teaching mode</span>
              <b>
                {teaching
                  ? "Inspecting each operation at your own pace."
                  : "Turn on to inspect each operation at your own pace."}
              </b>
            </label>

            <div className="machine-workspace">
              <div className="active-pane">
                {tab === "graph" && <StateGraph />}
                {tab === "input" && <MachineInput />}
                {tab === "table" && (
                  <div className="transition-table">
                    <div className="panel-heading">
                      <span>TRANSITION TABLE</span>
                      <b>[ 06 RULES ]</b>
                    </div>
                    {[
                      ["q0", "0", "0", "R", "q0"],
                      ["q0", "1", "1", "R", "q0"],
                      ["q0", "_", "_", "L", "q1"],
                      ["q1", "0", "1", "S", "q2"],
                      ["q1", "1", "0", "L", "q1"],
                      ["q1", "_", "1", "S", "q2"],
                    ].map((row, index) => (
                      <div className="table-row" key={index}>
                        <span>{(index + 1).toString().padStart(2, "0")}</span>
                        <strong>{row[0]}</strong>
                        <span>READ {row[1]}</span>
                        <span>WRITE {row[2]}</span>
                        <span>MOVE {row[3]}</span>
                        <strong>→ {row[4]}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <ExecutionDeck />

              <section className="phases">
                <div className="channel">
                  <small>EXECUTION CHANNEL</small>
                  <strong>
                    {tab === "input" && teaching ? "READY TO RUN" : "AWAITING COMMAND"}
                  </strong>
                </div>
                {["READ", "ROUTE", "WRITE", "MOVE", "STATE"].map((phase, index) => (
                  <div key={phase}>
                    <small>0{index + 1}</small>
                    <strong>{phase}</strong>
                  </div>
                ))}
              </section>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default App;

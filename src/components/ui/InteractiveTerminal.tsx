import { useEffect, useRef, useState } from "react";
import { Terminal as TerminalIcon, X, Maximize2, Minimize2, CornerDownLeft } from "lucide-react";
import { PROFILE, PROJECTS, EXPERIENCES, SKILL_GROUPS } from "../../data/profile";
import { sounds } from "../../utils/sound";

interface OutputLine {
  id: string;
  type: "input" | "output" | "error" | "matrix" | "banner";
  text?: string;
  items?: { label: string; value: string }[];
}

const COMMANDS = [
  "help",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "resume",
  "hire",
  "contact",
  "matrix",
  "game",
  "clear",
  "sudo",
];

export function InteractiveTerminal({
  isOpen,
  onClose,
  onSwitchTheme,
  onOpenArcade,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTheme?: (theme: string) => void;
  onOpenArcade?: () => void;
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMaximized, setIsMaximized] = useState(false);
  const [matrixActive, setMatrixActive] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [lines, setLines] = useState<OutputLine[]>([
    {
      id: "init-1",
      type: "banner",
      text: "⚡ SS.MANIKANDA INTERACTIVE TERMINAL v3.2.0 [x86_64-pc-none-elf]",
    },
    {
      id: "init-2",
      type: "output",
      text: "Type 'help' to view available system commands or click any quick pill below.",
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      sounds.warp();
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, matrixActive]);

  useEffect(() => {
    if (!matrixActive) return;
    const interval = setInterval(() => {
      const chars = "010101010101ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*+<>{}";
      let row = "";
      for (let i = 0; i < 48; i++) {
        row += chars[Math.floor(Math.random() * chars.length)];
      }
      setLines((prev) => [
        ...prev.slice(-30),
        { id: Math.random().toString(), type: "matrix", text: row },
      ]);
    }, 90);

    const timeout = setTimeout(() => {
      setMatrixActive(false);
      setLines((prev) => [
        ...prev,
        { id: Math.random().toString(), type: "output", text: "Matrix execution completed. Neural connection closed." },
      ]);
    }, 4500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [matrixActive]);

  function handleCommand(cmd: string) {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    sounds.click();
    setHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    const parts = trimmed.split(" ");
    const command = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ").toLowerCase();

    const newLines: OutputLine[] = [
      ...lines,
      { id: Math.random().toString(), type: "input", text: trimmed },
    ];

    switch (command) {
      case "help":
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: `AVAILABLE COMMANDS:
  about        - View identity, location, and engineering bio
  skills       - View full technical matrix across languages and frameworks
  projects     - List production projects & architecture links
  experience   - Display industry career timeline & internships
  education    - Display SRM IST credentials, degree, and CGPA
  resume       - Open & download official verified PDF resume
  hire         - Quick Recruiter Fast-Track summary & contact options
  contact      - Show developer email, LinkedIn, and GitHub links
  game         - Launch Cyber Snake retro arcade mini-game
  matrix       - Trigger real-time digital rain stream
  theme <id>   - Change 3D workspace theme (neon, matrix, amber, cyber)
  clear        - Clear the terminal console
  sudo         - Root elevation request`,
        });
        break;

      case "resume":
      case "cv":
        window.open("./S_S_Manikanda_Prabu_Resume.pdf", "_blank");
        sounds.success();
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: "Opening Manikanda Prabu's official verified resume (PDF) in a new tab...",
        });
        break;

      case "hire":
      case "recruiter":
        sounds.success();
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: `>>> RECRUITER FAST-TRACK SUMMARY <<<
• Candidate:  ${PROFILE.displayName} (@${PROFILE.handle})
• Degree:     ${PROFILE.education.degree} (CGPA: ${PROFILE.education.cgpa})
• Target:     Open to Software Engineering Internships (Backend, Full-Stack, AI/ML)
• Core Stack: Java, Spring Boot, MySQL, PostgreSQL, React, Next.js, Python, TensorFlow
• Experience: Java Developer Intern (Associate L1) @ Infotact Solutions, TEAL, Titan
• Flagships:  SRM Note Finder (1,000+ active students), MAVORA, PDFly, CertChain
• Email:      ${PROFILE.email}
• LinkedIn:   ${PROFILE.linkedinUrl}
• GitHub:     ${PROFILE.githubUrl}`,
        });
        break;

      case "game":
      case "snake":
      case "play":
        onOpenArcade?.();
        sounds.success();
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: "🎮 Cyber Snake Arcade initialized! Launching retro mini-game console...",
        });
        break;

      case "about":
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: `NAME:     ${PROFILE.displayName} (@${PROFILE.handle})
ROLE:     ${PROFILE.role}
LOCATION: ${PROFILE.location}
COLLEGE:  ${PROFILE.education.institution} (${PROFILE.education.period})
STATUS:   Open to Software Engineering Internships
BIO:      ${PROFILE.bio}`,
        });
        break;

      case "skills":
        {
          const skillSummary = SKILL_GROUPS.map((g) => {
            const list = g.items.map((it) => `[${it.name}]`).join(" ");
            return `• ${g.category.toUpperCase()}:\n  ${list}`;
          }).join("\n\n");
          newLines.push({
            id: Math.random().toString(),
            type: "output",
            text: skillSummary,
          });
        }
        break;

      case "projects":
        {
          const projList = PROJECTS.map(
            (p, idx) =>
              `[${idx + 1}] ${p.title} (${p.category}) — ${p.subtitle}\n    Stack: ${p.stack.slice(0, 5).join(", ")}\n    URL: ${p.liveUrl}`
          ).join("\n\n");
          newLines.push({
            id: Math.random().toString(),
            type: "output",
            text: projList,
          });
        }
        break;

      case "experience":
        {
          const expList = EXPERIENCES.map(
            (e) => `• ${e.role} @ ${e.company} (${e.period}) [${e.location}]\n  ${e.highlights.join(" ")}`
          ).join("\n\n");
          newLines.push({
            id: Math.random().toString(),
            type: "output",
            text: expList,
          });
        }
        break;

      case "education":
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: `INSTITUTION: ${PROFILE.education.institution}
DEGREE:      ${PROFILE.education.degree}
PERIOD:      ${PROFILE.education.period}
CGPA:        ${PROFILE.education.cgpa}
COURSEWORK:  ${PROFILE.education.coursework.join(", ")}`,
        });
        break;

      case "contact":
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: `EMAIL:     ${PROFILE.email}
LINKEDIN:  ${PROFILE.linkedinUrl}
GITHUB:    ${PROFILE.githubUrl}
PORTFOLIO: ${PROFILE.portfolioUrl}`,
        });
        break;

      case "matrix":
        setMatrixActive(true);
        sounds.warp();
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: "Initializing Matrix Neural Subroutine... decoding mainframe stream:",
        });
        break;

      case "theme":
        if (["neon", "matrix", "amber", "cyber"].includes(arg)) {
          onSwitchTheme?.(arg);
          sounds.success();
          newLines.push({
            id: Math.random().toString(),
            type: "output",
            text: `Theme switched to '${arg.toUpperCase()}'. Lighting shaders updated in real-time.`,
          });
        } else {
          newLines.push({
            id: Math.random().toString(),
            type: "error",
            text: `Invalid theme. Available options: neon, matrix, amber, cyber (e.g. 'theme matrix')`,
          });
        }
        break;

      case "clear":
        setLines([]);
        setInput("");
        return;

      case "sudo":
        newLines.push({
          id: Math.random().toString(),
          type: "output",
          text: "Permission granted: User '@SSManikandaprabu' is already superuser in this workspace. 🚀",
        });
        break;

      default:
        newLines.push({
          id: Math.random().toString(),
          type: "error",
          text: `zsh: command not found: ${command}. Type 'help' to see valid commands.`,
        });
        break;
    }

    setLines(newLines);
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleCommand(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Developer CLI Terminal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60"
    >
      <div
        className={`relative flex flex-col rounded-2xl border border-cyan-500/30 bg-[#070b14]/95 shadow-2xl shadow-cyan-500/10 overflow-hidden transition-all duration-300 ${
          isMaximized ? "h-[92vh] w-[95vw]" : "h-[540px] w-full max-w-3xl"
        }`}
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 py-3 select-none">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-500/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            <div className="ml-2 flex items-center gap-2 font-mono text-xs text-slate-300">
              <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" />
              <span>guest@manikanda-workspace: ~ (interactive shell)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMaximized((v) => !v)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              {isMaximized ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Command Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/60 bg-slate-900/40 px-4 py-2 font-mono text-[11px]">
          <span className="text-slate-500">QUICK:</span>
          {COMMANDS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleCommand(c)}
              className="rounded-md border border-slate-700/60 bg-slate-800/50 px-2 py-0.5 text-cyan-300 transition hover:border-cyan-400 hover:bg-cyan-500/20 hover:text-white"
            >
              {c}
            </button>
          ))}
        </div>

        {/* Terminal Output Area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed text-slate-200 selection:bg-cyan-500/30 selection:text-cyan-200"
        >
          {lines.map((l) => (
            <div key={l.id} className="mb-2">
              {l.type === "input" && (
                <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                  <span>❯</span>
                  <span>{l.text}</span>
                </div>
              )}
              {l.type === "banner" && (
                <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-2 text-cyan-300 font-bold">
                  {l.text}
                </div>
              )}
              {l.type === "output" && (
                <pre className="whitespace-pre-wrap font-mono text-slate-300">
                  {l.text}
                </pre>
              )}
              {l.type === "error" && (
                <div className="text-rose-400 font-semibold">{l.text}</div>
              )}
              {l.type === "matrix" && (
                <div className="font-mono text-xs tracking-widest text-emerald-400 drop-shadow-[0_0_8px_#10b981]">
                  {l.text}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <div className="flex items-center gap-2 border-t border-slate-800/80 bg-slate-950/90 px-4 py-3">
          <span className="font-mono text-sm font-bold text-cyan-400">❯</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type 'help' or any command..."
            className="flex-1 bg-transparent font-mono text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleCommand(input)}
            className="rounded-lg bg-cyan-500/20 px-2.5 py-1 font-mono text-xs text-cyan-300 hover:bg-cyan-500/30"
          >
            <CornerDownLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

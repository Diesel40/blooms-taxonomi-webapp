import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Puzzle, Wrench, Search, Scale, Brush, RefreshCw, ChevronUp, ChevronDown, Check, X, Clock, Settings, Play } from "lucide-react";

// Utility components
const Button = ({ variant="default", size="md", className="", ...props }) => {
  const cls = [
    "btn",
    variant === "secondary" ? "btn-secondary" : "",
    variant === "ghost" ? "btn-ghost" : "",
    size === "icon" ? "btn-icon" : "",
    className
  ].join(" ");
  return <button className={cls} {...props} />;
};

const Card = ({ className="", children }) => <div className={["card", className].join(" ")}>{children}</div>;
const CardHeader = ({ className="", children }) => <div className={["card-header", className].join(" ")}>{children}</div>;
const CardTitle = ({ className="", children }) => <div className={["card-title", className].join(" ")}>{children}</div>;
const CardContent = ({ className="", children }) => <div className={["card-content", className].join(" ")}>{children}</div>;

// Tabs (simple)
function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs">
      <div className="tabs-list">
        {tabs.map(t => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={["tabs-trigger", value === t.value ? "tabs-trigger-active" : ""].join(" ")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tabs.find(t => t.value === value)?.content}</div>
    </div>
  );
}

function classNames(...c) { return c.filter(Boolean).join(" "); }

const stepIcon = {
  "Minnas": Brain,
  "Förstå": Puzzle,
  "Tillämpa": Wrench,
  "Analysera": Search,
  "Värdera": Scale,
  "Skapa": Brush,
};

const BLOOM_STEPS = [
  {
    key: "Minnas",
    color: "from-cyan-50 to-cyan-100",
    description: "Återge från minnet; kunna beskriva fakta, definitioner och procedurer.",
    verbs: ["Definiera","Beskriva","Nämna","Namnge","Välja","Identifiera","Lista","Lokalisera","Citera","Recitera","Upprepa","Markera","Ange","Redogöra"],
  },
  {
    key: "Förstå",
    color: "from-emerald-50 to-emerald-100",
    description: "Med egna ord beskriva förståelse av fenomen, principer och procedurer; se sammanhang, orsak–verkan.",
    verbs: ["Förklara","Försvara","Redogöra","Skilja","Utveckla","Ge exempel","Förutse","Skriva om","Diskutera","Sammanfatta","Använda","Beskriva"],
  },
  {
    key: "Tillämpa",
    color: "from-amber-50 to-amber-100",
    description: "Använda kunskaper i ett konkret sammanhang; lösa uppgifter och problem.",
    verbs: ["Tillämpa","Beräkna","Bevisa","Modifiera","Verkställa","Förutse","Genomföra","Utföra","Förbereda","Producera","Utveckla","Relatera","Visa hur","Lösa","Använda","Skissera","Experimentera","Testa","Organisera"],
  },
  {
    key: "Analysera",
    color: "from-sky-50 to-sky-100",
    description: "Ursilja delar i en helhet; uppfatta olika aspekter; separera i komponenter för att förstå strukturen.",
    verbs: ["Identifiera","Analysera","Ursilja","Illustrera","Kategorisera","Relatera","Separera","Indela","Systematisera","Sortera","Differentiera","Kritiskt granska","Jämföra","Utforska","Undersöka","Redogöra","Rangordna"],
  },
  {
    key: "Värdera",
    color: "from-fuchsia-50 to-fuchsia-100",
    description: "Göra bedömningar och välja tillvägagångssätt; värdera alternativ; kritiskt granska källor.",
    verbs: ["Värdera","Jämföra","Kritiskt granska","Kontrastera","Motivera","Avgöra","Bevisa","Försvara","Föreslå","Välja","Ta ställning","Kritisera","Komma fram till","Förklara","Bedöma","Reflektera","Dra slutsats","Uppskatta","Argumentera","Rekommendera","Tolka"],
  },
  {
    key: "Skapa",
    color: "from-violet-50 to-violet-100",
    description: "Sätta samman och generera nytt; egna slutsatser, tolkningar och produkter.",
    verbs: ["Ställa samman","Utarbeta","Skapa","Syntetisera","Generalisera","Konstruera","Förklara","Planera","Formulera","Relatera","Sammanfatta","Tänka ut","Förutsäga","Kombinera","Bevisa","Utveckla","Producera","Dra slutsats","Tolka","Designa","Modifiera","Generera"],
  },
];

const DEFAULT_TIME_TO_STEP = {
  "Minnas": 30,
  "Förstå": 90,
  "Tillämpa": 180,
  "Analysera": 240,
  "Värdera": 300,
  "Skapa": 360,
};

const ACTIVITY_BANK = [
  { prompt: "Lista de fem viktigaste riskkällorna i er arbetsmiljö.", correct: "Minnas", why: "Att lista och återge fakta ligger på minnas-nivån." },
  { prompt: "Förklara med egna ord varför risk X uppstår i ert skift.", correct: "Förstå", why: "Egen förklaring av orsak–verkan tillhör förstå." },
  { prompt: "Genomför en skyddsrond med den nya checklistan.", correct: "Tillämpa", why: "Använda ett verktyg i praktiken är tillämpa." },
  { prompt: "Jämför två skift och identifiera mönster i avvikelser.", correct: "Analysera", why: "Ursilja delar och mönster är analysera." },
  { prompt: "Välj bästa åtgärden och motivera ditt val.", correct: "Värdera", why: "Bedömning och val med motivering är värdera." },
  { prompt: "Designa en ny rutin som förebygger avvikelsen.", correct: "Skapa", why: "Att skapa något nytt placerar uppgiften på skapa." },
];

function StepBadge({ step }) {
  const Icon = stepIcon[step];
  return (
    <div className="badge">
      <Icon className="h-4 w-4" />
      <span className="text-sm font-medium">{step}</span>
    </div>
  );
}

function StepCard({ step, timeToStep }) {
  const def = BLOOM_STEPS.find(s => s.key === step);
  const Icon = stepIcon[step];
  return (
    <Card className={classNames("overflow-hidden border-0 shadow-md","bg-gradient-to-b", def.color)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5" /> {def.key}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-slate-700">{def.description}</p>
        <div className="text-xs text-slate-600"><span className="font-medium">Exempelverb:</span> {def.verbs.slice(0,6).join(", ")}</div>
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4" />
          <span>Exemplifierad tid till detta steg: <span className="font-semibold">{timeToStep}</span> min</span>
        </div>
      </CardContent>
    </Card>
  );
}

function TimeBar({ minutes }) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-full rounded bg-slate-200">
        <div className="h-2 rounded bg-slate-800" style={{ width: `${Math.min(100, (minutes / 360) * 100)}%` }} />
      </div>
      <div className="w-28 text-right text-xs tabular-nums">{hrs > 0 ? `${hrs} h ${mins} min` : `${mins} min`}</div>
    </div>
  );
}

function IdentifyStepGame({ times }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const q = ACTIVITY_BANK[index % ACTIVITY_BANK.length];
  const onAnswer = (s) => setChoice(s);
  const next = () => { setChoice(null); setIndex(i => i + 1); };
  const isCorrect = choice === q.correct;

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Play className="h-5 w-5" /> Moment 1 – Känn igen steget</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="text-lg">{q.prompt}</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {BLOOM_STEPS.map(s => (
            <button key={s.key} onClick={() => onAnswer(s.key)} className={classNames("rounded-xl border p-3 text-left transition hover:shadow", choice === s.key && "ring-2 ring-slate-800")}>
              <div className="flex items-center gap-2"><StepBadge step={s.key} /></div>
              <div className="mt-2 text-xs text-slate-600">{s.description}</div>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {choice && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className={classNames("rounded-xl p-4", isCorrect ? "bg-emerald-50" : "bg-rose-50")}>
              <div className="flex items-center gap-2 text-sm">
                {isCorrect ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                <span>{isCorrect ? "Rätt!" : "Inte riktigt."} {q.why}</span>
              </div>
              <div className="mt-3 text-xs text-slate-600">
                Tips: {q.correct} nås i snitt efter cirka {times[q.correct]} min i detta scenario (justerbart i Inställningar).
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Button variant="secondary" onClick={() => { if (isCorrect) setScore(s => s + 2); next(); }}>
                  Nästa fråga
                </Button>
                <div className="text-sm"><span className="font-semibold">Poäng:</span> {score}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function TimeTrappan({ times }) {
  const [order, setOrder] = useState(["Minnas","Förstå","Tillämpa","Analysera","Värdera","Skapa"]);
  const total = order.reduce((acc, k) => acc + times[k], 0);
  const move = (idx, dir) => {
    const next = [...order];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next);
  };
  const score = useMemo(() => {
    const ideal = ["Minnas","Förstå","Tillämpa","Analysera","Värdera","Skapa"];
    let ok = 0; order.forEach((k,i)=>{ if (k===ideal[i]) ok += 1; });
    return Math.round((ok/ideal.length)*100);
  }, [order]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5" /> Moment 2 – Tidstrappan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-slate-700">Sortera stegen efter hur lång tid du tror det tar att nå dem i just er kontext (kortast till längst). Tiderna nedan är exempelvärden.</p>
        <div className="space-y-2">
          {order.map((k, idx) => (
            <div key={k} className="flex items-center justify-between rounded-xl border bg-white p-3 shadow-sm">
              <div className="flex flex-1 items-center gap-3">
                <StepBadge step={k} />
                <TimeBar minutes={times[k]} />
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => move(idx,-1)}><ChevronUp className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => move(idx, 1)}><ChevronDown className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <div className="text-sm"><span className="font-semibold">Total tid:</span> {Math.round(total/60)} h {total % 60} min</div>
          <div className="text-sm"><span className="font-semibold">Rättningspoäng:</span> {score}% (jämfört med standardordning)</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ScenarioChooser({ times }) {
  const [methodA, setMethodA] = useState("Föreläsning + text");
  const [methodB, setMethodB] = useState("Praktisk övning i par");
  const methods = [
    "Föreläsning + text",
    "Läsning + diskussion",
    "Praktisk övning i par",
    "Learning by doing (egen sökning + uppgift)",
    "Simulerad förhandling (rollspel)",
    "Reflektionslogg + kamratrespons",
  ];
  const target = "Analysera";
  const methodFactor = (m) => {
    if (m.includes("Learning by doing")) return 0.6;
    if (m.includes("Praktisk") || m.includes("Simulerad")) return 0.7;
    if (m.includes("diskussion") || m.includes("reflektion")) return 0.8;
    return 1.0;
  };
  const base = times[target];
  const est = Math.round(((base * methodFactor(methodA)) + (base * methodFactor(methodB))) / 2);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Scale className="h-5 w-5" /> Moment 3 – Snabbval & Diskussion</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-slate-700">
          Välj två metoder för att nå målet snabbast. Här är målet satt till <span className="mx-1 rounded bg-slate-100 px-2 py-0.5 font-medium">{target}</span> (kan ändras i koden/vidareutveckling).
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="text-sm">Val 1</label>
            <select className="mt-1 w-full rounded-lg border p-2" value={methodA} onChange={e => setMethodA(e.target.value)}>
              {methods.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm">Val 2</label>
            <select className="mt-1 w-full rounded-lg border p-2" value={methodB} onChange={e => setMethodB(e.target.value)}>
              {methods.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4" /><span>Uppskattad tid att nå <span className="font-semibold">{target}</span> med dina val:</span>
          </div>
          <TimeBar minutes={est} />
          <p className="mt-2 text-xs text-slate-600">Heuristik: aktiva metoder tenderar att förkorta vägen till högre steg. Justera gärna i Inställningar.</p>
        </div>
      </CardContent>
    </Card>
  );
}

function SettingsPanel({ times, setTimes }) {
  const reset = () => setTimes({ ...DEFAULT_TIME_TO_STEP });
  return (
    <Card className="border-0 shadow-lg">
      <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" /> Inställningar – Tidsuppskattningar</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-slate-700">Alla tider är exempel och starkt kontextberoende. Kalibrera spelet till er målgrupp.</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BLOOM_STEPS.map(({ key }) => (
            <div key={key} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <StepBadge step={key} />
                <span className="text-sm font-medium tabular-nums">{times[key]} min</span>
              </div>
              <input type="range" min="10" max="600" step="10"
                     value={times[key]}
                     onChange={(e) => setTimes({ ...times, [key]: Number(e.target.value) })}
                     className="w-full" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" onClick={reset}>Återställ exempelvärden</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function App() {
  const [times, setTimes] = useState({ ...DEFAULT_TIME_TO_STEP });
  const total = Object.values(times).reduce((a,b)=>a+b,0);

  const tabs = [
    { value: "spela", label: "Spela", content: <IdentifyStepGame times={times} /> },
    { value: "tidstrappan", label: "Tidstrappan", content: <TimeTrappan times={times} /> },
    { value: "metoder", label: "Metoder", content: <ScenarioChooser times={times} /> },
    { value: "installningar", label: "Inställningar", content: <SettingsPanel times={times} setTimes={setTimes} /> },
    { value: "om", label: "Om", content: (
      <Card className="border-0 shadow">
        <CardHeader><CardTitle>Om spelet</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-700">
          <p>Workshop-app för att känna igen nivåerna i Blooms taxonomi och diskutera tid/metod för att nå nästa steg.</p>
          <p>Tidsvärdena är exempel och bör justeras efter målgrupp, ämne och kursdesign.</p>
          <div className="text-xs text-slate-500">Innehåll och verb bygger på sammanfattningar av Blooms reviderade taxonomi (2001).</div>
        </CardContent>
      </Card>
    )},
  ];
  const [tab, setTab] = useState("spela");

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 bg-gradient-to-br from-slate-50 to-white shadow">
          <CardHeader className="pb-2"><CardTitle className="text-2xl">Stegjakten – Blooms taxonomi</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-700">
            Lärande sker inte alltid i tydliga steg, men taxonomin hjälper oss planera undervisning och metoder.
            De högre stegen kräver ofta andra arbetssätt än de första.
          </CardContent>
        </Card>
        <div className="md:col-span-2">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            {BLOOM_STEPS.map(({ key, color }) => (
              <div key={key} className={classNames("rounded-2xl border p-3 text-center shadow","bg-gradient-to-b", color)}>
                <div className="mb-2 flex justify-center"><StepBadge step={key} /></div>
                <div className="text-xs text-slate-700">{Math.round(times[key]/60)} h {times[key]%60} min</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Tabs tabs={tabs} value={tab} onChange={setTab} />

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2"><RefreshCw className="h-3.5 w-3.5" /><span>Tips: Sätt en timer per fråga om du vill ha mer tempo.</span></div>
        <div>© {new Date().getFullYear()} – Blooms Taxonomi spel (workshop-prototyp)</div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Home,
  Info,
  Loader2,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";

/**
 * 해밀의 숲 — 9컬러 빛나미 감정여행기
 * 실행 가능한 App.jsx 완성본
 *
 * 필요 패키지:
 * - react
 * - lucide-react
 * - tailwindcss (기존 프로젝트 기준)
 *
 * 선택 사항:
 * - Gemini API Key가 있으면 AI 결과 생성
 * - 없으면 fallback 리딩 자동 생성
 */

const apiKey = ""; // Gemini API Key가 있으면 입력, 없으면 fallback 사용

// -----------------------------
// Config / Data
// -----------------------------

const COLORS = [
  {
    key: "pink",
    label: "핑크",
    hex: "#F7CAC9",
    aroma: "일라일랑",
    whisper: "봄바람에 흩날리는 부드러운 벚꽃과 포근한 코튼 향",
  },
  {
    key: "coral",
    label: "코랄",
    hex: "#FF6F61",
    aroma: "네롤리",
    whisper: "따뜻한 오후 햇살 아래 은은하게 번지는 달콤한 복숭아 향",
  },
  {
    key: "yellow",
    label: "옐로우",
    hex: "#F5DF4D",
    aroma: "라벤더",
    whisper: "기분이 환해지는 상큼한 레몬과 경쾌한 베르가못 향",
  },
  {
    key: "olive",
    label: "올리브",
    hex: "#717233",
    aroma: "베티버",
    whisper: "마음을 다독이는 쌉싸름한 녹차와 차분한 흙내음",
  },
  {
    key: "turquoise",
    label: "터쿠아이즈",
    hex: "#45B5AA",
    aroma: "로즈우드",
    whisper: "투명한 계곡물 위를 스치는 청량하고 시원한 바람 향",
  },
  {
    key: "magenta",
    label: "마젠타",
    hex: "#BE3455",
    aroma: "프랑킨센스",
    whisper: "깊은 숲속에서 피어난 매혹적이고 짙은 야생 장미 향",
  },
  {
    key: "blue",
    label: "블루",
    hex: "#0F4C81",
    aroma: "네롤리",
    whisper: "머리가 맑아지는 시원한 페퍼민트와 청량한 파도 내음",
  },
  {
    key: "copper",
    label: "쿠퍼",
    hex: "#C47E5A",
    aroma: "진저",
    whisper: "마음을 차분하게 가라앉히는 따뜻한 샌달우드와 시더우드 향",
  },
  {
    key: "navy",
    label: "네이비",
    hex: "#202A44",
    aroma: "프랑킨센스",
    whisper: "깊고 고요한 밤공기 속에 차분하게 스며드는 라벤더 향",
  },
  {
    key: "white",
    label: "화이트",
    hex: "#F4F5F0",
    aroma: "샌달우드",
    whisper: "갓 세탁한 하얀 린넨처럼 깨끗하고 순수한 은방울꽃 향",
  },
  {
    key: "red",
    label: "레드",
    hex: "#DA291C",
    aroma: "버가못",
    whisper: "열정을 깨우는 짙은 흙내음과 스파이시한 페퍼 향",
  },
  {
    key: "orange",
    label: "오렌지",
    hex: "#FF8200",
    aroma: "네롤리",
    whisper: "햇살을 머금은 싱그러운 오렌지와 달콤한 텐저린 향",
  },
  {
    key: "gold",
    label: "골드",
    hex: "#D4AF37",
    aroma: "버가못",
    whisper: "부드럽게 감싸는 달콤한 꿀과 풍요로운 일랑일랑 향",
  },
  {
    key: "green",
    label: "그린",
    hex: "#009473",
    aroma: "페퍼민트",
    whisper: "비 온 뒤 촉촉하게 젖은 숲속의 싱그러운 풀잎 향",
  },
  {
    key: "violet",
    label: "바이올렛",
    hex: "#5F4B8B",
    aroma: "샌달우드",
    whisper: "신비로운 안개 속에서 피어나는 우아한 자스민과 아이리스 향",
  },
  {
    key: "black",
    label: "블랙",
    hex: "#2D2926",
    aroma: "몰약",
    whisper: "세상의 소음을 덮어주는 묵직하고 깊은 패출리 향",
  },
];

const COLOR_MAP = Object.fromEntries(COLORS.map((c) => [c.key, c]));

const SLOT_LABELS = [
  "가장 먼저 올라온 감정",
  "이어지는 흐름",
  "지금의 중심",
  "머무는 감정",
  "반복되는 생각",
  "필요한 변화",
  "채우고 싶은 에너지",
  "익숙한 패턴",
  "이미 가진 힘",
];

const SLOT_GROUPS = [
  { title: "미래 에너지", start: 0, end: 2 },
  { title: "현재 상태", start: 2, end: 5 },
  { title: "필요한 에너지", start: 5, end: 7 },
  { title: "축적된 내면 자산", start: 7, end: 9 },
];

const READING_ORDER_MAP = {
  right: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  left: [8, 7, 6, 5, 4, 3, 2, 1, 0],
};

/**
 * 상단 바틀장 진열 구조
 * null 은 빈 진열 슬롯
 */
const BASE_RACK_SLOTS = [
  "pink",
  "coral",
  "yellow",
  "olive",
  "turquoise",
  "magenta",
  "blue",
  "copper",
  null,
  "navy",
  "white",
  null,
  "red",
  "orange",
  "gold",
  "green",
  "violet",
  "black",
];

const POSTCARD_THEMES = {
  forest: {
    name: "숲의 고요",
    gradient:
      "linear-gradient(180deg, rgba(29,42,35,0.75) 0%, rgba(34,51,43,0.88) 45%, rgba(18,24,22,0.98) 100%)",
    accent: "#97b69e",
  },
  warmth: {
    name: "태양의 바림",
    gradient:
      "linear-gradient(180deg, rgba(82,41,26,0.72) 0%, rgba(108,58,33,0.86) 40%, rgba(43,24,19,0.98) 100%)",
    accent: "#dca774",
  },
  bloom: {
    name: "꽃의 속삭임",
    gradient:
      "linear-gradient(180deg, rgba(76,42,58,0.70) 0%, rgba(101,52,76,0.84) 40%, rgba(33,20,27,0.98) 100%)",
    accent: "#d6a0b5",
  },
  deep: {
    name: "밤의 지혜",
    gradient:
      "linear-gradient(180deg, rgba(25,31,50,0.74) 0%, rgba(35,41,66,0.88) 45%, rgba(16,18,26,0.98) 100%)",
    accent: "#9aa5d4",
  },
  clarity: {
    name: "빛의 숨결",
    gradient:
      "linear-gradient(180deg, rgba(94,88,44,0.74) 0%, rgba(115,103,52,0.86) 40%, rgba(43,39,22,0.98) 100%)",
    accent: "#e1cb6a",
  },
};

// -----------------------------
// Helpers
// -----------------------------

function groupOfColor(key) {
  if (["red", "orange", "gold", "coral"].includes(key)) return "warmth";
  if (["pink", "magenta"].includes(key)) return "bloom";
  if (["green", "olive", "turquoise"].includes(key)) return "forest";
  if (["blue", "navy", "violet", "black"].includes(key)) return "deep";
  if (["yellow", "white"].includes(key)) return "clarity";
  return "forest";
}

function getMostFrequent(arr) {
  const map = {};
  arr.forEach((v) => {
    if (!v) return;
    map[v] = (map[v] || 0) + 1;
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

function buildPostcardTheme(orderedKeys) {
  const important = [
    ...orderedKeys.slice(2, 5),
    ...orderedKeys.slice(5, 7),
    ...orderedKeys.slice(7, 9),
  ].filter(Boolean);

  const groups = important.map(groupOfColor);
  const dominant = getMostFrequent(groups) || "forest";
  return POSTCARD_THEMES[dominant];
}

function getColorLabels(keys) {
  return keys
    .filter(Boolean)
    .map((key) => COLOR_MAP[key]?.label)
    .filter(Boolean);
}

function toneWordByGroup(group) {
  const map = {
    warmth: "따뜻한 생기",
    bloom: "다정한 결",
    forest: "숨 고르는 회복",
    deep: "깊은 통찰",
    clarity: "맑아지는 빛",
  };
  return map[group] || "고요한 흐름";
}

function generateSectionText(title, keys) {
  const labels = getColorLabels(keys);
  const groups = keys.filter(Boolean).map(groupOfColor);
  const dominant = getMostFrequent(groups) || "forest";
  const tone = toneWordByGroup(dominant);

  if (!labels.length) {
    return "아직 충분한 색이 모이지 않아 이 구간의 흐름을 조용히 기다리고 있어요.";
  }

  switch (title) {
    case "미래 에너지":
      return `${labels.join(", ")}의 흐름은 앞으로의 너에게 ${tone}를 건네고 있어. 서두르기보다, 네가 정말 닿고 싶은 방향을 조금 더 선명하게 비추는 에너지야.`;
    case "현재 상태":
      return `지금의 중심에는 ${labels.join(", ")}의 결이 머물고 있어. 겉으로는 괜찮아 보여도, 안쪽에서는 감정의 온도를 다시 맞추고 싶어 하는 마음이 천천히 드러나고 있구나.`;
    case "필요한 에너지":
      return `지금 너에게 필요한 건 ${labels.join(", ")}이 들려주는 ${tone}야. 더 애쓰는 힘보다, 너를 무너지지 않게 붙들어주는 회복의 결에 가까워 보여.`;
    case "축적된 내면 자산":
      return `${labels.join(", ")}은 네 안에 이미 쌓여 있는 힘을 보여줘. 네가 미처 의식하지 못해도, 오래 전부터 너를 버티게 해온 고유한 자원이 분명히 남아 있어.`;
    default:
      return `${labels.join(", ")}의 흐름이 지금의 마음에 의미 있는 결을 더하고 있어.`;
  }
}

function generateFallbackReading(selectedSlots, userName, handPreference) {
  const order = READING_ORDER_MAP[handPreference];
  const ordered = order.map((idx) => selectedSlots[idx]).filter(Boolean);

  const bridgeDominant = getMostFrequent(ordered.map(groupOfColor)) || "forest";
  const bridgeTone = toneWordByGroup(bridgeDominant);

  const sections = SLOT_GROUPS.map((group) => {
    const keys = order
      .slice(group.start, group.end)
      .map((idx) => selectedSlots[idx])
      .filter(Boolean);

    return {
      title: group.title,
      content: generateSectionText(group.title, keys),
    };
  });

  const currentCenter = ordered.slice(2, 5).filter(Boolean);
  const needCenter = ordered.slice(5, 7).filter(Boolean);
  const assetCenter = ordered.slice(7, 9).filter(Boolean);

  const currentWords = getColorLabels(currentCenter);
  const needWords = getColorLabels(needCenter);
  const assetWords = getColorLabels(assetCenter);

  const letter = [
    `오늘의 ${userName || "빛나미"}는 스스로를 다그치기보다, 마음의 결이 어디에 머물고 있는지 천천히 바라보는 중이었구나. 겉으로는 조용해 보여도 안쪽에서는 ${currentWords.join(", ") || "작은 빛들"} 같은 감정들이 서로 다른 속도로 흔들리고 있었을지도 몰라.`,
    `지금 너에게 필요한 건 더 큰 성취보다 ${needWords.join(", ") || "부드러운 숨"}이 건네는 회복이야. 오래 참고 버텨온 마음일수록, 누군가의 정답보다 내 안의 체온을 다시 느끼는 시간이 먼저 필요하거든.`,
    `다행인 건 네 안에는 이미 ${assetWords.join(", ") || "단단한 자원"}처럼 오래 쌓인 힘이 있다는 거야. 그래서 오늘의 흔들림이 곧 약함을 뜻하는 건 아니야. 오히려 너 자신을 더 깊이 이해하게 되는 과정일 수 있어.`,
    `그러니 오늘은 너무 멀리 가려 하지 않아도 괜찮아. 한 걸음만, 아주 다정한 방향으로 옮겨도 충분해. 너는 이미 너만의 속도로 아름답게 바림되고 있으니까.`,
  ];

  return {
    bridge: `지금의 너는 ${bridgeTone} 위에서 스스로를 다시 바라보는 중이야. 서두르지 않아도 괜찮아. 색들은 이미 네 마음의 결을 충분히 말해주고 있어.`,
    sections,
    letter,
  };
}

async function callGeminiReading(selectedSlots, userName, handPreference) {
  if (!apiKey) return null;

  const ordered = READING_ORDER_MAP[handPreference].map((idx, orderIdx) => {
    const key = selectedSlots[idx];
    const color = COLOR_MAP[key];
    return {
      slotNumber: orderIdx + 1,
      slotMeaning: SLOT_LABELS[orderIdx],
      color: color?.label || "없음",
      aroma: color?.aroma || "",
    };
  });

  const systemInstruction = `
너는 '해밀의 숲'의 감정 테라피스트다.
반드시 JSON 형식만 출력한다.
JSON 형식:
{
  "bridge": "...",
  "sections": [
    {"title":"미래 에너지","content":"..."},
    {"title":"현재 상태","content":"..."},
    {"title":"필요한 에너지","content":"..."},
    {"title":"축적된 내면 자산","content":"..."}
  ],
  "letter": ["문단1", "문단2", "문단3", "문단4"]
}

문체 규칙:
- 부드럽고 다정한 한국어
- '했구나', '일지도 몰라', '괜찮아' 같은 편지형 말투
- 감정을 단정하지 말 것
- 과하게 신비주의적이거나 예언처럼 말하지 말 것
`;

  const prompt = `
여행자 이름: ${userName || "빛나미"}
사용하는 손: ${handPreference}
9컬러 순서 정보:
${JSON.stringify(ordered, null, 2)}

이 정보를 바탕으로
1) bridge 한 문장
2) 네 개의 section
3) 나에게 보내는 편지 4문단
을 JSON으로 작성해줘.
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;

    return JSON.parse(match[0]);
  } catch (err) {
    console.error(err);
    return null;
  }
}

function safeOrderedSlots(selectedSlots, handPreference) {
  const order = READING_ORDER_MAP[handPreference];
  return order.map((idx) => selectedSlots[idx]);
}

function ensureHtml2Canvas() {
  return new Promise((resolve, reject) => {
    if (window.html2canvas) {
      resolve(window.html2canvas);
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://html2canvas.hertzen.com/dist/html2canvas.min.js";
    script.onload = () => resolve(window.html2canvas);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function findOriginalRackIndex(key) {
  return BASE_RACK_SLOTS.findIndex((item) => item === key);
}

function restoreToRack(key, rackSlots) {
  const nextRack = [...rackSlots];
  const originalIndex = findOriginalRackIndex(key);

  if (originalIndex !== -1 && nextRack[originalIndex] === null) {
    nextRack[originalIndex] = key;
    return nextRack;
  }

  const firstEmpty = nextRack.findIndex((v) => v === null);
  if (firstEmpty !== -1) nextRack[firstEmpty] = key;

  return nextRack;
}

// -----------------------------
// UI Components
// -----------------------------

function BottleIcon({ colorKey, small = false, label = "" }) {
  const color = COLOR_MAP[colorKey];
  const hex = color?.hex || "#ddd";

  return (
    <div
      className={`flex flex-col items-center justify-center ${
        small ? "w-10 h-16" : "w-14 h-24"
      } transition-all`}
    >
      <div
        className={`${
          small ? "w-3 h-1.5" : "w-4 h-2.5"
        } bg-gradient-to-r from-[#d4af37] via-[#f1d592] to-[#8a6d1a] rounded-t-[1px] border border-black/10`}
      />
      <div className={`${small ? "w-1.5 h-0.5" : "w-3 h-1"} bg-[#8a6d1a]`} />
      <div className="w-full flex-1 rounded-b-md rounded-t-sm shadow-2xl relative overflow-hidden bg-white/5 border border-white/20 backdrop-blur-[0.5px]">
        <div
          className="absolute bottom-0 left-0 w-full h-[82%]"
          style={{ backgroundColor: hex }}
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-white/40 blur-[0.5px]" />
        </div>
        <div className="absolute top-1 left-1.5 w-[25%] h-[85%] bg-white/25 rounded-full blur-[1.5px]" />
      </div>
      {label && (
        <span className="text-[10px] mt-2 font-bold text-[#8C7A6B] text-center">
          {label}
        </span>
      )}
    </div>
  );
}

function EmptyRackSlot() {
  return (
    <div className="w-12 h-18 rounded-2xl border border-white/20 bg-white/10 shadow-inner backdrop-blur-[1px]" />
  );
}

// -----------------------------
// Main App
// -----------------------------

export default function App() {
  const [step, setStep] = useState(1);
  const [userName, setUserName] = useState("");
  const [handPreference, setHandPreference] = useState("right");
  const [rackSlots, setRackSlots] = useState(BASE_RACK_SLOTS);
  const [selectedSlots, setSelectedSlots] = useState(Array(9).fill(null));
  const [hoveredSlotIndex, setHoveredSlotIndex] = useState(null);
  const [showBarimInfo, setShowBarimInfo] = useState(false);
  const [scentToast, setScentToast] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const postcardRef = useRef(null);
  const toastTimerRef = useRef(null);

  const selectedCount = selectedSlots.filter(Boolean).length;

  const visualSlotOrder = useMemo(() => {
    return handPreference === "left"
      ? [...Array(9)].map((_, i) => 8 - i)
      : [...Array(9)].map((_, i) => i);
  }, [handPreference]);

  const orderedSlots = useMemo(
    () => safeOrderedSlots(selectedSlots, handPreference),
    [selectedSlots, handPreference]
  );

  const postcardTheme = useMemo(
    () => buildPostcardTheme(orderedSlots),
    [orderedSlots]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setScentToast(message);
    toastTimerRef.current = setTimeout(() => setScentToast(null), 1400);
  };

  const handleGoMain = () => {
    setStep(1);
    setUserName("");
    setHandPreference("right");
    setRackSlots(BASE_RACK_SLOTS);
    setSelectedSlots(Array(9).fill(null));
    setHoveredSlotIndex(null);
    setAiResult(null);
    setScentToast(null);
  };

  const handleTapBottleFromRack = (key) => {
    const rackIndex = rackSlots.findIndex((v) => v === key);
    if (rackIndex === -1) return;

    const nextEmpty = selectedSlots.findIndex((v) => v === null);
    if (nextEmpty === -1) return;

    const nextRack = [...rackSlots];
    const nextSelected = [...selectedSlots];

    nextRack[rackIndex] = null;
    nextSelected[nextEmpty] = key;

    setRackSlots(nextRack);
    setSelectedSlots(nextSelected);

    const colorData = COLOR_MAP[key];
    if (colorData?.whisper) showToast(colorData.whisper);
  };

  const removeColorAtSelectedIndex = (selectedIndex) => {
    const key = selectedSlots[selectedIndex];
    if (!key) return;

    const nextSelected = [...selectedSlots];
    nextSelected[selectedIndex] = null;

    const nextRack = restoreToRack(key, rackSlots);

    setSelectedSlots(nextSelected);
    setRackSlots(nextRack);
  };

  const handleDragStart = (e, payload) => {
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOverSelectedSlot = (e, targetIndex) => {
    e.preventDefault();
    setHoveredSlotIndex(targetIndex);
  };

  const handleDragLeaveSelectedSlot = () => {
    setHoveredSlotIndex(null);
  };

  const handleDropToSelectedSlot = (e, targetIndex) => {
    e.preventDefault();
    setHoveredSlotIndex(null);

    let payload;
    try {
      payload = JSON.parse(e.dataTransfer.getData("application/json"));
    } catch {
      return;
    }

    if (!payload?.key) return;

    const { key, sourceType, sourceIndex } = payload;
    const nextRack = [...rackSlots];
    const nextSelected = [...selectedSlots];

    // 1) 상단 바틀장에서 하단 슬롯으로 드롭
    if (sourceType === "rack") {
      if (nextRack[sourceIndex] !== key) return;

      const existingIndexInSelected = nextSelected.indexOf(key);
      if (existingIndexInSelected !== -1) {
        nextSelected[existingIndexInSelected] = null;
      }

      const targetKey = nextSelected[targetIndex];

      // 먼저 드래그한 바틀 원래 자리 비움
      nextRack[sourceIndex] = null;

      // target 슬롯이 차 있으면 기존 바틀을 rack으로 복귀
      if (targetKey) {
        const restoredRack = restoreToRack(targetKey, nextRack);
        nextRack.splice(0, nextRack.length, ...restoredRack);
      }

      nextSelected[targetIndex] = key;

      setRackSlots(nextRack);
      setSelectedSlots(nextSelected);

      const colorData = COLOR_MAP[key];
      if (colorData?.whisper) showToast(colorData.whisper);
      return;
    }

    // 2) 하단 슬롯끼리 이동 => swap
    if (sourceType === "selected") {
      if (sourceIndex === targetIndex) return;
      if (nextSelected[sourceIndex] !== key) return;

      const targetKey = nextSelected[targetIndex];
      nextSelected[targetIndex] = key;
      nextSelected[sourceIndex] = targetKey || null;

      setSelectedSlots(nextSelected);
    }
  };

  const handleDropBackToRack = (e) => {
    e.preventDefault();
    setHoveredSlotIndex(null);

    let payload;
    try {
      payload = JSON.parse(e.dataTransfer.getData("application/json"));
    } catch {
      return;
    }

    if (!payload?.key) return;

    const { key, sourceType, sourceIndex } = payload;
    if (sourceType !== "selected") return;
    if (selectedSlots[sourceIndex] !== key) return;

    const nextSelected = [...selectedSlots];
    nextSelected[sourceIndex] = null;

    const nextRack = restoreToRack(key, rackSlots);

    setSelectedSlots(nextSelected);
    setRackSlots(nextRack);
  };

  const callAIReading = async () => {
    setStep(4);
    setIsAiGenerating(true);

    try {
      let result = null;

      if (apiKey) {
        result = await callGeminiReading(selectedSlots, userName, handPreference);
      }

      if (!result) {
        await new Promise((r) => setTimeout(r, 900));
        result = generateFallbackReading(selectedSlots, userName, handPreference);
      }

      setAiResult(result);
      setStep(5);
    } catch (e) {
      console.error(e);
      setAiResult(generateFallbackReading(selectedSlots, userName, handPreference));
      setStep(5);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const saveAsImage = async () => {
    if (!postcardRef.current) return;

    setIsSaving(true);
    try {
      const html2canvas = await ensureHtml2Canvas();
      await new Promise((r) => setTimeout(r, 250));

      const canvas = await html2canvas(postcardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `해밀의숲_감정여행기_${userName || "빛나미"}.png`;
      link.click();
    } catch (e) {
      console.error(e);
      alert("이미지 저장 중 문제가 발생했어요.");
    } finally {
      setIsSaving(false);
    }
  };

  const currentCenterColor = COLOR_MAP[orderedSlots[3]];

  return (
    <div className="min-h-screen bg-[#FDFBF9] text-[#4A4036] font-sans pb-20 relative overflow-x-hidden">
      {/* Toast */}
      {scentToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-2 duration-300 pointer-events-none">
          <div className="bg-[#3B342F]/90 backdrop-blur-md text-[#FAF8F5] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-white/10">
            <Sparkles size={14} className="text-[#CBA887]" />
            <p className="text-[13px] font-medium tracking-tight">{scentToast}</p>
          </div>
        </div>
      )}

      {/* Barim Modal */}
      {showBarimInfo && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] shadow-2xl max-w-sm w-full p-8 relative border border-[#EBE5DE]">
            <button
              onClick={() => setShowBarimInfo(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-transform hover:rotate-90"
            >
              <X size={24} />
            </button>
            <h4 className="text-xl font-serif font-bold mb-6 text-[#4A4036]">
              바림이란?
            </h4>
            <div className="text-[15px] leading-[1.9] text-[#6B5E54] space-y-4 break-keep">
              <p>
                바림은 민화의 채색 방식 중 하나로, 색을 한 번에 채우는 것이 아니라
                여러 번 겹쳐 스며들게 하며 천천히 깊이와 결을 만들어가는 표현입니다.
              </p>
              <p>
                해밀의 9컬러 감정여행기에서 바림은{" "}
                <span className="font-bold text-[#CBA887]">
                  내 마음의 색을 서두르지 않고 천천히 마주하며, 감정을 다정하게
                  들여다보는 시간
                </span>
                을 뜻합니다.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="max-w-[560px] mx-auto pt-20 px-6 animate-in fade-in duration-700">
          <header className="text-center mb-16 space-y-2">
            <h1 className="text-sm font-serif tracking-[0.6em] text-[#CBA887] uppercase">
              Haemil&apos;s Forest
            </h1>
            <h2 className="text-4xl font-serif text-[#4A4036] tracking-tighter">
              빛나미 감정여행기
            </h2>
            <p className="text-[#8C7A6B] text-[16px] italic mt-4">
              숲에서 한나절, 당신의 오늘을 채색합니다.
            </p>
          </header>

          <div className="bg-white p-10 rounded-[48px] shadow-sm border border-[#F0EDE8] space-y-10">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold text-[#DCD3C9] uppercase tracking-widest">
                Journey Start
              </span>
              <h3 className="text-xl font-serif font-bold text-[#4A4036]">
                감정여행 체크인
              </h3>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-[#A69382] mb-3 ml-1">
                  여행자의 이름 또는 애칭
                </label>
                <div className="relative">
                  <UserCheck
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#BCA999]"
                    size={18}
                  />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="이름 또는 애칭을 적어주세요"
                    className="w-full pl-11 pr-4 py-4 bg-[#FAF8F5] rounded-2xl border border-[#EBE5DE] text-center text-lg focus:outline-none focus:border-[#CBA887] transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#A69382] mb-3 ml-1">
                  주로 사용하는 손
                </label>
                <div className="bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#EBE5DE] flex gap-1 shadow-inner">
                  <button
                    onClick={() => setHandPreference("left")}
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                      handPreference === "left"
                        ? "bg-[#4A4036] text-white shadow-lg"
                        : "text-[#DCD3C9]"
                    }`}
                  >
                    왼손
                  </button>
                  <button
                    onClick={() => setHandPreference("right")}
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                      handPreference === "right"
                        ? "bg-[#4A4036] text-white shadow-lg"
                        : "text-[#DCD3C9]"
                    }`}
                  >
                    오른손
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!userName.trim()}
              className="w-full py-6 rounded-3xl bg-[#4A4036] text-white font-bold text-xl shadow-2xl disabled:bg-gray-100 transition-all hover:scale-[1.01]"
            >
              마음바림 시작하기
            </button>

            <div className="text-center">
              <button
                onClick={() => setShowBarimInfo(true)}
                className="inline-flex items-center gap-2 text-[12px] text-[#A69382] border-b border-[#EBE5DE] pb-0.5 hover:text-[#4A4036] transition-colors italic"
              >
                <Info size={14} />
                “바림”이 무엇인가요?
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="max-w-[760px] mx-auto px-4 pt-10 pb-20 animate-in fade-in duration-500 space-y-10">
          {/* 상단 소개 */}
          <div className="text-center relative max-w-[660px] mx-auto">
            <button
              onClick={handleGoMain}
              className="absolute left-0 top-0 text-[#8C7A6B] p-2 hover:bg-white rounded-full"
            >
              <Home size={22} />
            </button>

            <h1 className="text-sm font-serif tracking-[0.45em] text-[#CBA887] uppercase mb-2">
              Haemil&apos;s Forest
            </h1>
            <h2 className="text-3xl font-serif font-bold text-[#4A4036]">
              빛나미 감정여행기
            </h2>
            <p className="text-[#4A4036] mt-4 text-lg font-medium">
              마음에 담기는 색을 하나씩 놓아보세요 🌿
            </p>
            <p className="text-[#A69382] mt-2 text-sm">
              탭하면 자동으로, 드래그하면 원하는 자리에 놓을 수 있어요.
            </p>
          </div>

          {/* 중앙 바틀장 */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropBackToRack}
            className="max-w-[660px] mx-auto bg-[#111111] rounded-[42px] border-[10px] border-[#1f1f1f] p-5 shadow-[0_28px_60px_rgba(0,0,0,0.22)]"
          >
            <div className="rounded-[28px] bg-[radial-gradient(circle_at_center,_#ffffff_0%,_#fbfbfb_38%,_#f2f2f2_100%)] shadow-inner min-h-[330px] px-4 py-5 flex flex-col justify-between">
              {[0, 1, 2].map((row) => {
                const rowStart = row * 6;
                const rowItems = rackSlots.slice(rowStart, rowStart + 6);

                return (
                  <div
                    key={row}
                    className="grid grid-cols-6 gap-3 sm:gap-4 justify-items-center items-end"
                  >
                    {rowItems.map((key, colIdx) => {
                      const rackIndex = rowStart + colIdx;

                      return (
                        <div
                          key={rackIndex}
                          className="w-14 sm:w-16 h-24 sm:h-28 flex items-end justify-center relative"
                        >
                          {/* 슬롯 홀더 */}
                          <div className="absolute bottom-0 w-12 sm:w-14 h-16 sm:h-[74px] rounded-2xl border border-[#e8e8e8] bg-white/45 shadow-inner backdrop-blur-[1px]" />

                          {key ? (
                            <button
                              draggable
                              onDragStart={(e) =>
                                handleDragStart(e, {
                                  key,
                                  sourceType: "rack",
                                  sourceIndex: rackIndex,
                                })
                              }
                              onClick={() => handleTapBottleFromRack(key)}
                              className="relative z-10 transition-all hover:scale-105 active:scale-95"
                              title={`${COLOR_MAP[key]?.label} 바틀`}
                            >
                              <BottleIcon colorKey={key} />
                            </button>
                          ) : (
                            <div className="relative z-10 opacity-45">
                              <EmptyRackSlot />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 하단 큰 카드 */}
          <div className="max-w-[720px] mx-auto bg-white rounded-[38px] shadow-sm border border-[#F0EDE8] p-7 sm:p-10">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h3 className="text-2xl font-serif font-bold">마음의 온도</h3>
                <p className="text-[#A69382] text-xs mt-1">
                  위에서 빠진 색들이 이곳에 차곡차곡 놓입니다.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex gap-1">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < selectedCount ? "bg-[#D98A6C]" : "bg-[#EFE7DF]"
                      }`}
                    />
                  ))}
                </div>
                <div>
                  <span className="text-[#8C7A6B] font-serif font-bold text-3xl">
                    {selectedCount}
                  </span>
                  <span className="text-[#DCD3C9] text-lg font-bold">/9</span>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] bg-[#FBF8F5] border border-[#F0E8E0] p-5 sm:p-7">
              <div className="grid grid-cols-3 md:grid-cols-9 gap-4">
                {visualSlotOrder.map((logicalIndex) => {
                  const key = selectedSlots[logicalIndex];
                  const hovered = hoveredSlotIndex === logicalIndex;

                  return (
                    <div
                      key={logicalIndex}
                      className="flex flex-col items-center gap-3"
                    >
                      <div
                        onDragOver={(e) =>
                          handleDragOverSelectedSlot(e, logicalIndex)
                        }
                        onDragLeave={handleDragLeaveSelectedSlot}
                        onDrop={(e) =>
                          handleDropToSelectedSlot(e, logicalIndex)
                        }
                        className={`w-16 h-24 rounded-[18px] flex items-center justify-center transition-all ${
                          hovered
                            ? "bg-[#FFF4EE] border-2 border-[#D98A6C] scale-[1.04]"
                            : key
                              ? "bg-white border border-[#EFE7DF] shadow-sm"
                              : "bg-white/70 border-2 border-dashed border-[#E5DAD0]"
                        }`}
                      >
                        {key ? (
                          <button
                            draggable
                            onDragStart={(e) =>
                              handleDragStart(e, {
                                key,
                                sourceType: "selected",
                                sourceIndex: logicalIndex,
                              })
                            }
                            onDoubleClick={() =>
                              removeColorAtSelectedIndex(logicalIndex)
                            }
                            className="transition-transform hover:scale-105"
                            title="더블클릭하면 다시 꺼낼 수 있어요"
                          >
                            <BottleIcon colorKey={key} small />
                          </button>
                        ) : (
                          <span className="text-[#D5C8BC] text-sm font-bold">
                            {logicalIndex + 1}
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] text-[#A69382] font-bold text-center leading-tight w-16 min-h-[34px] flex items-center justify-center px-1 break-keep">
                        {SLOT_LABELS[logicalIndex]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-center text-[12px] text-[#B7A99C] mt-6">
                더블클릭하면 다시 꺼낼 수 있어요
              </p>
            </div>

            <button
              onClick={() => setStep(3)}
              disabled={selectedCount < 9}
              className="w-full py-6 mt-8 rounded-3xl bg-[#4A4036] text-white font-bold text-xl shadow-2xl disabled:bg-gray-100 flex items-center justify-center gap-3 transition-all active:scale-95"
            >
              <Sparkles
                size={22}
                className={selectedCount === 9 ? "text-amber-300 animate-pulse" : "opacity-20"}
              />
              여행의 결과 마주하기
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="max-w-[540px] mx-auto min-h-[80vh] flex items-center px-6 animate-in zoom-in-95 duration-500">
          <div className="bg-white w-full p-12 rounded-[48px] shadow-2xl border border-[#F0EDE8] text-center space-y-8">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 text-[#8C7A6B] font-bold text-sm"
            >
              <ArrowLeft size={16} />
              다시 놓아보기
            </button>

            <h3 className="text-2xl font-serif font-bold">바림의 결</h3>
            <p className="text-[#8C7A6B] leading-[2.2] text-lg font-serif italic">
              선명한 빛들이 차곡차곡 쌓이며 아주 깊은 곳까지 채워지고 있어요.
              <br />
              이제는 은은한 향기처럼 가벼워진 마음이
              <br />
              머물고 있는지도 몰라요.
            </p>
            <button
              onClick={callAIReading}
              className="w-full py-6 rounded-3xl bg-[#4A4036] text-white font-bold text-xl shadow-xl transition-all hover:scale-[1.01]"
            >
              마음 흐름 읽어보기
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="max-w-[540px] mx-auto min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
          {isAiGenerating && (
            <>
              <Loader2 className="w-12 h-12 text-[#4A4036] animate-spin mb-8" />
              <h2 className="text-2xl font-serif text-[#4A4036] mb-3">
                숲 가이드가 오늘을 기록하고 있습니다...
              </h2>
            </>
          )}
        </div>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <div className="max-w-[860px] mx-auto px-4 pt-10 pb-24 space-y-16 animate-in fade-in duration-700">
          <div className="flex justify-between items-center px-2">
            <button
              onClick={() => setStep(2)}
              className="flex items-center gap-2 text-[#8C7A6B] font-bold text-sm hover:text-[#4A4036]"
            >
              <ArrowLeft size={18} />
              다시 구성
            </button>
            <button
              onClick={handleGoMain}
              className="flex items-center gap-2 text-[#8C7A6B] font-bold text-sm hover:text-[#4A4036]"
            >
              <Home size={18} />
              처음으로
            </button>
          </div>

          <section className="text-center space-y-4">
            <h1 className="text-3xl font-serif font-bold">
              당신의 색이 들려주는 이야기
            </h1>
            <p className="text-[#CBA887] font-medium italic">
              지금의 흐름을 천천히 만나보세요
            </p>

            <div
              className={`flex justify-center gap-2 py-8 ${
                handPreference === "left" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {orderedSlots.map((key, i) =>
                key ? <BottleIcon key={i} colorKey={key} small /> : null
              )}
            </div>

            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-[#F0EDE8] max-w-2xl mx-auto">
              <h4 className="text-xl font-serif leading-relaxed italic">
                “{aiResult?.bridge || "당신의 마음은 지금 새로운 조화를 찾고 있네요."}”
              </h4>

              <div className="mt-8 pt-6 border-t border-[#FAF8F5] flex flex-col items-center gap-2">
                <span className="text-[11px] font-bold text-[#A69382]">
                  현재의 에너지에 가까운 향
                </span>
                <div className="text-rose-500 font-bold bg-rose-50 px-4 py-2 rounded-full text-sm">
                  Aroms Natur {currentCenterColor?.aroma || "라벤더"}
                </div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SLOT_GROUPS.map((group, gIdx) => {
              const groupKeys = orderedSlots.slice(group.start, group.end);
              const sectionData = aiResult?.sections?.[gIdx] || {
                title: group.title,
                content: "리딩 내용을 불러오는 중입니다.",
              };

              return (
                <div
                  key={gIdx}
                  className="bg-white p-10 rounded-[40px] border-t-4 border-[#F0EDE8] hover:border-[#CBA887] transition-all"
                >
                  <h5 className="font-serif font-bold text-lg mb-6">
                    {sectionData.title}
                  </h5>
                  <div className="flex gap-4 mb-8">
                    {groupKeys.map((k, i) =>
                      k ? (
                        <BottleIcon
                          key={i}
                          colorKey={k}
                          small
                          label={COLOR_MAP[k]?.label || ""}
                        />
                      ) : null
                    )}
                  </div>
                  <p className="text-[14.5px] leading-[2.1] text-[#6B5E54] italic break-keep">
                    {sectionData.content}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="pt-8">
            <div className="flex justify-center mb-8">
              <button
                onClick={saveAsImage}
                disabled={isSaving}
                className="bg-[#4A4036] text-white px-10 py-5 rounded-full shadow-2xl font-bold text-lg flex items-center gap-3 hover:bg-black transition-all"
              >
                {isSaving ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Download size={20} />
                )}
                엽서로 저장하기
              </button>
            </div>

            <div
              ref={postcardRef}
              className="relative rounded-[48px] overflow-hidden shadow-2xl min-h-[1100px] flex flex-col text-[#F5F1EB] mx-auto max-w-[750px] bg-[#2D2824]"
            >
              {/* 배경 */}
              <div
                className="absolute inset-0"
                style={{ background: postcardTheme.gradient }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12)_0%,_rgba(255,255,255,0.02)_26%,_transparent_52%)]" />
              <div className="absolute -top-8 -right-10 w-56 h-56 rounded-full bg-white/5 blur-3xl" />
              <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black/40 to-transparent" />

              <div className="relative z-10 p-16 flex flex-col flex-1">
                <div className="text-center mb-16 space-y-2 opacity-90">
                  <p className="text-[11px] tracking-[0.5em] font-serif uppercase text-[#CBA887]">
                    [ 나에게 보내는 편지 ]
                  </p>
                  <p className="text-[10px] tracking-[0.3em] font-light">
                    [ 9컬러 빛나미 감정여행기 ]
                  </p>
                </div>

                <div
                  className={`flex justify-center gap-2 mb-20 pb-12 border-b border-white/10 ${
                    handPreference === "left" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {orderedSlots.map((key, idx) =>
                    key ? <BottleIcon key={idx} colorKey={key} small /> : null
                  )}
                </div>

                <div className="flex-1 font-serif px-4">
                  <h4 className="text-2xl mb-14 text-white italic tracking-wide">
                    TO. 나의 빛나미 {userName || "빛나미"}에게
                  </h4>

                  <div className="space-y-12 text-[17px] leading-[2.6] text-[#E8D7C8] break-keep italic whitespace-pre-wrap pl-6 border-l border-white/5">
                    {(aiResult?.letter || []).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>

                <div className="mt-32 pt-14 border-t border-white/10 flex justify-between items-end gap-8">
                  <p className="text-[10px] text-white/35 text-left leading-relaxed">
                    오늘의 배경은 “{postcardTheme.name}”의 결을 담고 있어요.
                    <br />
                    존재만으로 충분한 오늘에게, 해밀의 숲이 마음을 전합니다.
                  </p>

                  <div className="text-right">
                    <p
                      className="text-lg mb-4 italic"
                      style={{ color: postcardTheme.accent }}
                    >
                      you are my best friend
                    </p>
                    <p className="text-white text-3xl font-serif tracking-wide font-light">
                      존재만으로 빛나는 {userName || "빛나미"}.
                    </p>
                    <p className="text-[#C7B09C] text-[11px] mt-8 uppercase tracking-[0.5em] opacity-70">
                      해밀의 숲 해밀지기 드림
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <style>{`
        * {
          -webkit-tap-highlight-color: transparent;
        }
      `}</style>
    </div>
  );
}

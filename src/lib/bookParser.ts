export interface Paragraph {
  type: "heading" | "chapter" | "text" | "blank";
  content: string;
  index: number;
}

export interface Chapter {
  id: string;
  title: string;
  number: number;
  paragraphs: Paragraph[];
  startIndex: number; // global paragraph index
}

export interface ParsedBook {
  chapters: Chapter[];
  totalParagraphs: number;
  hasChapters: boolean;
}

const CHAPTER_PATTERNS = [
  /^(chapter|chapitre|chap\.?|livre|book|part|partie|tome)\s+([IVXLCDM]+|\d+|premier|deuxième|troisième|quatrième|cinquième|sixième|septième|huitième|neuvième|dixième|onzième|douzième)\b/i,
  /^([IVXLCDM]+\.)?\s*(CHAPTER|CHAPITRE|LIVRE|TOME)\s+([IVXLCDM]+|\d+)/i,
  /^(PROLOGUE|EPILOGUE|ÉPILOGUE|INTRODUCTION|CONCLUSION|PRÉFACE|PREFACE|FOREWORD|SOMMAIRE|TABLE DES MATIÈRES|CONTENTS|INDEX)$/i,
  /^\*{3,}$/, // *** separators
];

const isChapterHeading = (line: string): boolean => {
  const trimmed = line.trim();
  if (trimmed.length > 120) return false;
  return CHAPTER_PATTERNS.some(p => p.test(trimmed));
};

const isGeneralHeading = (line: string): boolean => {
  const t = line.trim();
  if (t.length === 0 || t.length > 80) return false;
  // All caps line shorter than 60 chars
  if (t === t.toUpperCase() && t.length > 3 && /[A-Z]/.test(t)) return true;
  // Roman numerals only
  if (/^[IVXLCDM]+\.?\s*$/.test(t)) return true;
  return false;
};

export function parseGutenbergText(rawText: string): ParsedBook {
  // 1. Strip Gutenberg header/footer
  let text = rawText;
  const startMarkers = [
    "*** START OF THE PROJECT GUTENBERG",
    "*** START OF THIS PROJECT GUTENBERG",
    "***START OF THE PROJECT GUTENBERG",
  ];
  for (const m of startMarkers) {
    const idx = text.toUpperCase().indexOf(m);
    if (idx !== -1) {
      text = text.slice(text.indexOf("\n", idx) + 1);
      break;
    }
  }
  const endMarkers = [
    "*** END OF THE PROJECT GUTENBERG",
    "*** END OF THIS PROJECT GUTENBERG",
    "***END OF THE PROJECT GUTENBERG",
  ];
  for (const m of endMarkers) {
    const idx = text.toUpperCase().indexOf(m);
    if (idx !== -1) { text = text.slice(0, idx); break; }
  }

  // 2. Split into raw paragraphs (double newline)
  const rawParas = text
    .split(/\n{2,}/)
    .map(p => p.trim().replace(/\r?\n/g, " ").replace(/\s+/g, " "))
    .filter(p => p.length > 0);

  // 3. Classify each paragraph
  const classified: Paragraph[] = rawParas.map((content, index) => {
    if (isChapterHeading(content)) return { type: "chapter", content, index };
    if (isGeneralHeading(content)) return { type: "heading", content, index };
    if (content.length < 5) return { type: "blank", content, index };
    return { type: "text", content, index };
  });

  // 4. Group into raw chapters
  const rawChapters: Chapter[] = [];
  let currentChapter: Chapter | null = null;
  let chapterNum = 0;

  for (const para of classified) {
    if (para.type === "chapter" || (para.type === "heading" && rawChapters.length === 0)) {
      chapterNum++;
      currentChapter = {
        id: `ch-${chapterNum}`,
        title: para.content.replace(/^\*+$/, `Section ${chapterNum}`),
        number: chapterNum,
        paragraphs: [],
        startIndex: para.index,
      };
      rawChapters.push(currentChapter);
    } else {
      if (!currentChapter) {
        currentChapter = {
          id: "ch-intro",
          title: "Introduction",
          number: 0,
          paragraphs: [],
          startIndex: 0,
        };
        rawChapters.push(currentChapter);
      }
      if (para.type !== "blank") {
        currentChapter.paragraphs.push(para);
      }
    }
  }

  // 4.5. Clean up TOC/Empty chapters
  const chapters: Chapter[] = [];
  let tocBuffer: Paragraph[] = [];

  for (let i = 0; i < rawChapters.length; i++) {
    const c = rawChapters[i];
    const isShort = c.paragraphs.length < 5;
    const nextIsShort = i < rawChapters.length - 1 && rawChapters[i+1].paragraphs.length < 5;

    // If it's a very short chapter surrounded by other short chapters, it's a TOC entry
    if (isShort && (nextIsShort || tocBuffer.length > 0)) {
      tocBuffer.push({ type: "heading", content: c.title, index: c.startIndex });
      tocBuffer.push(...c.paragraphs);
    } else {
      // Flush TOC buffer
      if (tocBuffer.length > 0) {
        if (chapters.length === 0) {
          chapters.push({ id: "ch-toc", title: "Sommaire", number: 0, paragraphs: tocBuffer, startIndex: tocBuffer[0].index });
        } else {
          chapters[chapters.length - 1].paragraphs.push(...tocBuffer);
        }
        tocBuffer = [];
      }
      chapters.push(c);
    }
  }
  if (tocBuffer.length > 0) {
    if (chapters.length === 0) chapters.push({ id: "ch-toc", title: "Sommaire", number: 0, paragraphs: tocBuffer, startIndex: tocBuffer[0].index });
    else chapters[chapters.length - 1].paragraphs.push(...tocBuffer);
  }

  // Re-number chapters properly after cleanup
  chapters.forEach((c, idx) => {
    c.id = `ch-${idx}`;
    c.number = idx;
  });

  // 5. If no chapters detected, create artificial ones of ~20 paragraphs
  const hasChapters = chapters.length > 1 && chapters.some(c => c.paragraphs.length > 0);

  if (!hasChapters) {
    const textParas = classified.filter(p => p.type === "text" || p.type === "heading");
    const chunkSize = 20;
    const autoChapters: Chapter[] = [];
    for (let i = 0; i < textParas.length; i += chunkSize) {
      const num = Math.floor(i / chunkSize) + 1;
      autoChapters.push({
        id: `ch-${num}`,
        title: `Section ${num}`,
        number: num,
        paragraphs: textParas.slice(i, i + chunkSize),
        startIndex: textParas[i]?.index ?? 0,
      });
    }
    return {
      chapters: autoChapters,
      totalParagraphs: textParas.length,
      hasChapters: false,
    };
  }

  const totalParagraphs = chapters.reduce((s, c) => s + c.paragraphs.length, 0);
  return { chapters, totalParagraphs, hasChapters };
}

export interface TabToken {
  text: string;
  fret: number | null;
  col: number;
  string: number;
}

export interface TabRow {
  label: string;
  string: number;
  content: string;
  tokens: TabToken[];
}

export interface TabSystem {
  id: number;
  rows: TabRow[];
}

export type TabBlock =
  | { type: "text"; text: string }
  | { type: "system"; system: TabSystem };

const STRING_INDEX: Record<string, number> = {
  e: 0,
  B: 1,
  G: 2,
  D: 3,
  A: 4,
  E: 5,
};

const STRING_ROW = /^\s*([eBGDAE])\s*\|(.*)$/;

export function parseTablature(text: string): TabBlock[] {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: TabBlock[] = [];
  let currentRows: TabRow[] = [];
  let systemId = 0;

  const flushSystem = () => {
    if (currentRows.length === 0) return;
    blocks.push({ type: "system", system: { id: systemId, rows: currentRows } });
    systemId += 1;
    currentRows = [];
  };

  for (const line of lines) {
    const match = line.match(STRING_ROW);
    if (match) {
      const label = match[1];
      const content = match[2];
      const string = STRING_INDEX[label] ?? 0;
      const tokens: TabToken[] = [];
      const tokenRegex = /\d{1,2}|x/gi;
      let tokenMatch: RegExpExecArray | null;
      while ((tokenMatch = tokenRegex.exec(content)) !== null) {
        const tokenText = tokenMatch[0];
        tokens.push({
          text: tokenText,
          fret: tokenText.toLowerCase() === "x" ? null : Number(tokenText),
          col: tokenMatch.index,
          string,
        });
      }
      currentRows.push({ label, string, content, tokens });
    } else {
      flushSystem();
      if (line.trim().length > 0) {
        blocks.push({ type: "text", text: line });
      }
    }
  }
  flushSystem();
  return blocks;
}

export function tabNoteCount(blocks: TabBlock[]): number {
  return blocks.reduce(
    (total, block) =>
      total +
      (block.type === "system"
        ? block.system.rows.reduce((rowTotal, row) => rowTotal + row.tokens.length, 0)
        : 0),
    0,
  );
}

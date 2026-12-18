const VALID_ROLES = new Set(['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper']);

export const EXPORT_COLUMNS = [
  'id',
  'player_name',
  'nationality',
  'age',
  'role',
  'batting_style',
  'bowling_style',
  'base_price',
  'image_url',
  'matches',
  'runs',
  'wickets',
  'strike_rate',
  'economy',
  'batting_avg',
  'rating',
];

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCsvText(csvText) {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one player row.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  if (!headers.includes('player_name') && !headers.includes('name')) {
    throw new Error('CSV header must include a "player_name" (or "name") column.');
  }

  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    if (values.length === 1 && values[0] === '') continue;
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] !== undefined ? values[idx] : '';
    });
    rows.push(obj);
  }
  return rows;
}

export function normalizePlayerRows(rawInput) {
  let rawRows = rawInput;
  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim();
    if (!trimmed) throw new Error('Input is empty.');
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      rawRows = Array.isArray(parsed) ? parsed : parsed.players || [parsed];
    } else {
      rawRows = parseCsvText(trimmed);
    }
  }

  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    throw new Error('No player records found in the uploaded data.');
  }

  const normalized = [];
  const errors = [];

  rawRows.forEach((row, index) => {
    const rowNum = index + 1;
    const name = String(row.player_name ?? row.name ?? '').trim();
    if (!name) {
      errors.push(`Row ${rowNum}: Missing player_name.`);
      return;
    }

    const toNum = (val, fallback = undefined) => {
      if (val === undefined || val === null || val === '') return fallback;
      const n = Number(val);
      return Number.isFinite(n) ? n : fallback;
    };

    const rawRole = row.role ? String(row.role).trim() : undefined;
    let role = rawRole;
    if (rawRole) {
      const match = [...VALID_ROLES].find(
        (r) => r.toLowerCase() === rawRole.toLowerCase()
      );
      if (!match) {
        errors.push(
          `Row ${rowNum} (${name}): Invalid role "${rawRole}". Expected Batsman, Bowler, All-rounder, or Wicketkeeper.`
        );
        return;
      }
      role = match;
    }

    const entry = {
      id: toNum(row.id),
      player_name: name,
      nationality: row.nationality ? String(row.nationality).trim() : undefined,
      age: toNum(row.age),
      role,
      batting_style: row.batting_style ? String(row.batting_style).trim() : undefined,
      bowling_style: row.bowling_style ? String(row.bowling_style).trim() : undefined,
      base_price: toNum(row.base_price),
      image_url: row.image_url ? String(row.image_url).trim() : undefined,
      matches: toNum(row.matches),
      runs: toNum(row.runs),
      wickets: toNum(row.wickets),
      strike_rate: toNum(row.strike_rate),
      economy: toNum(row.economy),
      batting_avg: toNum(row.batting_avg),
      rating: toNum(row.rating),
      set_name: row.set_name ? String(row.set_name).trim() : undefined,
    };

    normalized.push(entry);
  });

  if (errors.length > 0 && normalized.length === 0) {
    throw new Error(errors.slice(0, 3).join(' '));
  }

  return { normalized, errors };
}

export function playersToCsv(players) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = EXPORT_COLUMNS.join(',');
  const lines = players.map((p) =>
    EXPORT_COLUMNS.map((col) => escapeCell(p[col])).join(',')
  );
  return [header, ...lines].join('\n');
}

export function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

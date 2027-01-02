// Booboink Universal Edition · micv389 · v2.1.0 — Fork von SlimeCodex/Booboink (MIT)
// Automatic seasonal & international holiday calendar (supports movable holidays: Lunar New Year, Carnival, Easter, Diwali, Thanksgiving).

const LUNAR_NEW_YEAR = {
  2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26],
  2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11],
  2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28],
  2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12],
};

const DIWALI = {
  2025: [10, 20], 2026: [11, 8], 2027: [10, 29], 2028: [10, 17],
  2029: [11, 5], 2030: [10, 26], 2031: [11, 14], 2032: [11, 2],
  2033: [10, 22], 2034: [11, 10], 2035: [10, 30], 2036: [10, 19],
  2037: [11, 7], 2038: [10, 27], 2039: [10, 17], 2040: [11, 4],
};

export function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export function getThanksgivingUS(year) {
  // 4th Thursday in November
  const nov1 = new Date(year, 10, 1);
  const offset = (4 - nov1.getDay() + 7) % 7;
  return new Date(year, 10, 1 + offset + 21);
}

function daysDiff(a, b) {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86400000);
}

export function detectSeasonEvent(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const md = m * 100 + d;

  const easter = getEasterSunday(y);
  const diffEaster = daysDiff(now, easter);
  const thanksgiving = getThanksgivingUS(y);
  const diffThanks = daysDiff(now, thanksgiving);

  const lnyEntry = LUNAR_NEW_YEAR[y];
  const diffLny = lnyEntry ? daysDiff(now, new Date(y, lnyEntry[0] - 1, lnyEntry[1])) : 999;

  const diwaliEntry = DIWALI[y];
  const diffDiwali = diwaliEntry ? daysDiff(now, new Date(y, diwaliEntry[0] - 1, diwaliEntry[1])) : 999;

  // 1. Silvester & Neujahr (28. Dez – 1. Jan; ab 2. Jan greift Winter)
  if (md >= 1228 || md <= 101) {
    return { id: "newyear", theme: "newyear", label: "Silvester & Neujahr", range: "28.12. – 01.01." };
  }
  // 2. Weihnachten & Advent (1. Dez – 27. Dez)
  if (md >= 1201 && md <= 1227) {
    return { id: "christmas", theme: "christmas", label: "Weihnachten & Advent", range: "01.12. – 27.12." };
  }
  // 3. Valentinstag Kernzeit (13. – 15. Feb)
  if (md >= 213 && md <= 215) {
    return { id: "valentine", theme: "valentine", label: "Valentinstag", range: "10.02. – 16.02." };
  }
  // 4. Chinesisches Neujahr / Lunar New Year (beweglich: -2 bis +4 Tage)
  if (diffLny >= -2 && diffLny <= 4) {
    return { id: "lunarnewyear", theme: "lunarnewyear", label: "Lunar New Year", range: "Chinesisches Neujahr", rangeKey: "seasonRange_lny" };
  }
  // 5. Karneval / Fasching / Rio Carnival (beweglich: E-53 bis E-46)
  if (diffEaster >= -53 && diffEaster <= -46) {
    return { id: "carnival", theme: "carnival", label: "Karneval & Fasching", range: "Karnevalszeit", rangeKey: "seasonRange_carnival" };
  }
  // 6. Valentinstag Puffer (10. – 16. Feb)
  if (md >= 210 && md <= 216) {
    return { id: "valentine", theme: "valentine", label: "Valentinstag", range: "10.02. – 16.02." };
  }
  // 7. Ostern (beweglich: E-10 bis E+4)
  if (diffEaster >= -10 && diffEaster <= 4) {
    return { id: "easter", theme: "easter", label: "Ostern", range: "Osterzeit", rangeKey: "seasonRange_easter" };
  }
  // 8. St. Patrick's Day (Irland, 14. – 19. März)
  if (md >= 314 && md <= 319) {
    return { id: "stpatrick", theme: "stpatrick", label: "St. Patrick's Day", range: "14.03. – 19.03." };
  }
  // 9. Sakura / Kirschblüte (Japan, 22. März – 10. Apr außerhalb von Ostern)
  if (md >= 322 && md <= 410) {
    return { id: "sakura", theme: "sakura", label: "Sakura / Kirschblüte", range: "22.03. – 10.04." };
  }
  // 10. Tanz in den Mai / Flower Power (28. Apr – 3. Mai)
  if (md >= 428 && md <= 503) {
    return { id: "flowerpower", theme: "flowerpower", label: "Tanz in den Mai", range: "28.04. – 03.05." };
  }
  // 11. Cinco de Mayo (Mexiko, 4. – 6. Mai)
  if (md >= 504 && md <= 506) {
    return { id: "cincodemayo", theme: "cincodemayo", label: "Cinco de Mayo", range: "04.05. – 06.05." };
  }
  // 12. Midsommar / Sommersonnenwende (Skandinavien, 19. – 23. Juni)
  if (md >= 619 && md <= 623) {
    return { id: "midsommar", theme: "midsommar", label: "Midsommar", range: "19.06. – 23.06." };
  }
  // 13. Pride & Sommerfest (24. – 30. Juni)
  if (md >= 624 && md <= 630) {
    return { id: "pride", theme: "pride", label: "Pride & Festival", range: "24.06. – 30.06." };
  }
  // 14. 4th of July / Independence Day (USA, 2. – 6. Juli)
  if (md >= 702 && md <= 706) {
    return { id: "july4", theme: "july4", label: "4th of July", range: "02.07. – 06.07." };
  }
  // 15. Bastille Day / 14. Juli (Frankreich, 12. – 15. Juli)
  if (md >= 712 && md <= 715) {
    return { id: "bastille", theme: "bastille", label: "Bastille Day", range: "12.07. – 15.07." };
  }
  // 16. Oktoberfest / Wiesn (16. Sep – 6. Okt)
  if (md >= 916 && md <= 1006) {
    return { id: "oktoberfest", theme: "oktoberfest", label: "Oktoberfest", range: "16.09. – 06.10." };
  }
  // 17. Día de los Muertos (Mexiko, 1. – 3. Nov)
  if (md >= 1101 && md <= 1103) {
    return { id: "diadelosmuertos", theme: "diadelosmuertos", label: "Día de los Muertos", range: "01.11. – 03.11." };
  }
  // 18. Diwali / Lichterfest (Indien, beweglich: -2 bis +2 Tage, außer 30./31. Okt)
  if (diffDiwali >= -2 && diffDiwali <= 2 && md !== 1030 && md !== 1031) {
    return { id: "diwali", theme: "diwali", label: "Diwali (Lichterfest)", range: "Lichterfest", rangeKey: "seasonRange_diwali" };
  }
  // 19. Halloween (21. – 31. Okt)
  if (md >= 1021 && md <= 1031) {
    return { id: "halloween", theme: "halloween", label: "Halloween", range: "21.10. – 31.10." };
  }
  // 20. Thanksgiving / Erntedank (USA, 4. Donnerstag im Nov, -3 bis +2 Tage)
  if (diffThanks >= -3 && diffThanks <= 2) {
    return { id: "thanksgiving", theme: "thanksgiving", label: "Thanksgiving", range: "Erntedank", rangeKey: "seasonRange_thanksgiving" };
  }

  // 21. Jahreszeiten-Fallbacks (lückenlos über das ganze Jahr)
  if (md >= 1115 || md <= 229) {
    return { id: "winter", theme: "winter", label: "Winter", range: "Wintersaison", rangeKey: "seasonRange_winter" };
  }
  if (md >= 301 && md <= 531) {
    return { id: "spring", theme: "spring", label: "Frühling", range: "Frühlingssaison", rangeKey: "seasonRange_spring" };
  }
  if (md >= 601 && md <= 831) {
    return { id: "summer", theme: "summer", label: "Sommer", range: "Sommersaison", rangeKey: "seasonRange_summer" };
  }
  return { id: "autumn", theme: "autumn", label: "Herbst", range: "Herbstsaison", rangeKey: "seasonRange_autumn" };
}

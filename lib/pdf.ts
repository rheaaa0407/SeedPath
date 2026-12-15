
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
} from "pdf-lib";

import type { SavedVenture } from "./ventures";
import { formatMoney } from "./money";
import { impactScore } from "./impact";

const GREEN = rgb(0.15, 0.38, 0.28);
const INK = rgb(0.12, 0.17, 0.15);
const MUTED = rgb(0.38, 0.43, 0.40);
const LIGHT = rgb(0.93, 0.96, 0.94);

const WIDTH = 595.28;
const HEIGHT = 841.89;
const MARGIN = 40;
const CONTENT_WIDTH = WIDTH - MARGIN * 2;

/** Keep text compatible with the built-in PDF fonts. */
function cleanText(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fit text within a fixed number of lines. */
function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = cleanText(text).split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    let remaining = word;

    // Shorten unusually long words.
    while (
      remaining.length > 0 &&
      font.widthOfTextAtSize(remaining, size) >
        maxWidth
    ) {
      remaining = remaining.slice(0, -1);
    }

    const candidate = current
      ? `${current} ${remaining}`
      : remaining;

    if (
      font.widthOfTextAtSize(candidate, size) <=
      maxWidth
    ) {
      current = candidate;
    } else {
      lines.push(current);
      current = remaining;
    }
  }

  if (current) lines.push(current);

  if (lines.length <= maxLines) {
    return lines;
  }

  const visible = lines.slice(0, maxLines);

  let last = visible[maxLines - 1];

  while (
    last.length > 0 &&
    font.widthOfTextAtSize(`${last}...`, size) >
      maxWidth
  ) {
    last = last.slice(0, -1);
  }

  visible[maxLines - 1] = `${last}...`;

  return visible;
}

/** Generate a single-page investment proposal PDF. */
export async function generateProposalPdf(
  saved: SavedVenture,
  matchScore: number | null,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();

  pdf.setTitle(
    `SeedPath - ${cleanText(saved.venture.name)}`,
  );

  const page = pdf.addPage([WIDTH, HEIGHT]);

  const regular = await pdf.embedFont(
    StandardFonts.Helvetica,
  );

  const bold = await pdf.embedFont(
    StandardFonts.HelveticaBold,
  );

  const { venture, plan, forecasts } = saved;

  const impact =
    saved.impactScore ??
    impactScore(venture, forecasts).score;

  let y = HEIGHT - MARGIN;

  function paragraph(
    text: string,
    maxLines: number,
    size = 10,
    font = regular,
    color = INK,
  ) {
    const lines = wrapText(
      text,
      font,
      size,
      CONTENT_WIDTH,
      maxLines,
    );

    for (const line of lines) {
      page.drawText(line, {
        x: MARGIN,
        y,
        size,
        font,
        color,
      });

      y -= size + 3;
    }
  }

  function heading(text: string) {
    y -= 8;
    paragraph(text, 1, 12, bold, GREEN);
    y -= 3;
  }

  // Header
  paragraph("SeedPath", 1, 23, bold, GREEN);

  paragraph(
    "BUSINESS PROPOSAL | INVESTMENT SUMMARY",
    1,
    9,
    bold,
    MUTED,
  );

  y -= 14;

  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: WIDTH - MARGIN, y },
    thickness: 1,
    color: GREEN,
  });

  y -= 25;

  // Business information
  paragraph(venture.name, 2, 18, bold);

  paragraph(venture.sector, 1, 10, regular, MUTED);

  y -= 6;

  paragraph(venture.description, 2);

  y -= 14;

  // Financial information
  heading("Financial overview");

  paragraph(
    `Funding requested: ${formatMoney(venture.funding)}`,
    1,
    13,
    bold,
  );

  paragraph(
    `Monthly operating profit: ${formatMoney(
      forecasts.normal.revenue[0] -
        forecasts.normal.costs[0],
    )}`,
    1,
  );

  paragraph(
    `Breakeven: ${
      forecasts.normal.breakevenMonth === null
        ? "Not within 12 months"
        : `Month ${forecasts.normal.breakevenMonth}`
    }`,
    1,
  );

  paragraph(
    `Financial risk: ${saved.riskLevel.toUpperCase()}`,
    1,
  );

  y -= 16;

  // Score cards
  const scores = [
    {
      label: "Funding readiness",
      value: `${saved.fundingScore}/100`,
    },
    {
      label: "Social impact",
      value: `${impact}/100`,
    },
    {
      label: "Investor match",
      value:
        matchScore === null
          ? "N/A"
          : `${matchScore}/100`,
    },
  ];

  const gap = 8;
  const cardWidth =
    (CONTENT_WIDTH - gap * 2) / 3;

  scores.forEach((score, index) => {
    const x =
      MARGIN + index * (cardWidth + gap);

    page.drawRectangle({
      x,
      y: y - 55,
      width: cardWidth,
      height: 60,
      color: LIGHT,
    });

    page.drawText(score.label, {
      x: x + 10,
      y: y - 12,
      font: regular,
      size: 10,
      color: MUTED,
    });

    page.drawText(score.value, {
      x: x + 10,
      y: y - 39,
      font: bold,
      size: 20,
      color: GREEN,
    });
  });

  y -= 75;

  // Shortened business plan
  heading("Target customers");

  paragraph(
    plan?.targetCustomer ?? venture.customers,
    2,
  );

  heading("Key risks");

  if (plan?.risks.length) {
    for (const risk of plan.risks.slice(0, 3)) {
      paragraph(`- ${risk}`, 2, 9);
    }
  } else {
    paragraph("Written risk assessment unavailable.", 1);
  }

  heading("Recommended next steps");

  if (plan?.nextSteps.length) {
    for (const step of plan.nextSteps.slice(0, 3)) {
      paragraph(`- ${step}`, 2, 9);
    }
  } else {
    paragraph("Written next steps unavailable.", 1);
  }

  // Footer
  page.drawLine({
    start: { x: MARGIN, y: 48 },
    end: { x: WIDTH - MARGIN, y: 48 },
    thickness: 0.5,
    color: MUTED,
  });

  page.drawText(
    "SeedPath prototype | Forecasts are estimates, not guarantees.",
    {
      x: MARGIN,
      y: 32,
      font: regular,
      size: 8,
      color: MUTED,
    },
  );

  page.drawText("1 / 1", {
    x: WIDTH - MARGIN - 20,
    y: 32,
    font: regular,
    size: 8,
    color: MUTED,
  });

  return pdf.save();
}

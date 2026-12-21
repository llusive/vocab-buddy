import { mkdir, writeFile } from "node:fs/promises";

const outputDirectory = new URL("./frames/", import.meta.url);
await mkdir(outputDirectory, { recursive: true });

const colors = {
  background: "#F8FAFC",
  border: "#CBD5E1",
  text: "#0F172A",
  muted: "#64748B",
  primary: "#4F46E5",
  primaryLight: "#EEF2FF",
  danger: "#DC2626",
  success: "#15803D",
  warning: "#B45309",
  white: "#FFFFFF",
};

const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const text = (
  x,
  y,
  value,
  {
    size = 14,
    weight = 400,
    fill = colors.text,
    anchor = "start",
    letterSpacing = 0,
  } = {},
) =>
  `<text x="${x}" y="${y}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${letterSpacing}">${escapeXml(value)}</text>`;

const rect = (
  x,
  y,
  width,
  height,
  {
    fill = colors.white,
    stroke = colors.border,
    radius = 10,
    strokeWidth = 1,
    dash = "",
  } = {},
) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;

const line = (x1, y1, x2, y2, stroke = colors.border) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1"/>`;

const button = (
  x,
  y,
  width,
  label,
  {
    height = 44,
    fill = colors.primary,
    color = colors.white,
    stroke = fill,
  } = {},
) =>
  `${rect(x, y, width, height, { fill, stroke, radius: 8 })}${text(
    x + width / 2,
    y + height / 2 + 5,
    label,
    { size: 14, weight: 600, fill: color, anchor: "middle" },
  )}`;

const input = (x, y, label, value = "", width = 318) =>
  `${text(x, y, label, { size: 12, weight: 600, fill: colors.muted })}${rect(
    x,
    y + 10,
    width,
    44,
    { fill: colors.white, radius: 8 },
  )}${
    value
      ? text(x + 14, y + 37, value, { size: 14, fill: colors.muted })
      : ""
  }`;

const navItems = ["Search", "Cards", "Review", "Stats", "Settings"];

const navigation = (activeIndex) => {
  const startX = 47;
  const buttons = navItems
    .map((label, index) => {
      const x = startX + index * 61;
      const selected = index === activeIndex;
      return `${rect(x, 82, 49, 44, {
        fill: selected ? colors.primary : colors.white,
        stroke: selected ? colors.primary : colors.border,
        radius: 8,
      })}${text(x + 24.5, 109, label, {
        size: 10,
        weight: selected ? 600 : 400,
        fill: selected ? colors.white : colors.muted,
        anchor: "middle",
      })}`;
    })
    .join("");

  return `${text(24, 34, "Vocab Buddy", {
    size: 18,
    weight: 700,
  })}${text(366, 33, "v1.1", {
    size: 10,
    weight: 600,
    fill: colors.muted,
    anchor: "end",
  })}${text(24, 58, "Build vocabulary. Remember it longer.", {
    size: 11,
    fill: colors.muted,
  })}${buttons}${line(20, 143, 370, 143)}`;
};

const phoneFrame = (name, body) => `
<svg xmlns="http://www.w3.org/2000/svg" width="390" height="844" viewBox="0 0 390 844" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(name)}</title>
  <desc id="desc">Editable low-fidelity wireframe for Vocab Buddy.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${colors.muted}"/>
    </marker>
  </defs>
  <g id="screen-${name.toLowerCase().replaceAll(" ", "-")}">
    ${rect(0, 0, 390, 844, { fill: colors.background, stroke: "none", radius: 0 })}
    ${rect(20, 20, 350, 804, {
      fill: colors.white,
      stroke: colors.border,
      radius: 18,
    })}
    ${body}
  </g>
</svg>`;

const authScreen = ({
  name,
  heading,
  fields,
  action,
  prompt,
  link,
}) => {
  const startY = 190;
  const fieldMarkup = fields
    .map((field, index) =>
      input(36, startY + index * 82, field.label, field.value),
    )
    .join("");
  const actionY = startY + fields.length * 82 + 4;

  return phoneFrame(
    name,
    `${text(48, 84, "VOCAB BUDDY", {
      size: 12,
      weight: 700,
      fill: colors.primary,
      letterSpacing: 2,
    })}${text(48, 126, heading, { size: 28, weight: 700 })}
      ${text(48, 153, "A calmer way to learn and remember new words.", {
        size: 13,
        fill: colors.muted,
      })}
      ${fieldMarkup}
      ${button(36, actionY, 318, action)}
      ${line(36, actionY + 76, 354, actionY + 76)}
      ${text(195, actionY + 110, prompt, {
        size: 12,
        fill: colors.muted,
        anchor: "middle",
      })}
      ${text(195, actionY + 136, link, {
        size: 14,
        weight: 600,
        fill: colors.primary,
        anchor: "middle",
      })}`,
  );
};

const dashboardScreen = (name, activeIndex, content) =>
  phoneFrame(name, `${navigation(activeIndex)}${content}`);

const wordCard = (y, word, definition, options = {}) => {
  const { actionLabel = "Remove", compact = false } = options;
  const height = compact ? 214 : 248;
  return `${rect(36, y, 318, height, { radius: 12 })}
    ${text(52, y + 34, word, { size: 22, weight: 700 })}
    ${text(52, y + 58, "noun · /ˌsɛr.ənˈdɪp.ə.ti/", {
      size: 11,
      fill: colors.muted,
    })}
    ${line(52, y + 76, 338, y + 76)}
    ${text(52, y + 105, "Definition", {
      size: 11,
      weight: 600,
      fill: colors.primary,
    })}
    ${text(52, y + 129, definition, { size: 13 })}
    ${text(52, y + 154, compact ? "Example" : "An unexpected and welcome discovery.", {
      size: 12,
      fill: colors.muted,
    })}
    ${button(52, y + height - 60, 286, actionLabel, {
      fill: actionLabel === "Remove" ? colors.white : colors.primary,
      color: actionLabel === "Remove" ? colors.danger : colors.white,
      stroke: actionLabel === "Remove" ? colors.danger : colors.primary,
      height: 40,
    })}`;
};

const screens = new Map([
  [
    "01-sign-up.svg",
    authScreen({
      name: "01 Sign up",
      heading: "Create your account",
      fields: [
        { label: "First name", value: "Alex" },
        { label: "Last name", value: "Morgan" },
        { label: "Email", value: "alex@example.com" },
        { label: "Password", value: "••••••••••••" },
      ],
      action: "Sign up",
      prompt: "Already have an account?",
      link: "Sign in",
    }),
  ],
  [
    "02-sign-in.svg",
    authScreen({
      name: "02 Sign in",
      heading: "Welcome back",
      fields: [
        { label: "Email", value: "alex@example.com" },
        { label: "Password", value: "••••••••••••" },
      ],
      action: "Sign in",
      prompt: "Don't have an account?",
      link: "Create an account",
    }),
  ],
  [
    "03-search.svg",
    dashboardScreen(
      "03 Search",
      0,
      `${text(36, 178, "Find a word", { size: 22, weight: 700 })}
      ${input(36, 218, "Dictionary search", "serendipity")}
      ${button(264, 228, 90, "Search", { height: 44 })}
      ${wordCard(
        320,
        "serendipity",
        "The occurrence of a happy discovery",
        { actionLabel: "Save flashcard" },
      )}
      ${text(195, 600, "1 result found", {
        size: 12,
        fill: colors.muted,
        anchor: "middle",
      })}`,
    ),
  ],
  [
    "04-flashcards.svg",
    dashboardScreen(
      "04 Flashcards",
      1,
      `${text(36, 178, "Your flashcards", { size: 22, weight: 700 })}
      ${input(36, 218, "Search your cards", "resil")}
      ${text(36, 292, "2 cards", {
        size: 12,
        fill: colors.muted,
      })}
      ${wordCard(312, "resilient", "Able to recover after difficulty", {
        compact: true,
      })}
      ${wordCard(542, "resilience", "The ability to recover quickly", {
        compact: true,
      })}`,
    ),
  ],
  [
    "05-review-prompt.svg",
    dashboardScreen(
      "05 Review prompt",
      2,
      `${text(195, 182, "3 cards due", {
        size: 13,
        fill: colors.muted,
        anchor: "middle",
      })}
      ${rect(48, 238, 294, 326, {
        fill: colors.primaryLight,
        stroke: colors.border,
        radius: 18,
      })}
      ${rect(42, 231, 306, 326, {
        fill: "#F8FAFC",
        stroke: colors.border,
        radius: 18,
      })}
      ${rect(36, 224, 318, 326, { radius: 18 })}
      ${text(195, 280, "REVIEW", {
        size: 11,
        weight: 700,
        fill: colors.primary,
        anchor: "middle",
        letterSpacing: 2,
      })}
      ${text(195, 356, "resilient", {
        size: 30,
        weight: 700,
        anchor: "middle",
      })}
      ${text(195, 388, "Can you remember the definition?", {
        size: 13,
        fill: colors.muted,
        anchor: "middle",
      })}
      ${button(52, 478, 286, "Reveal answer")}
      ${text(195, 606, "Card 1 of 3", {
        size: 12,
        fill: colors.muted,
        anchor: "middle",
      })}`,
    ),
  ],
  [
    "06-review-answer.svg",
    dashboardScreen(
      "06 Review answer",
      2,
      `${text(195, 178, "3 cards due", {
        size: 13,
        fill: colors.muted,
        anchor: "middle",
      })}
      ${rect(36, 214, 318, 430, { radius: 18 })}
      ${text(195, 260, "resilient", {
        size: 28,
        weight: 700,
        anchor: "middle",
      })}
      ${line(56, 286, 334, 286)}
      ${text(56, 322, "adjective", {
        size: 11,
        weight: 700,
        fill: colors.primary,
      })}
      ${text(56, 350, "Able to withstand or recover quickly", { size: 14 })}
      ${text(56, 374, "from difficult conditions.", { size: 14 })}
      ${text(56, 414, "Example", {
        size: 11,
        weight: 700,
        fill: colors.muted,
      })}
      ${text(56, 440, "A resilient learner keeps practising.", {
        size: 13,
        fill: colors.muted,
      })}
      ${text(195, 510, "How well did you remember?", {
        size: 13,
        weight: 600,
        anchor: "middle",
      })}
      ${button(52, 536, 88, "Bad", {
        fill: colors.white,
        color: colors.danger,
        stroke: colors.danger,
      })}
      ${button(151, 536, 88, "Unsure", {
        fill: colors.white,
        color: colors.warning,
        stroke: colors.warning,
      })}
      ${button(250, 536, 88, "Good", {
        fill: colors.white,
        color: colors.success,
        stroke: colors.success,
      })}
      ${text(195, 694, "Ratings determine the next review date.", {
        size: 11,
        fill: colors.muted,
        anchor: "middle",
      })}`,
    ),
  ],
  [
    "07-stats.svg",
    dashboardScreen(
      "07 Stats",
      3,
      `${text(36, 178, "Your progress", { size: 22, weight: 700 })}
      ${text(36, 202, "A snapshot of your review activity.", {
        size: 12,
        fill: colors.muted,
      })}
      ${[
        ["Total cards", "24", "18 reviewed"],
        ["Due now", "7", "Ready to review"],
        ["Reviews", "63", "5 lapses"],
        ["Avg. interval", "4.2 days", "Across reviewed cards"],
        ["Active streaks", "8", "Cards with a streak"],
        ["Longest streak", "12", "Best card streak"],
      ]
        .map(([label, value, detail], index) => {
          const column = index % 2;
          const row = Math.floor(index / 2);
          const x = 36 + column * 166;
          const y = 236 + row * 164;
          return `${rect(x, y, 152, 144, { fill: "#F8FAFC", radius: 12 })}
            ${text(x + 16, y + 30, label, {
              size: 12,
              weight: 600,
              fill: colors.muted,
            })}
            ${text(x + 16, y + 78, value, { size: 26, weight: 700 })}
            ${text(x + 16, y + 114, detail, {
              size: 10,
              fill: colors.muted,
            })}`;
        })
        .join("")}`,
    ),
  ],
  [
    "08-settings.svg",
    dashboardScreen(
      "08 Settings",
      4,
      `${text(36, 178, "Alex Morgan", { size: 22, weight: 700 })}
      ${text(36, 208, "alex@example.com", {
        size: 13,
        fill: colors.muted,
      })}
      ${rect(36, 240, 318, 164, { radius: 12 })}
      ${text(52, 274, "Account details", {
        size: 14,
        weight: 700,
      })}
      ${input(52, 318, "Email address", "alex@example.com", 286)}
      ${button(52, 432, 146, "Save email", {
        fill: colors.white,
        color: colors.primary,
        stroke: colors.primary,
      })}
      ${button(208, 432, 146, "Change password", {
        fill: colors.white,
        color: colors.primary,
        stroke: colors.primary,
      })}
      ${rect(36, 514, 318, 180, { fill: "#FFF7ED", radius: 12 })}
      ${text(52, 550, "Session", { size: 14, weight: 700 })}
      ${button(52, 576, 286, "Sign out", {
        fill: colors.white,
        color: colors.text,
        stroke: colors.border,
      })}
      ${button(52, 632, 286, "Delete account", {
        fill: colors.white,
        color: colors.danger,
        stroke: colors.danger,
      })}`,
    ),
  ],
  [
    "09-not-found.svg",
    phoneFrame(
      "09 Not found",
      `${text(195, 298, "404", {
        size: 18,
        weight: 700,
        fill: colors.primary,
        anchor: "middle",
      })}
      ${text(195, 350, "Page not found", {
        size: 30,
        weight: 700,
        anchor: "middle",
      })}
      ${text(195, 386, "The page you requested does not exist.", {
        size: 13,
        fill: colors.muted,
        anchor: "middle",
      })}
      ${button(91, 430, 208, "Go to home")}`,
    ),
  ],
]);

for (const [filename, contents] of screens) {
  await writeFile(new URL(filename, outputDirectory), contents.trim());
}

const flowNodes = [
  { x: 40, y: 150, title: "Sign up", detail: "/signup" },
  { x: 310, y: 150, title: "Sign in", detail: "/signin" },
  { x: 580, y: 150, title: "Search", detail: "/dashboard/search" },
  { x: 850, y: 150, title: "Flashcards", detail: "/dashboard/flashcards" },
  { x: 1120, y: 150, title: "Review", detail: "/dashboard/review" },
  { x: 1120, y: 410, title: "Review result", detail: "Reveal + rate recall" },
  { x: 850, y: 410, title: "Stats", detail: "/dashboard/stats" },
  { x: 580, y: 410, title: "Settings", detail: "/dashboard/settings" },
  { x: 310, y: 410, title: "Not found", detail: "Unknown route" },
];

const flowArrows = `
  <path d="M230 205 H300" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M500 205 H570" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M770 205 H840" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M1040 205 H1110" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M1215 280 V400" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M1110 465 H1040" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M945 400 V290" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M675 390 V290" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
  <path d="M400 390 V290" fill="none" stroke="${colors.muted}" stroke-width="2" marker-end="url(#arrow)"/>
`;

const flowMap = `
<svg xmlns="http://www.w3.org/2000/svg" width="1360" height="660" viewBox="0 0 1360 660" role="img" aria-labelledby="title desc">
  <title id="title">Vocab Buddy user flow</title>
  <desc id="desc">Editable flow map linking all wireframe screens.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${colors.muted}"/>
    </marker>
  </defs>
  ${rect(0, 0, 1360, 660, { fill: colors.background, stroke: "none", radius: 0 })}
  ${text(40, 58, "Vocab Buddy — core user flow", { size: 28, weight: 700 })}
  ${text(40, 88, "Low-fidelity, mobile-first wireframes", { size: 14, fill: colors.muted })}
  ${flowArrows}
  ${flowNodes
    .map(
      (node) => `
        ${rect(node.x, node.y, 190, 110, { radius: 14 })}
        ${text(node.x + 18, node.y + 38, node.title, { size: 17, weight: 700 })}
        ${text(node.x + 18, node.y + 70, node.detail, { size: 11, fill: colors.muted })}
        ${text(node.x + 18, node.y + 92, "Editable Figma vector group", { size: 10, fill: colors.border })}
      `,
    )
    .join("")}
  ${text(40, 592, "Primary path: account → dictionary search → save flashcard → review → rate recall", {
    size: 14,
    weight: 600,
    fill: colors.primary,
  })}
</svg>`;

await writeFile(
  new URL("00-user-flow.svg", outputDirectory),
  flowMap.trim(),
);

console.log(`Generated ${screens.size + 1} SVG wireframes in docs/wireframes/frames`);

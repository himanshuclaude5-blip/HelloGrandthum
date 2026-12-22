// Builds a plain one-page PDF for a SAMPLE applicant, so View resume has something to open.
// Remove when resumes come from private storage.
import type { SampleApplicant } from "@/lib/members-sample";

const clean = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7e]/g, "-").replace(/[\\()]/g, "\\$&");

function wrap(text: string, width: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

export function sampleResume(a: SampleApplicant): Uint8Array<ArrayBuffer> {
  let y = 780;
  let page = "";
  const line = (text: string, size = 11, bold = false, gap = 6) => {
    for (const t of wrap(text, Math.floor(960 / size))) {
      page += `BT /${bold ? "B" : "R"} ${size} Tf 56 ${y} Td (${clean(t)}) Tj ET\n`;
      y -= size + gap;
    }
  };
  const heading = (text: string) => {
    y -= 14;
    line(text, 13, true, 4);
    page += `0.7 w 56 ${y + 8} m 539 ${y + 8} l S\n`;
    y -= 10;
  };

  line(a.name, 24, true, 8);
  line([`+91 ${a.phone}`, a.email].filter(Boolean).join("   |   "));
  heading("About");
  line(a.resume.about);
  heading("Experience");
  a.resume.experience.forEach((x) => line(x));
  heading("Education");
  a.resume.education.forEach((x) => line(x));
  heading("Skills");
  line(a.resume.skills);
  y -= 24;
  line("Sample resume for the HelloGrandthum preview. Not a real person.", 9);

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R /Resources << /Font << /R 4 0 R /B 5 0 R >> >> >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${page.length} >>\nstream\n${page}endstream`,
    `<< /Title (${clean(`${a.name} - resume`)}) >>`,
  ];
  let pdf = "%PDF-1.4\n";
  const at = objects.map((o, i) => {
    const start = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return start;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf); // Everything above is plain ASCII, so characters and bytes match.
}

const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
  AlignmentType,
} = require("docx");

function mdToParagraphs(markdown) {
  const lines = markdown.split(/\r?\n/);
  const paragraphs = [];

  for (const raw of lines) {
    const line = raw.trim();

    if (!line) {
      paragraphs.push(new Paragraph({ text: "" }));
      continue;
    }

    if (line.startsWith("# ")) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(2),
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.RIGHT,
          bidirectional: true,
        })
      );
      continue;
    }

    if (line.startsWith("## ")) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(3),
          heading: HeadingLevel.HEADING_2,
          alignment: AlignmentType.RIGHT,
          bidirectional: true,
        })
      );
      continue;
    }

    if (line.startsWith("### ")) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(4),
          heading: HeadingLevel.HEADING_3,
          alignment: AlignmentType.RIGHT,
          bidirectional: true,
        })
      );
      continue;
    }

    if (line.startsWith("- ")) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: `• ${line.slice(2)}` })],
          alignment: AlignmentType.RIGHT,
          bidirectional: true,
        })
      );
      continue;
    }

    paragraphs.push(
      new Paragraph({
        text: line,
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
      })
    );
  }

  return paragraphs;
}

async function convertFile(inputPath, outputPath) {
  const markdown = fs.readFileSync(inputPath, "utf8");
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: mdToParagraphs(markdown),
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
}

async function main() {
  const root = process.cwd();
  const pairs = [
    ["PRODUCTION_REPORT_AR.md", "PRODUCTION_REPORT_AR.docx"],
    ["USER_FLOW_REPORT_AR.md", "USER_FLOW_REPORT_AR.docx"],
    ["ENDPOINT_REPORT_AR.md", "ENDPOINT_REPORT_AR.docx"],
  ];

  for (const [src, out] of pairs) {
    await convertFile(path.join(root, src), path.join(root, out));
    console.log(`Generated: ${out}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

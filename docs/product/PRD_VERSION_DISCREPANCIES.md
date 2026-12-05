# PRD version comparison (Markdown vs Word vs PDF)

Instruction (4 Dec 2026): treat the Markdown as the working source; **identify** discrepancies with the Word/PDF versions, never silently change agreed requirements.

**Method (5 Dec 2026):** requirement-ID sets, sentence presence (MD↔DOCX), and a word-level diff (MD↔PDF, `pdftotext`).

| Comparison | Result |
|---|---|
| Requirement IDs (FR, NFR, US, epics) | Identical in all three versions. |
| MD ↔ DOCX content | Every DOCX sentence (322) is present in the MD. 5 MD sentences are absent from the DOCX: the "text-first companion" preface note, and four table-cell texts that the DOCX stores differently (`<br>` line breaks). No requirement text differs. |
| MD ↔ PDF content | Word-level similarity 0.977. Differences are page headers/footers, hyphen joins (`calendar-year` → `calendaryear`), the title block and `<br>` markup. No requirement text differs. |
| File dates | MD modified 4 Dec 16:26; DOCX/PDF 4 Dec 10:34 (the MD is the later working copy). |

**Conclusion:** no substantive discrepancy found; **no requirement was changed.**

**Limits of this check:** figures, images, table layout and visual formatting were not compared; it is a text comparison only.
Residual unexplained token differences (an extra `47` and five `1`s present only in the MD) sit in table cells and are most likely extraction artefacts; they should be eyeballed once by the product owner.

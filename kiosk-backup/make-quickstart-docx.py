#!/usr/bin/env python3
"""Generate the printable Word quickstart for booth staff.

Produces "GSX Kiosk Quickstart.docx" next to this script.

Requires python-docx:
    python3 -m venv .tmp-docx/venv
    .tmp-docx/venv/bin/pip install python-docx
    .tmp-docx/venv/bin/python kiosk-backup/make-quickstart-docx.py
"""
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, RGBColor, Inches

CISCO_BLUE = RGBColor(0x0D, 0x27, 0x4D)
ACCENT = RGBColor(0x00, 0x7A, 0xA3)
WARN = RGBColor(0xA8, 0x2A, 0x2A)
MUTED = RGBColor(0x50, 0x5A, 0x64)

OUT = Path(__file__).resolve().parent / "GSX Kiosk Quickstart.docx"


def main() -> None:
    doc = Document()

    # Narrow margins so the whole runbook fits on one printed page.
    for section in doc.sections:
        section.top_margin = Inches(0.6)
        section.bottom_margin = Inches(0.6)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)

    base = doc.styles["Normal"]
    base.font.name = "Calibri"
    base.font.size = Pt(10.5)
    base.paragraph_format.space_after = Pt(4)

    # ---------------------------------------------------------------- title
    title = doc.add_paragraph()
    run = title.add_run("Leading Edge GSX Kiosk")
    run.font.size = Pt(22)
    run.font.bold = True
    run.font.color.rgb = CISCO_BLUE
    title.paragraph_format.space_after = Pt(0)

    sub = doc.add_paragraph()
    run = sub.add_run("Offline setup on a Windows laptop driving a Webex Board")
    run.font.size = Pt(11.5)
    run.font.color.rgb = ACCENT
    sub.paragraph_format.space_after = Pt(2)

    note = doc.add_paragraph()
    run = note.add_run("No internet, no VPN, and no installation required.")
    run.font.size = Pt(10)
    run.font.italic = True
    run.font.color.rgb = MUTED
    note.paragraph_format.space_after = Pt(10)

    def heading(text: str) -> None:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(5)
        r = p.add_run(text)
        r.font.size = Pt(13)
        r.font.bold = True
        r.font.color.rgb = CISCO_BLUE

    def step(number: int, bold_part: str, rest: str = "") -> None:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.32)
        p.paragraph_format.first_line_indent = Inches(-0.32)
        p.paragraph_format.space_after = Pt(5)
        n = p.add_run(f"{number}.  ")
        n.font.bold = True
        n.font.color.rgb = ACCENT
        b = p.add_run(bold_part)
        b.font.bold = True
        if rest:
            p.add_run(" " + rest)

    def bullet(label: str, rest: str, color: RGBColor = CISCO_BLUE) -> None:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.32)
        p.paragraph_format.first_line_indent = Inches(-0.32)
        p.paragraph_format.space_after = Pt(5)
        d = p.add_run("•  ")
        d.font.bold = True
        d.font.color.rgb = color
        b = p.add_run(label)
        b.font.bold = True
        if rest:
            p.add_run(" " + rest)

    def mono(text: str) -> None:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.32)
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(text)
        r.font.name = "Consolas"
        r.font.size = Pt(10)
        r.font.color.rgb = CISCO_BLUE

    # ------------------------------------------------------ one-time prep
    heading("Before you leave  (on the Mac, once)")
    step(1, "Run the build script.")
    mono("./kiosk-backup/build-usb.sh")
    step(2, "Copy the kiosk-usb folder to a USB stick.", "It is about 116 MB.")

    # ------------------------------------------------------ windows laptop
    heading("On the Windows laptop")

    step(1, "Copy kiosk-usb from the stick to the Desktop.",
         "Do not run it from the stick; video loads slowly.")
    step(2, "Turn off sleep.",
         "Settings \u2192 System \u2192 Power & battery \u2192 Screen and sleep. "
         "Set both to Never on AC power. Skipping this is the most common demo failure.")
    step(3, "Connect the Board with a USB-C cable,", "laptop to Board. "
         "HDMI carries video but NOT touch.")
    step(4, "Press Win+P and choose \u201cSecond screen only.\u201d",
         "The Board becomes the only display at its native 1920\u00d71080, so touch maps "
         "exactly. Avoid \u201cDuplicate\u201d: if the laptop screen is a different resolution, "
         "touch lands in the wrong place.")
    step(5, "Tap the Board to test touch.",
         "If it responds in the wrong spot, open Tablet PC Settings \u2192 Setup and follow "
         "the prompt to identify the touchscreen.")
    step(6, "Double-click START-KIOSK.bat", "inside the kiosk-usb folder.")
    step(7, "If SmartScreen warns you, click \u201cMore info\u201d then \u201cRun anyway.\u201d",
         "It is an unsigned open-source web server that only listens on this laptop.")
    step(8, "A black console window opens, then the site fills the Board.",
         "Leave the console window open \u2014 closing it stops the server.")

    done = doc.add_paragraph()
    done.paragraph_format.left_indent = Inches(0.32)
    done.paragraph_format.space_before = Pt(4)
    r = done.add_run("That\u2019s it. The kiosk is running.")
    r.font.bold = True
    r.font.color.rgb = ACCENT

    # -------------------------------------------------------------- exiting
    heading("To exit")
    bullet("Press Alt+F4 on the Board.", "")
    bullet("If the console was closed the hard way", "and the site still seems to be "
           "running, double-click STOP-KIOSK.bat.")

    # --------------------------------------------------------- known issues
    heading("Two things to know")
    bullet("The surveys need internet.",
           "Offline, the two Qualtrics feedback panels stay blank. Everything else works: "
           "all four persona paths, both lessons, all nine videos, and the completion recap. "
           "Print the two survey links as QR codes and put the card on the podium so "
           "attendees scan with their phones.", WARN)
    bullet("Port conflict is the only likely error.",
           "If it reports that the server never came up on port 4173, right-click "
           "START-KIOSK.bat \u2192 Edit, change  set \"PORT=4173\"  to  4174,  save, and run "
           "it again.", WARN)

    # --------------------------------------------------------------- footer
    foot = doc.add_paragraph()
    foot.paragraph_format.space_before = Pt(12)
    foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = foot.add_run(
        "Full detail and a pre-event checklist are in TROUBLESHOOTING.txt "
        "in the same folder."
    )
    r.font.size = Pt(9)
    r.font.italic = True
    r.font.color.rgb = MUTED

    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()

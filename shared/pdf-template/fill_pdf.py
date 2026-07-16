#!/usr/bin/env python3
"""
CASH REFUND - PDF Template Filler
Overlays customer data onto the official refund confirmation PDF template.
Usage: python3 fill_pdf.py '<json_data>' output.pdf
"""

import sys, json, io, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import (
    NameObject, DictionaryObject, ArrayObject, FloatObject,
    NumberObject, ByteStringObject, RectangleObject
)
import reportlab.pdfgen.canvas as rl_canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, white, black

TEMPLATE_PATH = os.path.join(os.path.dirname(__file__), 'refund-template.pdf')

def fill_pdf(data: dict, output_path: str):
    """Fill the PDF template with customer data and save to output_path."""

    # --- Build an overlay PDF using reportlab ---
    packet = io.BytesIO()
    c = rl_canvas.Canvas(packet, pagesize=(595.3, 841.9))

    def draw_field(x, y_top, w, h, text, font_size=9, bold=False, color=(0.1, 0.1, 0.1), cover=False):
        """Draw text at position, optionally covering existing content with white rect."""
        # PDF coords: y=0 is BOTTOM. form_structure uses y=0 at TOP so convert:
        # pdf_y_bottom = page_height - top - height
        page_h = 841.9
        pdf_y = page_h - y_top - h
        if cover:
            c.setFillColor(white)
            c.rect(x, pdf_y, w, h, fill=1, stroke=0)
        r, g, b = color
        c.setFillColorRGB(r, g, b)
        c.setFont("Helvetica-Bold" if bold else "Helvetica", font_size)
        # Vertically center text in box
        text_y = pdf_y + (h - font_size) / 2 + 1
        c.drawString(x + 2, text_y, str(text))

    # ── Document Number (cover old value, write new) ──
    draw_field(54.8, 154.0, 205.0, 18.0, data.get('document_number', ''), font_size=9, bold=True,
               color=(0.1,0.1,0.1), cover=True)

    # ── Case ID / Claim ID ──
    draw_field(309.2, 154.0, 243.0, 18.0, data.get('case_id', ''), font_size=9, bold=True,
               color=(0.1,0.1,0.1), cover=True)

    # ── Full Name ──
    draw_field(309.6, 239.0, 242.0, 17.0, data.get('full_name', ''), font_size=9, cover=False)

    # ── Email Address ──
    draw_field(309.6, 278.0, 242.0, 17.0, data.get('email', ''), font_size=9, cover=False)

    # ── Order Number ──
    draw_field(42.8, 350.0, 217.0, 17.0, data.get('order_number', ''), font_size=9, cover=False)

    # ── Transaction ID ──
    draw_field(42.6, 389.0, 217.0, 17.0, data.get('transaction_id', ''), font_size=9, cover=False)

    # ── Reason for Refund ──
    draw_field(309.6, 355.0, 242.0, 51.0, data.get('reason', ''), font_size=9, cover=False)

    # ── Original Amount (cover [ Fill Amount ]) ──
    draw_field(440.0, 493.0, 112.0, 18.0, data.get('original_amount', ''), font_size=9,
               cover=True, color=(0.1,0.1,0.1))

    # ── Adjustments (cover [ Fill Amount ]) ──
    draw_field(440.0, 524.0, 112.0, 18.0, data.get('adjustment', ''), font_size=9,
               cover=True, color=(0.1,0.1,0.1))

    # ── Final Refund Total (cover [ Fill Total ]) ──
    draw_field(440.0, 556.0, 112.0, 19.0, data.get('final_total', ''), font_size=9, bold=True,
               cover=True, color=(0.13,0.37,0.73))

    # ── Refund Method ──
    draw_field(43.2, 644.0, 215.0, 17.0, data.get('refund_method', ''), font_size=9, cover=False)

    # ── Verification Status (cover, write chosen status) ──
    status = data.get('verification_status', 'Verified')
    draw_field(309.1, 645.5, 243.0, 18.0, status, font_size=9, bold=True,
               color=(0.1,0.1,0.1), cover=True)

    # ── Final System Decision (cover old APPROVED text, write new) ──
    decision = data.get('final_decision', 'APPROVED')
    decision_colors = {
        'APPROVED': (0.13,0.53,0.33),
        'PARTIALLY APPROVED': (0.85,0.55,0.0),
        'REJECTED': (0.8,0.1,0.1),
    }
    dcol = decision_colors.get(decision, (0.13,0.53,0.33))
    draw_field(299.6, 692.0, 244.0, 15.0, decision, font_size=9, bold=True,
               cover=True, color=dcol)

    # ── Date Submitted (below email, right column) ──
    if data.get('date_submitted'):
        draw_field(309.6, 303.0, 242.0, 14.0,
                   f"Date Submitted: {data['date_submitted']}", font_size=7.5,
                   color=(0.4,0.4,0.4))
    # ── Date Approved (left column, below transaction ID) ──
    if data.get('date_approved'):
        draw_field(42.8, 412.0, 217.0, 14.0,
                   f"Date Approved: {data['date_approved']}", font_size=7.5,
                   color=(0.4,0.4,0.4))

    c.save()
    packet.seek(0)

    # --- Merge overlay onto original template ---
    overlay_reader = PdfReader(packet)
    template_reader = PdfReader(TEMPLATE_PATH)
    writer = PdfWriter()

    # Page 1: merge overlay
    page1 = template_reader.pages[0]
    overlay_page = overlay_reader.pages[0]
    page1.merge_page(overlay_page)
    writer.add_page(page1)

    # Page 2: keep as-is (signature/seals page)
    writer.add_page(template_reader.pages[1])

    with open(output_path, 'wb') as f:
        writer.write(f)

    print(f"PDF written to {output_path}")

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python3 fill_pdf.py '<json>' output.pdf")
        sys.exit(1)
    data = json.loads(sys.argv[1])
    fill_pdf(data, sys.argv[2])

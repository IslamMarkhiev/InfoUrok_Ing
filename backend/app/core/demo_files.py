"""Генерация небольших демонстрационных файлов для seed (раздел 33 второго плана).

Файлы создаются программно, поэтому в репозиторий не попадают бинарные артефакты,
а демонстрационные материалы получают реальные файлы: PDF, DOCX, XLSX, PPTX,
PNG, WAV, ZIP, TXT/CSV.

Видео сгенерировать без внешнего кодека нельзя, поэтому для видео создаётся
небольшой файл-заглушка, а инструментарий seed подхватывает настоящий .mp4
из `uploads/videos/`, если он там появится (см. README).
"""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path


def write_text_file(path: Path, content: str) -> int:
    path.write_text(content, encoding="utf-8")
    return path.stat().st_size


def write_csv_file(path: Path, rows: list[list[str]]) -> int:
    content = "\n".join(";".join(cell for cell in row) for row in rows)
    return write_text_file(path, content + "\n")


def write_pdf_file(path: Path, title: str, lines: list[str]) -> int:
    """Минимальный корректный PDF с одним шрифтом и текстом."""
    text_commands = ["BT", "/F1 16 Tf", "72 760 Td", f"({_escape_pdf(title)}) Tj", "/F1 11 Tf"]
    for line in lines:
        text_commands.append("0 -18 Td")
        text_commands.append(f"({_escape_pdf(line)}) Tj")
    text_commands.append("ET")
    stream = "\n".join(text_commands)

    objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        f"<< /Length {len(stream.encode('utf-8'))} >>\nstream\n{stream}\nendstream",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]

    chunks: list[bytes] = [b"%PDF-1.4\n"]
    offsets: list[int] = []
    for index, body in enumerate(objects, start=1):
        offsets.append(sum(len(chunk) for chunk in chunks))
        chunks.append(f"{index} 0 obj\n{body}\nendobj\n".encode("utf-8"))

    xref_offset = sum(len(chunk) for chunk in chunks)
    xref = [f"xref\n0 {len(objects) + 1}\n", "0000000000 65535 f \n"]
    xref.extend(f"{offset:010d} 00000 n \n" for offset in offsets)
    trailer = (
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
        f"startxref\n{xref_offset}\n%%EOF\n"
    )
    chunks.append("".join(xref).encode("ascii"))
    chunks.append(trailer.encode("ascii"))

    path.write_bytes(b"".join(chunks))
    return path.stat().st_size


def _escape_pdf(value: str) -> str:
    # В PDF базовые шрифты работают с ASCII, поэтому кириллица транслитерируется
    # в безопасные escape-последовательности имени файла.
    ascii_text = value.encode("ascii", "replace").decode("ascii")
    return ascii_text.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)")


def write_png_file(path: Path, width: int = 320, height: int = 200) -> int:
    """Настоящий PNG: плоский фон с акцентной рамкой (хорошо сжимается)."""
    raw = bytearray()
    border = 12
    for y in range(height):
        raw.append(0)  # фильтр строки: none
        for x in range(width):
            if x < border or y < border or x >= width - border or y >= height - border:
                raw.extend((74, 79, 210))
            else:
                raw.extend((245, 246, 250))

    def chunk(tag: bytes, payload: bytes) -> bytes:
        return (
            struct.pack(">I", len(payload))
            + tag
            + payload
            + struct.pack(">I", zlib.crc32(tag + payload) & 0xFFFFFFFF)
        )

    header = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    data = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 6))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(data)
    return path.stat().st_size


# def write_gif_file(path: Path) -> int:
#     """Минимальный корректный GIF (1x1, палитра из двух цветов)."""
#     data = (
#         b"GIF89a"
#         + struct.pack("<HH", 1, 1)
#         + bytes([0x80, 0x00, 0x00])  # глобальная палитра, 2 цвета
#         + bytes([0x4A, 0x4F, 0xD2])  # цвет 1 — акцентный
#         + bytes([0xFF, 0xFF, 0xFF])  # цвет 2 — белый
#         + b"\x2C"
#         + struct.pack("<HHHH", 0, 0, 1, 1)
#         + bytes([0x00])
#         + bytes([0x02, 0x02, 0x44, 0x01, 0x00])  # LZW-данные
#         + b"\x3B"
#     )
#     path.write_bytes(data)
#     return path.stat().st_size


def write_wav_file(path: Path, seconds: float = 1.0, frequency: int = 440) -> int:
    """Короткий WAV с тоном — воспроизводится браузером без внешних кодеков."""
    sample_rate = 8000
    frames = int(sample_rate * seconds)
    samples = bytearray()
    for index in range(frames):
        value = int(12000 * math.sin(2 * math.pi * frequency * index / sample_rate))
        samples.extend(struct.pack("<h", value))

    data_size = len(samples)
    header = (
        b"RIFF"
        + struct.pack("<I", 36 + data_size)
        + b"WAVEfmt "
        + struct.pack("<IHHIIHH", 16, 1, 1, sample_rate, sample_rate * 2, 2, 16)
        + b"data"
        + struct.pack("<I", data_size)
    )
    path.write_bytes(header + bytes(samples))
    return path.stat().st_size


def write_zip_file(path: Path, files: dict[str, str]) -> int:
    import zipfile

    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return path.stat().st_size


def write_video_placeholder(path: Path, note: str) -> int:
    """Заглушка для видео: контейнер без кодека (играть нельзя, скачать можно)."""
    path.write_text(note, encoding="utf-8")
    return path.stat().st_size


# ---------------------------------------------------------------------------
# Документы Office: минимальные корректные контейнеры OOXML (DOCX, XLSX, PPTX),
# собираемые через zipfile — без сторонних библиотек.
# ---------------------------------------------------------------------------

CONTENT_TYPES_DOCX = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="rels" '
    'ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    '<Default Extension="xml" ContentType="application/xml"/>'
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-'
    'officedocument.wordprocessingml.document.main+xml"/>'
    "</Types>"
)


def write_docx_file(path: Path, title: str, paragraphs: list[str]) -> int:
    import zipfile

    body = "".join(
        f'<w:p><w:r><w:t xml:space="preserve">{_escape_xml(text)}</w:t></w:r></w:p>'
        for text in [title, *paragraphs]
    )
    files = {
        "[Content_Types].xml": CONTENT_TYPES_DOCX,
        "_rels/.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/'
            'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/'
            'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            "</Relationships>"
        ),
        "word/document.xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            f"<w:body>{body}</w:body></w:document>"
        ),
    }

    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return path.stat().st_size


def write_pptx_file(path: Path, title: str, bullets: list[str]) -> int:
    import zipfile

    paragraphs = "".join(
        f"<a:p><a:r><a:t>{_escape_xml(text)}</a:t></a:r></a:p>" for text in [title, *bullets]
    )
    slide = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        "<p:cSld><p:spTree>"
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        "<p:grpSpPr/>"
        '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Content"/><p:cNvSpPr>'
        '<a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr/></p:nvSpPr>'
        '<p:spPr><a:xfrm><a:off x="838200" y="800000"/>'
        '<a:ext cx="10515600" cy="5000000"/></a:xfrm>'
        '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>'
        f"<p:txBody><a:bodyPr/><a:lstStyle/>{paragraphs}</p:txBody></p:sp>"
        "</p:spTree></p:cSld>"
        '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
    )

    files = {
        "[Content_Types].xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" '
            'ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/ppt/presentation.xml" ContentType="application/'
            'vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'
            '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/'
            'vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
            "</Types>"
        ),
        "_rels/.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/'
            'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/'
            'officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>'
            "</Relationships>"
        ),
        "ppt/presentation.xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst>'
            '<p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/>'
            "</p:presentation>"
        ),
        "ppt/_rels/presentation.xml.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/'
            'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/'
            'officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>'
            "</Relationships>"
        ),
        "ppt/slides/slide1.xml": slide,
    }

    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return path.stat().st_size


def _escape_xml(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def write_xlsx_file(path: Path, rows: list[list[str]]) -> int:
    import zipfile

    sheet_rows = []
    for row_index, row in enumerate(rows, start=1):
        cells = "".join(
            f'<c r="{chr(65 + column_index)}{row_index}" t="inlineStr">'
            f"<is><t>{_escape_xml(value)}</t></is></c>"
            for column_index, value in enumerate(row)
        )
        sheet_rows.append(f'<row r="{row_index}">{cells}</row>')

    files = {
        "[Content_Types].xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" '
            'ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-'
            'officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/'
            'vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            "</Types>"
        ),
        "_rels/.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/'
            'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/'
            'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            "</Relationships>"
        ),
        "xl/workbook.xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            '<sheets><sheet name="Лист1" sheetId="1" r:id="rId1" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>'
            "</sheets></workbook>"
        ),
        "xl/_rels/workbook.xml.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/'
            'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/'
            'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            "</Relationships>"
        ),
        "xl/worksheets/sheet1.xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            f"<sheetData>{''.join(sheet_rows)}</sheetData></worksheet>"
        ),
    }

    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return path.stat().st_size

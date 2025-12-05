# backend/qr_service.py
import qrcode
import io
from urllib.parse import quote_plus

def build_upi_uri(pa: str, pn: str = "", am: str = "", tn: str = "", tr: str = "") -> str:
    if not pa:
        raise ValueError("pa (VPA) is required")
    parts = []
    parts.append(f"pa={quote_plus(pa)}")
    if pn:
        parts.append(f"pn={quote_plus(pn)}")
    if am:
        parts.append(f"am={quote_plus(am)}")
    parts.append("cu=INR")
    if tn:
        parts.append(f"tn={quote_plus(tn)}")
    if tr:
        parts.append(f"tr={quote_plus(tr)}")
    return "upi://pay?" + "&".join(parts)

def generate_qr_png_bytes(upi_uri: str, box_size: int = 10, border:int = 4) -> bytes:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_Q,
        box_size=box_size,
        border=border
    )
    qr.add_data(upi_uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white").convert("RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf.read()

# backend/app.py
from flask import Flask, request, send_file, jsonify
from io import BytesIO
from qr_service import build_upi_uri, generate_qr_png_bytes
import re

app = Flask(
    __name__,
    static_folder="../Frontend",
    static_url_path="/static",
    template_folder="../Frontend"
)


VPA_REGEX = re.compile(r"^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,256}$")

@app.route("/")
def index():
    return app.send_static_file("index.html")

@app.route("/api/generate", methods=["POST"])
def generate():
    data = request.get_json() or {}
    pa = data.get("pa", "").strip()

    if not pa:
        return jsonify({"error": "pa (VPA) is required"}), 400
    if not VPA_REGEX.match(pa):
        return jsonify({"error": "Invalid VPA format. Expected something like name@bank"}), 400

    try:
        uri = build_upi_uri(pa)  # build_upi_uri will add cu=INR
        png_bytes = generate_qr_png_bytes(uri, box_size=10)
        buf = BytesIO(png_bytes)
        return send_file(buf, mimetype="image/png", as_attachment=False, download_name="upi_qr.png")
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)

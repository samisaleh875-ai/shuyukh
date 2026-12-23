#!/usr/bin/env python3
"""سيرفر محلي بيحاكي توجيه Cloudflare Pages: /x/ → x/index.html · /x → x.html أو x/index.html · 404 → 404.html."""
import http.server, os, sys, socketserver

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
PORT = int(sys.argv[2] if len(sys.argv) > 2 else 8080)


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, *a):
        pass

    def send_head(self):
        p = self.path.split("?")[0].split("#")[0]
        cands = [p]
        if p.endswith("/"):
            cands.append(p + "index.html")
        else:
            cands += [p + ".html", p + "/index.html"]
        for c in cands:
            f = os.path.join(ROOT, c.lstrip("/"))
            if os.path.isfile(f):
                self.path = c
                return super().send_head()
        self.path = "/404.html"
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        try:
            body = open(os.path.join(ROOT, "404.html"), "rb").read()
        except Exception:
            body = b"404"
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        import io
        return io.BytesIO(body)


class S(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


with S(("127.0.0.1", PORT), H) as httpd:
    httpd.serve_forever()

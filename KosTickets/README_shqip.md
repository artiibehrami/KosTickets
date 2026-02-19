# KosTickets — Dokumentacion (Shqip)

## Përmbledhje

KosTickets është një aplikacion statik demo për rezervime autobusi, fluturimesh dhe eventesh. Ndërtohet me HTML, CSS dhe Vanilla JavaScript dhe përdor `localStorage` për të ruajtur të dhëna demo dhe rezervime.

---

## Si ta vraposh lokalisht

```bash
# Nga folderi i projektit
python -m http.server 8000
# ose
npx http-server . -p 8000
# Pastaj vizito:
http://localhost:8000/home.html
```

---

## Strukturë e përgjithshme file

- `home.html` — Faqja kryesore me kërkim
- `home.css` / `home.js` — Stil dhe logjikë klienti
- `booking.html` / `booking.js` — Krijimi i rezervimit
- `schedule.html` / `schedule.js` — Mapa e sedes dhe holds
- `checkout.html` / `checkout.js` — Pagesa, PDF/QR
- `js/` — skripta ndihmëse (utils, image-loader)
- `partials/` — header/footer (nëse përdoret)
- `docs/` — dokumentacion (këtë file)

---

## LocalStorage — Keys & shembuj

**Items**

- Key: `kostickets_demo_items_v1`
- Format: array me objekte

**Bookings**

- Key: `kostickets_bookings_v1`
- Format: array me rezervime

Shembull i rezervimit:

```json
{
  "id": "bk-1700000-abc123",
  "itemId": "bus-001",
  "seats": ["R1C1", "R1C2"],
  "total": 16,
  "passenger": { "name": "Erion", "email": "erion@example.com" },
  "createdAt": "2025-11-06T12:34:56Z"
}
```

---

## Siguria — vërejtje

- Ky projekt është demo; mos ruani numra kartash krediti në `localStorage` në prodhim.
- Sanitizoni inputet për të parandaluar XSS.
- Përdorni session cookie me `HttpOnly` & `Secure` në prodhim.

---

## Si të eksportosh dokumentacionin në PDF

1. Hap `docs/KosTickets_Dokumentacioni_shqip.html` në shfletues dhe bëni Print → Save as PDF.
2. Ose në terminal (nëse keni wkhtmltopdf):

```bash
wkhtmltopdf docs/KosTickets_Dokumentacioni_shqip.html KosTickets_Dokumentacioni_shqip.pdf
```

---

## Si të kontribuoni

- Fork → branch `feat/...` ose `fix/...` → PR
- Mesazh commit: `feat: ...`, `fix: ...`, `docs: ...`

---

## Kontakti

Për pyetje të mëtejshme, shkruaj: `help@kostickets.local` (shembull demo).

---

(Ende mund të shtoj më shumë seksione: arkitekturë e detajuar, tests, shembuj JSON për secilën rutë. Thuaji çfarë preferon.)

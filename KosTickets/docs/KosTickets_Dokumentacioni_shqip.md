# Dokumentacioni i Projektit KosTickets (Shqip)

Ky dokument përmbledh projektin "KosTickets" dhe përfshin strukturën e projektit, udhëzime përdorimi dhe skemën e bazës së të dhënave (SQL) të dhënë.

## Përmbledhje

KosTickets është një platformë për menaxhimin dhe rezervimin e biletave për ndeshjet në stadiumet lokale. Versioni në këtë dossier përfshin faqet statike HTML/CSS/JS për ndërfaqen e përdoruesit dhe një skemë MySQL për ruajtjen e përdoruesve, ndeshjeve, rezervimeve dhe pagesave.

## Përmbajtja e projektit

Skeda kryesore e dosjeve (fshini sipas nevojës):

- `about.html`, `about.css`, `about.js` — Faqja rreth projektit
- `home.html`, `home.css`, `home.js` — Faqja kryesore
- `booking.html`, `booking.css`, `booking.js` — Rezervimi i biletave
- `checkout.html`, `checkout.css`, `checkout.js` — Pagesa dhe përfundimi i rezervimit
- `booking-confirmation.html` — Konfirmimi i rezervimit
- `login.html`, `register.html`, `reset-password.html` — Menaxhimi i sesioneve dhe regjistrimit
- `schedule.html`, `schedule.css`, `schedule.js` — Lista e ndeshjeve
- `admin-dashboard.html`, `admin-dashboard.css`, `admin-dashboard.js` — Paneli i administratorit
- `user-dashboard.html` — Paneli i përdoruesit
- `contact.html`, `contact.css`, `contact.js` — Kontakt
- `blog.html` — Blog/Informacione
- `docs/` — Dokumentacioni dhe burime shtesë

(Ka edhe file tjera si `temp_css.txt` dhe `README_shqip.md`.)

## Kontrata e Sistemit (shkurt)

- Inputs: Formularë regjistrimi/login, zgjedhja e ndeshjes dhe vendit të uljes, info pagesës.
- Outputs: Rezervime të ruajtura, transaksione pagesash, fletë-konfirmimi/faqe të trajtuara.
- Gabime: Validim inputi, gabime pagesash, vend i uljes i zënë, çelës foreign key.

### Rastet kufitare të rëndësishme

- Rezervim kur stadiumi është plot.
- Përdorues pa verifikim të email-it.
- Një rezervim me pagesë të dështuar.

## Skema e Bazës së të Dhënave (MySQL)

Këtu përfshihet SQL i saktë që më dhatë. Mund ta ekzekutoni në MySQL/MariaDB për të krijuar bazën e të dhënave dhe të dhënat shembull.

```sql
CREATE DATABASE E_Tickets_Platform ;
use  E_Tickets_Platform;

CREATE TABLE Perdoruesit (
    perdorues_id INT AUTO_INCREMENT PRIMARY KEY,
    emer_mbiemer VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    fjalekalim_hash VARCHAR(255) NOT NULL,
    telefoni VARCHAR(20),
    verifikuar BOOLEAN DEFAULT FALSE,
    krijuar_me DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Verifikimet (
    verifikim_id INT AUTO_INCREMENT PRIMARY KEY,
    perdorues_id INT NOT NULL,
    kodi_verifikimit VARCHAR(10) NOT NULL,
    skadon_me DATETIME NOT NULL,
    perdorur BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (perdorues_id) REFERENCES Perdoruesit(perdorues_id)
);

CREATE TABLE Stadiumet (
    stadium_id INT AUTO_INCREMENT PRIMARY KEY,
    emer_stadiumi VARCHAR(100) NOT NULL,
    vendndodhja VARCHAR(150),
    kapaciteti INT
);

CREATE TABLE Ndeshjet (
    ndeshje_id INT AUTO_INCREMENT PRIMARY KEY,
    skuadra_vendase VARCHAR(100) NOT NULL,
    skuadra_mysafire VARCHAR(100) NOT NULL,
    data_ndeshjes DATETIME NOT NULL,
    stadium_id INT NOT NULL,
    cmimi_biletes DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (stadium_id) REFERENCES Stadiumet(stadium_id)
);

CREATE TABLE Rezervimet (
    rezervim_id INT AUTO_INCREMENT PRIMARY KEY,
    perdorues_id INT NOT NULL,
    ndeshje_id INT NOT NULL,
    vendi_uljes VARCHAR(10) NOT NULL,
    data_rezervimit DATETIME DEFAULT CURRENT_TIMESTAMP,
    statusi ENUM('ne_pritje','konfirmuar','anulluar') DEFAULT 'ne_pritje',
    FOREIGN KEY (perdorues_id) REFERENCES Perdoruesit(perdorues_id),
    FOREIGN KEY (ndeshje_id) REFERENCES Ndeshjet(ndeshje_id)
);

CREATE TABLE Pagesat (
    pagesa_id INT AUTO_INCREMENT PRIMARY KEY,
    rezervim_id INT NOT NULL,
    metoda_pageses ENUM('karte_krediti','paypal','transfer_bankar') NOT NULL,
    shuma DECIMAL(10,2) NOT NULL,
    statusi_pageses ENUM('sukses','deshtuar','ne_pritje') DEFAULT 'ne_pritje',
    data_transaksionit DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rezervim_id) REFERENCES Rezervimet(rezervim_id)
);

CREATE TABLE Aktivitetet_Perdoruesit (
    aktivitet_id INT AUTO_INCREMENT PRIMARY KEY,
    perdorues_id INT,
    tipi_aktivitetit VARCHAR(50),
    koha_aktivitetit DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (perdorues_id) REFERENCES Perdoruesit(perdorues_id)
);

INSERT INTO Perdoruesit (emer_mbiemer, email, fjalekalim_hash, telefoni, verifikuar)
VALUES
('Qemajl Kera', 'qemajl.kera@gmail.com', 'hash123', '+38344123456', TRUE),
('Kron Spanca', 'kron.spanca@gmail.com', 'hash456', '+38345123457', TRUE),
('Art Behrami', 'art.behrami@gmail.com', 'hash789', '+38349123458', FALSE);

INSERT INTO Verifikimet (perdorues_id, kodi_verifikimit, skadon_me, perdorur)
VALUES
(1, 'A9F4K2', '2025-10-30 12:00:00', TRUE),
(2, 'B3C7M8', '2025-10-25 10:00:00', TRUE),
(3, 'Z1X5P9', '2025-10-24 18:00:00', FALSE);


INSERT INTO Stadiumet (emer_stadiumi, vendndodhja, kapaciteti)
VALUES
('Ferki Aliu', 'Vushtrri, Kosove', 7000),
('Riza Lushta', 'Mitrovice, Kosove', 5000),
('Fadil Vokrri', 'Prishtine, Kosove', 14000);

INSERT INTO Ndeshjet (skuadra_vendase, skuadra_mysafire, data_ndeshjes, stadium_id, cmimi_biletes)
VALUES
('Vushtrria', 'Feronikeli 74', '2025-11-02 19:00:00', 1, 5),
('Trepça 89', 'Tefik çanga', '2025-11-05 18:00:00', 2, 4),
('Liria', 'Istogu', '2025-11-09 17:30:00', 3, 3);

INSERT INTO Rezervimet (perdorues_id, ndeshje_id, vendi_uljes, data_rezervimit, statusi)
VALUES
(1, 1, 'A12', '2025-10-23 14:00:00', 'konfirmuar'),
(2, 1, 'A13', '2025-10-23 14:05:00', 'ne_pritje'),
(1, 2, 'B05', '2025-10-23 15:10:00', 'konfirmuar'),
(3, 3, 'C10', '2025-10-23 15:30:00', 'anulluar');

INSERT INTO Pagesat (rezervim_id, metoda_pageses, shuma, statusi_pageses)
VALUES
(1, 'karte_krediti', 5, 'sukses'),
(2, 'paypal', 5, 'ne_pritje'),
(3, 'transfer_bankar', 4, 'sukses'),
(4, 'karte_krediti', 3, 'deshtuar');

INSERT INTO Aktivitetet_Perdoruesit (perdorues_id, tipi_aktivitetit)
VALUES
(1, 'hyrje_ne_sistem'),
(1, 'krijim_rezervimi'),
(2, 'verifikim_lloje'),
(3, 'anulim_rezervimi');
```

## Si të ekzekutoni SQL-në (shënim i shkurtër)

1. Hyni në MySQL/MariaDB:

```bash
mysql -u root -p
```

2. Ngjitni dhe ekzekutoni skriptin SQL të mësipërm.

## Si të krijoni PDF lokal nga ky dokument

Ju ofroj 3 opsione (përdorni njërën që keni të instaluar):

1. Pandoc (rekomandohet):

```bash
pandoc docs/KosTickets_Dokumentacioni_shqip.md -o docs/KosTickets_Dokumentacioni_shqip.pdf
```

2. wkhtmltopdf (nga HTML): konvertoni më parë markdown -> HTML, pastaj:

```bash
pandoc docs/KosTickets_Dokumentacioni_shqip.md -o docs/KosTickets_Dokumentacioni_shqip.html
wkhtmltopdf docs/KosTickets_Dokumentacioni_shqip.html docs/KosTickets_Dokumentacioni_shqip.pdf
```

3. Google Chrome (headless):

```bash
# shndërro markdown -> html me pandoc ose një editor, pastaj:
google-chrome --headless --disable-gpu --print-to-pdf=docs/KosTickets_Dokumentacioni_shqip.pdf docs/KosTickets_Dokumentacioni_shqip.html
```

Nëse dëshironi, unë mund të provoj të krijoj PDF automatikisht nga ky ambient (do të provoj me `pandoc`).

## Shtesa dhe hapat e ardhshëm (opsional)

- Shtoni një diagramë ER për bazën e të dhënave (dot/mermaid).
- Implementoni endpoint-et server-side për CRUD (API REST/GraphQL).
- Shtoni testet e integrimit për rezervimet dhe pagesat.

---

Nëse doni që të krijoj PDF tani, le të provoj ta konvertoj me `pandoc` në mjedisin tuaj të projektit. Nëse konvertimi nuk funksionon këtu, do t'ju jap udhëzime të sakta për Windows/Bash që të ekzekutoni lokal.

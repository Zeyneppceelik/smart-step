<div align="center">

<img src="mobile/assets/icon.png" alt="Smart Step logosu" width="112" />

# Smart Step

**Akıllı günlük yaşam asistanı**

Görevleri, evden çıkarken yanına alacağın eşyaları, günlük rutinleri ve son kullanma tarihi yaklaşan ürünleri tek bir yerde takip eder.
Alışkanlıklarını öğrenip hatırlatmaları sana göre ayarlar. Amaç unutkanlığı, zaman kaybını ve gıda israfını azaltmak.

<br />

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
<br />
![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

[Özellikler](#-özellikler) •
[Ekran görüntüleri](#-ekran-görüntüleri) •
[Mimari](#-sistem-mimarisi) •
[Teknolojiler](#-kullanılan-teknolojiler) •
[Kurulum](#-kurulum) •
[API](#-api) •
[Testler](#-testler)

</div>

---

## ✨ Özellikler

<table>
<tr>
<td width="50%" valign="top">

### ✅ Görevler
Tarih, saat, öncelik (düşük / normal / yüksek) ve etiketle görev ekle. Görev zamanı yaklaşınca ve geldiğinde bildirim alırsın.

</td>
<td width="50%" valign="top">

### 🎒 Eşyalar
Anahtar, şarj aleti, kart gibi her gün yanına alman gerekenleri listele. Evden çıkış saatinden önce tek bir bildirimle hatırlatılır.

</td>
</tr>
<tr>
<td valign="top">

### 🔁 Rutinler
Vitamin almak, kitap okumak gibi tekrar eden işleri haftanın belirli günlerine planla, ne kadar düzenli gittiğini takip et.

</td>
<td valign="top">

### 🧺 Ürünler
Buzdolabındaki ürünlerin son kullanma tarihini gir. 3 gün, 1 gün önce ve son gün uyarılırsın; tüketildi ya da çöpe gitti diye işaretlersin.

</td>
</tr>
<tr>
<td valign="top">

### 🧠 Kişiselleştirilmiş hatırlatma
Hatırlatma motoru geçmişine bakar: sık geciktiğin görevleri daha erken, sık unuttuğun eşyaları ek uyarıyla hatırlatır, rutinlerine daha uygun saat önerir.

</td>
<td valign="top">

### 📱 Tek kod, her ekran
Aynı uygulama telefonda alt sekme çubuğuyla, geniş ekranda yan menülü panoyla açılır. Bildirimler telefonda yerel olarak planlanır.

</td>
</tr>
</table>

---

## 📸 Ekran görüntüleri

### Mobil

<table>
<tr>
<td align="center" width="33%"><img src="docs/screenshots/mobile-today.png" alt="Bugün ekranı" /><br /><b>Bugün</b><br /><sub>Özet kartları ve günün listesi</sub></td>
<td align="center" width="33%"><img src="docs/screenshots/mobile-tasks.png" alt="Görevler ekranı" /><br /><b>Görevler</b><br /><sub>Öncelik ve etiketli görevler</sub></td>
<td align="center" width="33%"><img src="docs/screenshots/mobile-items.png" alt="Eşyalar ekranı" /><br /><b>Eşyalar</b><br /><sub>Çıkmadan önce kontrol listesi</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/mobile-routines.png" alt="Rutinler ekranı" /><br /><b>Rutinler</b><br /><sub>Günlük tekrar eden işler</sub></td>
<td align="center"><img src="docs/screenshots/mobile-products.png" alt="Ürünler ekranı" /><br /><b>Ürünler</b><br /><sub>Son kullanma tarihi takibi</sub></td>
<td align="center"><img src="docs/screenshots/mobile-settings.png" alt="Ayarlar ekranı" /><br /><b>Ayarlar</b><br /><sub>Profil, saat dilimi, bildirimler</sub></td>
</tr>
</table>

### Geniş ekran

<p align="center">
  <img src="docs/screenshots/desktop-today.png" alt="Geniş ekranda Bugün panosu" width="100%" />
  <br /><sub><b>Bugün panosu</b>: desenli yan menü, özet kartları ve dört bölümlü günlük görünüm</sub>
</p>

<table>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/desktop-tasks.png" alt="Geniş ekranda Görevler" /><br /><b>Görevler</b></td>
<td align="center" width="50%"><img src="docs/screenshots/desktop-products.png" alt="Geniş ekranda Ürünler" /><br /><b>Ürünler</b></td>
</tr>
</table>

### Giriş ve API

<table>
<tr>
<td align="center" width="34%"><img src="docs/screenshots/signin-mobile.png" alt="Giriş ekranı" /><br /><b>Giriş</b></td>
<td align="center" width="66%"><img src="docs/screenshots/api-docs.png" alt="Swagger API belgesi" /><br /><b>Otomatik API belgesi</b> (<code>/docs</code>)</td>
</tr>
</table>

---

## 🏗 Sistem mimarisi

Proje iki parçadan oluşur: **Expo ile yazılmış bir mobil uygulama** ve **FastAPI ile yazılmış bir REST API**. İkisi de katmanlı (clean architecture) bir yapıdadır; iş kuralları altyapıdan bağımsızdır.

### Genel bakış

```mermaid
flowchart LR
    subgraph Client["📱 İstemci"]
        Phone["Telefon<br/>(Expo Go / derleme)"]
        Web["Tarayıcı<br/>(web önizleme)"]
    end

    subgraph Docker["🐳 Docker Compose"]
        API["⚡ FastAPI<br/>uvicorn :8000"]
        DB[("🐘 PostgreSQL 17<br/>:5433")]
    end

    Notif["🔔 Yerel bildirimler<br/>expo-notifications"]
    Store["🔐 SecureStore<br/>JWT saklama"]

    Phone -- "HTTP/JSON + JWT" --> API
    Web -- "HTTP/JSON + JWT" --> API
    API -- "SQLAlchemy / psycopg" --> DB
    Phone --> Notif
    Phone --> Store
```

### Katmanlar

```mermaid
flowchart TB
    subgraph Mobile["📱 mobile (React Native · Expo · TypeScript)"]
        direction TB
        MA["<b>app + presentation</b><br/>Ekranlar, sekmeler, ortak bileşenler, tema, animasyonlar"]
        MB["<b>application</b><br/>AssistantProvider: oturum, veri yenileme, uygulama durumu"]
        MC["<b>domain</b><br/>Tipler, tarih kuralları, bugünün özeti"]
        MD["<b>data</b><br/>API istemcisi, token saklama, bildirim planlama"]
        MA --> MB --> MC
        MB --> MD
    end

    subgraph Backend["⚙️ backend (Python · FastAPI)"]
        direction TB
        BA["<b>presentation</b><br/>Router'lar, Pydantic şemaları, bağımlılıklar"]
        BB["<b>application</b><br/>Kullanım senaryoları (Auth, Task, Habit, Product, Assistant)"]
        BC["<b>domain</b><br/>Varlıklar, portlar, hatırlatma motoru"]
        BD["<b>infrastructure</b><br/>SQLAlchemy depoları, Argon2, JWT, ayarlar"]
        BA --> BB --> BC
        BD -. "portları uygular" .-> BC
    end

    MD == "REST / JSON" ==> BA
    BD ==> PG[("PostgreSQL 17")]
```

Backend'de bağımlılıklar **içe doğrudur**: `domain` hiçbir katmanı tanımaz, `application` yalnızca `domain`'i ve portları bilir. Portların gerçek karşılıkları `infrastructure` içindedir ve [`presentation/deps.py`](backend/app/presentation/deps.py) ile [`main.py`](backend/app/main.py) içinde bağlanır. Bu sayede hatırlatma motoru veritabanı olmadan birim testleriyle doğrulanabilir.

### Bir hatırlatmanın yolculuğu

```mermaid
sequenceDiagram
    autonumber
    actor U as Kullanıcı
    participant App as Mobil uygulama
    participant API as FastAPI
    participant Eng as Hatırlatma motoru
    participant DB as PostgreSQL

    U->>App: Uygulamayı açar
    App->>API: GET /assistant/reminders (JWT)
    API->>DB: Görevler, eşyalar, rutinler, ürünler ve geçmiş kayıtlar
    DB-->>API: Kayıtlar
    API->>Eng: Kayıtlar + kullanıcı geçmişi
    Eng-->>API: Kişiselleştirilmiş hatırlatma listesi
    API-->>App: JSON
    App->>App: Önümüzdeki 14 gün için yerel bildirim planlar
    Note over App: Bildirimler internet olmadan da zamanında gelir
```

### Veri modeli

```mermaid
erDiagram
    USER ||--o{ TASK : "sahibi"
    USER ||--o{ HABIT : "sahibi"
    USER ||--o{ PRODUCT : "sahibi"
    HABIT ||--o{ HABIT_LOG : "günlük kayıt"

    USER {
        int id
        string email
        string password_hash
        string name
        string timezone
    }
    TASK {
        int id
        string title
        string notes
        string label
        string priority "low | normal | high"
        datetime due_at
        datetime completed_at
    }
    HABIT {
        int id
        string kind "item | routine"
        string title
        int[] days "0 = Pazartesi"
        time time
        date active_from
    }
    HABIT_LOG {
        int id
        date day
        datetime completed_at
    }
    PRODUCT {
        int id
        string name
        string quantity
        date expires_on
        string status
        datetime closed_at
    }
```

### Hatırlatma kuralları

Kurallar [`reminder_engine.py`](backend/app/domain/reminder_engine.py) dosyasındadır. Kişiselleştirme için en az 4 kayıtlık geçmiş gerekir.

| Konu | Normal | Kişiselleştirilmiş |
| --- | --- | --- |
| ✅ Görev | 1 saat önce ve zamanında | Görevlerinin %40'ı gecikiyorsa **3 saat önce** |
| 🎒 Eşya | Çıkıştan 15 dakika önce, tek bildirimde | Son 4 haftada %30 atlandıysa **30 dakika daha erken** ek uyarı |
| 🔁 Rutin | Saatinde | Sık atlanıyorsa 30 dakika önce ek uyarı; genelde başka saatte yapılıyorsa **yeni saat önerisi** |
| 🧺 Ürün | 3 gün, 1 gün önce ve son gün, 09:00 | Ürünlerin %25'i çöpe gittiyse **5 gün önceden** |

---

## 🧰 Kullanılan teknolojiler

### Mobil

| Teknoloji | Sürüm | Kullanım amacı |
| --- | --- | --- |
| [React Native](https://reactnative.dev) | 0.88 | Arayüz |
| [Expo](https://expo.dev) | SDK 58 | Geliştirme ortamı, derleme, yerel modüller |
| [Expo Router](https://docs.expo.dev/router/introduction/) | 58 | Dosya tabanlı gezinme ve sekmeler |
| [TypeScript](https://www.typescriptlang.org) | 6.0 | Tip güvenliği |
| expo-notifications | 58 | Yerel hatırlatma bildirimleri |
| expo-secure-store | 58 | JWT'nin cihazda şifreli saklanması |
| react-native-web | 0.21 | Tarayıcıda çalışan önizleme |
| lucide-react-native | 1.x | Simgeler |
| Crimson Pro · Lato · Spline Sans Mono | — | Yazı tipleri (Google Fonts) |
| ESLint (eslint-config-expo) | 9 | Kod denetimi |

### Backend

| Teknoloji | Sürüm | Kullanım amacı |
| --- | --- | --- |
| [Python](https://www.python.org) | 3.12 | Çalışma ortamı |
| [FastAPI](https://fastapi.tiangolo.com) | 0.115+ | REST API ve otomatik OpenAPI belgesi |
| Uvicorn | 0.30+ | ASGI sunucusu |
| [SQLAlchemy](https://www.sqlalchemy.org) | 2.0 | ORM ve depo katmanı |
| psycopg | 3.2+ | PostgreSQL sürücüsü |
| Pydantic + pydantic-settings | 2.x | Girdi doğrulama ve ortam ayarları |
| PyJWT | 2.9+ | Oturum belirteçleri |
| argon2-cffi | 23+ | Parola özetleme (Argon2) |
| pytest + httpx | 8+ | Birim ve API testleri |

### Altyapı

| Teknoloji | Kullanım amacı |
| --- | --- |
| [PostgreSQL 17](https://www.postgresql.org) (alpine) | Kalıcı veri |
| [Docker Compose](https://docs.docker.com/compose/) | API, veritabanı ve test ortamını tek komutla kaldırma |
| Çok aşamalı Dockerfile | `api` ve `test` hedefleri; API yetkisiz `nobody` kullanıcısıyla çalışır |

---

## 🚀 Kurulum

### Gerekenler

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org) 22 veya üstü
- Telefonda [Expo Go](https://expo.dev/go) (isteğe bağlı; tarayıcıda da çalışır)

### 1. Depoyu klonla

```bash
git clone https://github.com/Zeyneppceelik/smart-step.git
cd smart-step
```

### 2. Ortam değişkenlerini ayarla

`.env.example` dosyasını `.env` adıyla kopyala ve değerleri doldur:

```bash
cp .env.example .env
```

| Değişken | Açıklama |
| --- | --- |
| `POSTGRES_PASSWORD` | Veritabanı parolası (harf ve rakam) |
| `JWT_SECRET` | En az 32 karakter. Üretmek için: `python -c "import secrets; print(secrets.token_hex(32))"` |

### 3. Backend ve veritabanını başlat

```bash
docker compose up -d --build
```

| Adres | Ne var |
| --- | --- |
| http://localhost:8000/docs | Swagger arayüzü (API'yi tarayıcıdan dene) |
| http://localhost:8000/health | Sağlık kontrolü |

Tablolar uygulama ilk açıldığında otomatik oluşturulur.

### 4. Mobil uygulamayı başlat

```bash
cd mobile
npm install
npx expo start
```

- **Telefonda:** Telefon ve bilgisayar aynı Wi-Fi ağındayken QR kodu Expo Go ile okut.
- **Tarayıcıda:** Terminalde `w` tuşuna bas. Geniş ekranda üstteki telefon simgesiyle mobil önizlemeye geçebilirsin (tarayıcıda bildirim yoktur).

> [!TIP]
> Uygulamayı hızlıca tanımak için yeni bir hesap açıp **Örnek kayıtları ekle** düğmesine bas. Hesabın düzenlenebilir örnek görev, eşya, rutin ve ürünlerle dolar.

> [!NOTE]
> Telefon sunucuya ulaşamıyorsa Windows Güvenlik Duvarı'nda 8000 portuna izin ver. Farklı bir sunucu için `EXPO_PUBLIC_API_URL` değişkenini tanımla.

---

## 🔌 API

Tüm uç noktalar (kimlik dışındakiler) `Authorization: Bearer <token>` başlığı ister. Ayrıntılı şemalar için `/docs` sayfasına bak.

| Grup | Yöntem | Uç nokta | Açıklama |
| --- | --- | --- | --- |
| **Kimlik** | `POST` | `/auth/register` | Hesap oluştur, token al |
| | `POST` | `/auth/login` | Giriş yap |
| | `GET` `PUT` | `/auth/me` | Profili oku / güncelle |
| **Görevler** | `GET` `POST` | `/tasks` | Listele / ekle |
| | `PUT` `DELETE` | `/tasks/{id}` | Güncelle / sil |
| | `PUT` | `/tasks/{id}/done` | Tamamlandı olarak işaretle |
| **Eşyalar ve rutinler** | `GET` `POST` | `/habits` | Listele / ekle |
| | `PUT` `DELETE` | `/habits/{id}` | Güncelle / sil |
| | `PUT` | `/habits/{id}/today` | Bugün için yapıldı işaretle |
| **Ürünler** | `GET` `POST` | `/products` | Listele / ekle |
| | `PUT` `DELETE` | `/products/{id}` | Güncelle / sil |
| | `PUT` | `/products/{id}/status` | Tüketildi / çöpe gitti |
| **Akıllı asistan** | `GET` | `/assistant/reminders` | Planlanacak hatırlatmalar |
| | `GET` | `/assistant/suggestions` | Saat ve alışkanlık önerileri |
| | `POST` | `/assistant/samples` | Boş hesaba örnek kayıt ekle |
| **Sistem** | `GET` | `/health` | Sağlık kontrolü |

---

## 📁 Proje yapısı

```
smart-step/
├── docker-compose.yml          # api, db ve test servisleri
├── .env.example
├── backend/
│   ├── Dockerfile              # api ve test hedefleri
│   ├── app/
│   │   ├── main.py             # uygulama fabrikası, bağımlılıkların bağlanması
│   │   ├── domain/             # varlıklar, portlar, hatırlatma motoru
│   │   ├── application/        # servisler (kullanım senaryoları)
│   │   ├── infrastructure/     # SQLAlchemy tabloları/depoları, Argon2, JWT
│   │   └── presentation/       # router'lar, şemalar, bağımlılıklar
│   └── tests/                  # hatırlatma motoru ve API testleri
├── mobile/
│   ├── app.json
│   ├── assets/                 # ikonlar ve açılış görseli
│   └── src/
│       ├── app/                # Expo Router ekranları ((tabs), sign-in)
│       ├── application/        # AssistantProvider
│       ├── domain/             # tipler, tarih kuralları
│       ├── data/               # API istemcisi, bildirimler, token saklama
│       └── presentation/       # bileşenler, formlar, tema, animasyonlar
└── docs/screenshots/           # README görselleri
```

---

## 🧪 Testler

```bash
# Backend: geçici (tmpfs) bir PostgreSQL üzerinde pytest
docker compose run --build --rm test

# Mobil: tarih kuralları, tip denetimi ve lint
cd mobile
npm test
npm run typecheck
npm run lint
```

| Paket | Kapsam |
| --- | --- |
| `backend/tests/test_reminder_engine.py` | Normal ve kişiselleştirilmiş hatırlatma kuralları, öneriler |
| `backend/tests/test_api.py` | Kayıt, giriş, CRUD, yetki, profil, etiket ve örnek kayıt senaryoları |
| `mobile/src/domain/dates.test.ts` | Tarih ve saat yardımcıları |

---

## 🔒 Güvenlik

- Parolalar **Argon2** ile özetlenir; düz metin saklanmaz.
- Oturum **JWT** ile yönetilir; telefonda token **SecureStore** içinde şifreli tutulur.
- Her kullanıcı yalnızca kendi kayıtlarına erişebilir.
- API konteyneri yetkisiz `nobody` kullanıcısıyla çalışır, veritabanı portu yalnızca `127.0.0.1`'e açıktır.

## ⚠️ Bilinen sınırlar

- Bildirimler telefonda 14 günlük (en fazla 60 adet) planlanır ve uygulama her açıldığında yenilenir.
- Android pil tasarrufu bildirimleri birkaç dakika geciktirebilir.
- Tablolar ve sonradan eklenen sütunlar açılışta tamamlanır. Daha büyük şema değişiklikleri için Alembic gibi bir geçiş aracı eklenmelidir.
- Yayına alırken API HTTPS arkasında çalıştırılmalı ve giriş denemelerine sınır konmalıdır.

---

<div align="center">
<sub>Zeynep Çelik tarafından geliştirildi.</sub>
</div>

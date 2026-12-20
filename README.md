# Smart Step

Görevleri, yanına alınacak eşyaları, günlük rutinleri ve son kullanma tarihi yaklaşan ürünleri takip eden akıllı günlük yaşam asistanı. Unutkanlığı, zaman kaybını ve gıda israfını azaltmayı amaçlar.

## Mimari

```
┌────────────── mobile (React Native, Expo, TypeScript) ───────────────┐
│ app + presentation   Ekranlar, sekmeler, ortak bileşenler            │
│ application          Oturum, veri yenileme, uygulama durumu          │
│ domain               Tipler ve tarih kuralları                       │
│ data                 API istemcisi, oturum saklama, bildirimler      │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTP/JSON + JWT
┌───────────────────── backend (Python, FastAPI) ──────────────────────┐
│ presentation         Uç noktalar, girdi doğrulama                    │
│ application          Kullanım senaryoları (servisler)                │
│ domain               Varlıklar, portlar, hatırlatma motoru           │
│ infrastructure       PostgreSQL, Argon2, JWT                         │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ SQLAlchemy
                           PostgreSQL 17
```

Backend'de bağımlılıklar içe doğrudur: `domain` hiçbir katmanı tanımaz, `application` yalnızca `domain`'i ve portları bilir. Portların gerçek karşılıkları `infrastructure` içindedir ve `presentation/deps.py` ile `main.py` içinde bağlanır.

## Hatırlatma kuralları

Kurallar [reminder_engine.py](backend/app/domain/reminder_engine.py) dosyasındadır. Kişiselleştirme için en az 4 kayıtlık geçmiş gerekir.

| Konu | Normal | Kişiselleştirilmiş |
| --- | --- | --- |
| Görev (düşük, normal, yüksek öncelik) | 1 saat önce ve zamanında | Görevlerinin %40'ı gecikiyorsa 3 saat önce |
| Eşya | Çıkıştan 15 dakika önce, tek bildirimde | Son 4 haftada %30 atlandıysa 30 dakika daha erken ek uyarı |
| Rutin | Saatinde | Sık atlanıyorsa 30 dakika önce ek uyarı; genelde başka saatte yapılıyorsa yeni saat önerisi |
| Ürün | 3 gün, 1 gün önce ve son gün, 09:00 | Ürünlerin %25'i çöpe gittiyse 5 gün önceden |

## Çalıştırma

Gerekenler: Docker Desktop, Node.js 22+ ve telefonda Expo Go.

1. `.env.example` dosyasını `.env` adıyla kopyalayıp değerleri doldurun.
2. Backend ve veritabanı:

   ```
   docker compose up -d --build
   ```

   API belgeleri: http://localhost:8000/docs

3. Mobil uygulama:

   ```
   cd mobile
   npm install
   npx expo start
   ```

   Telefon ve bilgisayar aynı Wi-Fi ağındayken QR kodu Expo Go ile okutun. Tarayıcı önizlemesi için `w` tuşuna basın (tarayıcıda bildirim yoktur).

Telefon sunucuya ulaşamıyorsa Windows Güvenlik Duvarı'nda 8000 portuna izin verin. Farklı bir sunucu için `EXPO_PUBLIC_API_URL` değişkenini tanımlayın.

## Testler

```
docker compose run --build --rm test
cd mobile
npm test
npm run typecheck
```

## Bilinen sınırlar

- Bildirimler telefonda 14 günlük (en fazla 60 adet) planlanır ve uygulama her açıldığında yenilenir.
- Android pil tasarrufu bildirimleri birkaç dakika geciktirebilir.
- Tablolar ve sonradan eklenen sütunlar açılışta tamamlanır. Daha büyük şema değişiklikleri için Alembic gibi bir geçiş aracı eklenmelidir.
- Yayına alırken API HTTPS arkasında çalıştırılmalı ve giriş denemelerine sınır konmalıdır.

# Ghost Racing

**Kendi hayaletine karşı yarıştığın, tamamen kapılar ve flip-flop'larla çalışan bir oyun.**

![Kırmızı oyuncu arabası ıslak tuz gölünde yarı saydam mavi hayalet arabayla yarışıyor, gökyüzü gün batımına dönüyor](gorseller/yaris.webp)

İlk yarışını devre kaydeder. Sonraki yarışlarda karşına o kayıt çıkar: 16 turun her biri hafızada bir bit, rakibin de o 16 bittir. Onu yenersen yeni hayalet son yarışın olur.

Oyunun kuralları JavaScript'te yazılı değildir. Sayfa, [simulator.io'daki devrenin](https://simulator.io/board/egII3WjG2H/1) aynısını kapı kapı çalıştırır. Üç boyutlu sahne yalnızca devrenin çıkışlarını çizer.

> **In English:** A racing game that runs on logic gates and 59 flip-flops. The circuit records your first race bit by bit and replays it as a ghost to beat. The page simulates the same netlist as the simulator.io board and renders its outputs in 3D with Three.js. Built for a Logic Design lab at Ege University.

## Oyna

`sayfa/ghost-racing.html` dosyasını indirip tarayıcıda aç. Tek dosyadır; kurulum ve internet gerekmez.

| Tuş | İşi |
|---|---|
| Enter | START |
| Boşluk | VİTES |
| 1, 2, 3 | Yarış, Devre, Durumlar görünümü |
| B | Blok etiketleri |

Işıklar yeşil yanınca yarış başlar. İbre koyu sarı bölgeye gelince vites at. Yarış 8 gidiş, 8 dönüş olmak üzere 16 turdur; dönüşte pist tersten gelir ve tempo hızlanır. Hayalet öndeyken onun rüzgârına girersin ve bir önceki bölge de sayılır.

## Devre

| | |
|---|---|
| Durum | 8 (3 flip-flop) |
| Flip-flop | 59 |
| Hafıza | 2 adet 16 bitlik kaydırmalı yazmaç |
| Eleman | 200 (flip-flop, kapı, toplayıcı, kod çözücü, MUX, gösterge) |

```mermaid
stateDiagram-v2
    state "Bekle (000)" as B
    state "Işık 1 (100)" as I1
    state "Kayıt (101)" as K
    state "Hazır (111)" as H
    state "Işık 2 (011)" as I2
    state "Düello (010)" as D
    state "Sonuç (110)" as S
    state "Hatalı (001)" as X
    [*] --> B
    B --> I1: START
    I1 --> B: erken vites
    I1 --> K: ışıklar bitti
    K --> H: 16 tur bitti
    H --> I2: START
    I2 --> D: ışıklar bitti
    I2 --> X: erken vites
    X --> I2: START
    D --> S: 16 tur bitti
    S --> H: START
```

Durum kodları her geçişte yalnızca bir bit değişecek şekilde seçildi.

| Blok | Görevi | Oyunda |
|---|---|---|
| 1 Giriş | Tuş basışını tek saat vuruşluk sinyale çevirir | START ve VİTES |
| 2 Durum makinesi | 8 durumu tutar | Start lambaları, durum yazısı |
| 3 Ritim | İbreyi 1, 2, 3, 4 diye döndürür | İbre, vites sayısı, kanattaki ışıklar |
| 4 Tur ve pist | Turu sayar, hedef vitesi üretir | Tur levhaları, yoldaki sarı bölge |
| 5 İsabet | Basış doğru anda mı, karar verir | Egzoz alevi ya da duman |
| 6 Skor | İki skoru sayar ve karşılaştırır | Arabaların arasındaki mesafe |
| 7 Hafıza | Bir yazmaç hayaleti oynatır, diğeri seni kaydeder | Hayalet araba |

Bu eşleştirme oyunun içinde de var. **Bloklar** düğmesi her öğenin hangi bloktan geldiğini yazar, etikete basınca o blok canlı devrede açılır.

| | |
|---|---|
| ![Yarış ekranında öğelerin üstünde devre bloklarının adları](gorseller/bloklar.jpg) | ![Canlı devre görünümü, yanan kablolar parlak yeşil](gorseller/devre.jpg) |
| Bloklar açıkken yarış | Canlı devre |
| ![Durum diyagramı, Boole fonksiyonları ve durum tablosu](gorseller/durumlar.jpg) | ![Kazanan kırmızı araba, konfeti ve arkada hayalet](gorseller/kazanma.jpg) |
| Durum diyagramı ve tablosu | Kazanma |

## Nasıl sınandı

- Devre, ayrı yazılmış bir kural modeliyle normal ve yavaş modda 120.000'er saat kenarı boyunca karşılaştırıldı: `node devre/kaynak/testlogic.js`, yavaş mod için başına `SLOW=1`.
- simulator.io'nun kendi motoru ile sayfadaki simülatör aynı tahtada aynı sonucu verdi.
- 2B'den 3B'ye geçişte eski ve yeni sayfa aynı tuşlarla yedi senaryoda çalıştırıldı. 42.773 karede göstergeler ve durumlar birebir aynı kaldı.

## Klasörler

| Yol | İçinde |
|---|---|
| `sayfa/ghost-racing.html` | Oynanan sayfa |
| `sayfa/kaynak/` | Sayfanın kaynakları; `node sayfa/kaynak/paketle.js` tek dosyada toplar |
| `devre/ghost-racing-board.json` | simulator.io tahtası |
| `devre/kaynak/` | Devrenin tasarımı, yerleşimi ve testleri |

`devre/kaynak/` içindeki yerleşim betiği ve tahta testi olduğu gibi çalışmaz: `engine.js`, burada bulunmayan simulator.io dosyalarını ister.

Araba, pist, gökyüzü ve dokuların tamamı kodla üretilir, hazır model kullanılmaz. Tarayıcı WebGL açamazsa sayfa 2B çizime döner; elle denemek için adresin sonuna `?2d` ekle.

---

Ege Üniversitesi Mantık Tasarımı dersi, Lab 11 grup projesi. 3B çizim için [Three.js](https://threejs.org) (MIT) kullanıldı.

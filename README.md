# Ghost Racing

Mantık Tasarımı Lab 11 projesi: kendi hayaletine karşı yarıştığın, tamamen kapılar ve flip-flop'larla çalışan bir oyun.

- **Devre:** https://simulator.io/board/egII3WjG2H/1
- **Oyun sayfası:** `sayfa/ghost-racing.html` dosyasını tarayıcıda aç. Aynı devreyi kapı kapı çalıştırır, yarışı Three.js ile üç boyutlu gösterir. Tek dosyadır, internet gerekmez.

## Nasıl oynanır

START'a bas, ışıklar yeşil yanınca yarış başlar. İbre koyu sarı bölgeye gelince VİTES'e bas. İlk yarışı devre kaydeder, sonraki yarışlarda o kayıtla yarışırsın. Kazanırsan yeni hayalet son yarışın olur.

Yarış 16 turdur: 8 gidiş, 8 dönüş. Dönüşte pist tersten gelir ve tempo hızlanır.

Tuşlar: Enter START, Boşluk VİTES, 1/2/3 görünümler (Yarış, Devre, Durumlar), B blok etiketleri.

**Bloklar** düğmesi, ekrandaki her şeyin devrenin hangi bloğundan geldiğini gösterir. Bir etikete basınca o blok Devre görünümünde açılır.

Tarayıcı WebGL açamazsa sayfa eski 2B çizime döner. Elle denemek için adresin sonuna `?2d` ekle.

## Klasörler

- `sayfa/ghost-racing.html`: oyun sayfası
- `sayfa/kaynak/`: sayfanın kaynakları. `node sayfa/kaynak/paketle.js` hepsini tek HTML dosyasında toplar
- `devre/ghost-racing-board.json`: simulator.io tahtası (8 durum, 59 flip-flop)
- `devre/kaynak/`: devrenin tasarımı, yerleşimi ve testleri. Olduğu gibi çalışmaz: dosya yolları geliştirme klasörüne göredir ve `engine.js`, burada bulunmayan simulator.io dosyalarını ister.

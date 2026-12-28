/**
 * Data materi terstruktur (JSON-compatible) untuk ABI – Calistung Interaktif.
 * Berisi huruf A–Z (plus panduan urutan goresan 0..100), angka 0–9,
 * suku kata papan tulis, kata susun acak, benda berhitung, dan soal penjumlahan.
 */
window.ABI_DATA = {
  letters: [
    { char: "A", lower: "a", ttsName: "a", word: "Apel", emoji: "🍎", strokes: [[[50,14],[20,86]], [[50,14],[80,86]], [[32,58],[68,58]]] },
    { char: "B", lower: "b", ttsName: "bé", word: "Bola", emoji: "⚽", strokes: [[[28,14],[28,86]], [[28,14],[62,14],[72,26],[72,38],[60,48],[28,48]], [[28,48],[64,48],[76,60],[76,74],[62,86],[28,86]]] },
    { char: "C", lower: "c", ttsName: "cé", word: "Ceri", emoji: "🍒", strokes: [[[76,26],[60,14],[38,16],[24,34],[24,66],[38,84],[60,86],[76,74]]] },
    { char: "D", lower: "d", ttsName: "dé", word: "Domba", emoji: "🐑", strokes: [[[28,14],[28,86]], [[28,14],[58,16],[76,34],[76,66],[58,84],[28,86]]] },
    { char: "E", lower: "e", ttsName: "é", word: "Ember", emoji: "🪣", strokes: [[[28,14],[28,86]], [[28,14],[74,14]], [[28,50],[66,50]], [[28,86],[74,86]]] },
    { char: "F", lower: "f", ttsName: "éf", word: "Foto", emoji: "📷", strokes: [[[28,14],[28,86]], [[28,14],[74,14]], [[28,50],[66,50]]] },
    { char: "G", lower: "g", ttsName: "gé", word: "Gajah", emoji: "🐘", strokes: [[[74,26],[58,14],[36,16],[22,34],[22,66],[36,84],[58,86],[76,74],[76,52],[54,52]]] },
    { char: "H", lower: "h", ttsName: "ha", word: "Harimau", emoji: "🐯", strokes: [[[26,14],[26,86]], [[74,14],[74,86]], [[26,50],[74,50]]] },
    { char: "I", lower: "i", ttsName: "i", word: "Ikan", emoji: "🐟", strokes: [[[50,14],[50,86]], [[32,14],[68,14]], [[32,86],[68,86]]] },
    { char: "J", lower: "j", ttsName: "jé", word: "Jeruk", emoji: "🍊", strokes: [[[64,14],[64,66],[54,84],[36,86],[24,74]]] },
    { char: "K", lower: "k", ttsName: "ka", word: "Kucing", emoji: "🐱", strokes: [[[28,14],[28,86]], [[74,14],[28,52]], [[44,40],[76,86]]] },
    { char: "L", lower: "l", ttsName: "él", word: "Lampu", emoji: "💡", strokes: [[[30,14],[30,86]], [[30,86],[74,86]]] },
    { char: "M", lower: "m", ttsName: "ém", word: "Mangga", emoji: "🥭", strokes: [[[20,86],[20,14]], [[20,14],[50,56],[80,14]], [[80,14],[80,86]]] },
    { char: "N", lower: "n", ttsName: "én", word: "Nanas", emoji: "🍍", strokes: [[[24,86],[24,14]], [[24,14],[76,86]], [[76,86],[76,14]]] },
    { char: "O", lower: "o", ttsName: "o", word: "Obat", emoji: "💊", strokes: [[[50,14],[26,26],[20,50],[26,74],[50,86],[74,74],[80,50],[74,26],[50,14]]] },
    { char: "P", lower: "p", ttsName: "pé", word: "Pisang", emoji: "🍌", strokes: [[[28,14],[28,86]], [[28,14],[62,14],[76,26],[76,40],[62,52],[28,52]]] },
    { char: "Q", lower: "q", ttsName: "ki", word: "Quran", emoji: "📖", strokes: [[[50,14],[26,26],[20,50],[26,74],[50,86],[74,74],[80,50],[74,26],[50,14]], [[58,64],[82,88]]] },
    { char: "R", lower: "r", ttsName: "ér", word: "Rusa", emoji: "🦌", strokes: [[[28,14],[28,86]], [[28,14],[62,14],[74,26],[74,40],[62,50],[28,50]], [[48,50],[76,86]]] },
    { char: "S", lower: "s", ttsName: "és", word: "Sapi", emoji: "🐄", strokes: [[[72,24],[58,14],[36,16],[26,28],[32,42],[68,56],[74,72],[60,86],[36,86],[24,74]]] },
    { char: "T", lower: "t", ttsName: "té", word: "Topi", emoji: "👒", strokes: [[[20,16],[80,16]], [[50,16],[50,86]]] },
    { char: "U", lower: "u", ttsName: "u", word: "Ular", emoji: "🐍", strokes: [[[26,14],[26,66],[38,84],[62,84],[74,66],[74,14]]] },
    { char: "V", lower: "v", ttsName: "vé", word: "Vas", emoji: "🏺", strokes: [[[22,14],[50,86]], [[50,86],[78,14]]] },
    { char: "W", lower: "w", ttsName: "wé", word: "Wortel", emoji: "🥕", strokes: [[[16,14],[32,86],[50,42],[68,86],[84,14]]] },
    { char: "X", lower: "x", ttsName: "éks", word: "Xilofon", emoji: "🎵", strokes: [[[22,14],[78,86]], [[78,14],[22,86]]] },
    { char: "Y", lower: "y", ttsName: "yé", word: "Yoyo", emoji: "🪀", strokes: [[[22,14],[50,52]], [[78,14],[50,52]], [[50,52],[50,86]]] },
    { char: "Z", lower: "z", ttsName: "zét", word: "Zebra", emoji: "🦓", strokes: [[[24,16],[76,16]], [[76,16],[24,84]], [[24,84],[76,84]]] }
  ],

  numbers: [
    { digit: "0", word: "Nol", emoji: "🥚", itemName: "telur", strokes: [[[50,14],[28,26],[22,50],[28,74],[50,86],[72,74],[78,50],[72,26],[50,14]]] },
    { digit: "1", word: "Satu", emoji: "🍭", itemName: "lolipop", strokes: [[[36,28],[52,14],[52,86]], [[32,86],[72,86]]] },
    { digit: "2", word: "Dua", emoji: "🍬", itemName: "permen", strokes: [[[26,30],[38,16],[62,16],[74,30],[68,48],[26,86],[76,86]]] },
    { digit: "3", word: "Tiga", emoji: "🍎", itemName: "apel", strokes: [[[26,24],[44,14],[68,20],[72,36],[54,48],[38,48]], [[54,48],[74,60],[72,78],[48,86],[26,76]]] },
    { digit: "4", word: "Empat", emoji: "⭐", itemName: "bintang", strokes: [[[60,14],[22,62],[78,62]], [[60,14],[60,86]]] },
    { digit: "5", word: "Lima", emoji: "🎈", itemName: "balon", strokes: [[[70,16],[30,16],[28,46],[56,44],[74,56],[72,76],[52,86],[28,80]]] },
    { digit: "6", word: "Enam", emoji: "🍓", itemName: "stroberi", strokes: [[[66,18],[44,16],[26,34],[24,64],[38,84],[64,84],[76,66],[66,50],[40,50],[26,64]]] },
    { digit: "7", word: "Tujuh", emoji: "🍩", itemName: "donat", strokes: [[[24,16],[76,16],[40,86]]] },
    { digit: "8", word: "Delapan", emoji: "🐟", itemName: "ikan", strokes: [[[50,48],[30,36],[32,20],[50,14],[68,20],[70,36],[50,48],[28,62],[28,78],[50,86],[72,78],[72,62],[50,48]]] },
    { digit: "9", word: "Sembilan", emoji: "🧁", itemName: "kue", strokes: [[[74,36],[60,16],[36,16],[24,34],[32,50],[56,52],[74,36]], [[74,36],[70,68],[52,86],[30,82]]] }
  ],

  syllables: [
    { parts: ["BA", "CA"], ttsParts: ["ba", "ca"], word: "BACA", ttsWord: "baca", hint: "Ayo rajin membaca!", emoji: "📖" },
    { parts: ["BA", "PA"], ttsParts: ["ba", "pa"], word: "BAPA", ttsWord: "bapa", hint: "Panggilan untuk ayah", emoji: "👨" },
    { parts: ["I", "BU"], ttsParts: ["i", "bu"], word: "IBU", ttsWord: "ibu", hint: "Ibu yang penyayang", emoji: "👩" },
    { parts: ["BU", "KU"], ttsParts: ["bu", "ku"], word: "BUKU", ttsWord: "buku", hint: "Untuk membaca dan menulis", emoji: "📘" },
    { parts: ["SA", "PI"], ttsParts: ["sa", "pi"], word: "SAPI", ttsWord: "sapi", hint: "Hewan penghasil susu", emoji: "🐄" },
    { parts: ["MA", "TA"], ttsParts: ["ma", "ta"], word: "MATA", ttsWord: "mata", hint: "Untuk melihat sekitar", emoji: "👀" },
    { parts: ["KA", "KI"], ttsParts: ["ka", "ki"], word: "KAKI", ttsWord: "kaki", hint: "Untuk berjalan dan berlari", emoji: "🦶" },
    { parts: ["PA", "KU"], ttsParts: ["pa", "ku"], word: "PAKU", ttsWord: "paku", hint: "Alat pertukangan", emoji: "📌" },
    { parts: ["BO", "LA"], ttsParts: ["bo", "la"], word: "BOLA", ttsWord: "bola", hint: "Mainan yang bulat", emoji: "⚽" },
    { parts: ["SU", "SU"], ttsParts: ["su", "su"], word: "SUSU", ttsWord: "susu", hint: "Minuman sehat bergizi", emoji: "🥛" }
  ],

  quickSyllables: [
    { text: "BA", tts: "ba" },
    { text: "BI", tts: "bi" },
    { text: "BU", tts: "bu" },
    { text: "CA", tts: "ca" },
    { text: "DA", tts: "da" },
    { text: "MA", tts: "ma" },
    { text: "PA", tts: "pa" },
    { text: "PAK", tts: "pak" },
    { text: "SA", tts: "sa" },
    { text: "TA", tts: "ta" }
  ],

  scrambleWords: [
    { word: "SAPI", tts: "sapi", emoji: "🐄", clue: "Hewan yang menghasilkan susu" },
    { word: "RUSA", tts: "rusa", emoji: "🦌", clue: "Hewan bertanduk yang lincah" },
    { word: "AYAM", tts: "ayam", emoji: "🐔", clue: "Hewan berkokok di pagi hari" },
    { word: "PANCI", tts: "panci", emoji: "🍳", clue: "Alat untuk memasak di dapur" },
    { word: "BUKU", tts: "buku", emoji: "📘", clue: "Berisi halaman untuk dibaca" },
    { word: "BOLA", tts: "bola", emoji: "⚽", clue: "Bulat dan seru untuk ditendang" },
    { word: "TOPI", tts: "topi", emoji: "👒", clue: "Dipakai di kepala saat panas" },
    { word: "KUE", tts: "kue", emoji: "🍰", clue: "Makanan manis saat ulang tahun" }
  ],

  countingItems: [
    { count: 1, word: "Satu", emoji: "🍭", name: "lolipop" },
    { count: 2, word: "Dua", emoji: "🍬", name: "permen" },
    { count: 3, word: "Tiga", emoji: "🍎", name: "apel" },
    { count: 4, word: "Empat", emoji: "⭐", name: "bintang" },
    { count: 5, word: "Lima", emoji: "🎈", name: "balon" },
    { count: 6, word: "Enam", emoji: "🍓", name: "stroberi" },
    { count: 7, word: "Tujuh", emoji: "🍩", name: "donat" },
    { count: 8, word: "Delapan", emoji: "🐟", name: "ikan" },
    { count: 9, word: "Sembilan", emoji: "🧁", name: "kue" },
    { count: 10, word: "Sepuluh", emoji: "🍪", name: "biskuit" }
  ],

  additionQuestions: [
    { a: 1, b: 1, answer: 2, emoji: "🍭", name: "lolipop", options: [1, 2, 3, 4] },
    { a: 2, b: 1, answer: 3, emoji: "🍬", name: "permen", options: [2, 3, 4, 5] },
    { a: 2, b: 2, answer: 4, emoji: "🍎", name: "apel", options: [3, 4, 5, 6] },
    { a: 3, b: 1, answer: 4, emoji: "⭐", name: "bintang", options: [2, 3, 4, 5] },
    { a: 2, b: 3, answer: 5, emoji: "🎈", name: "balon", options: [4, 5, 6, 7] },
    { a: 3, b: 2, answer: 5, emoji: "🍓", name: "stroberi", options: [3, 4, 5, 6] },
    { a: 4, b: 1, answer: 5, emoji: "🍩", name: "donat", options: [4, 5, 6, 8] },
    { a: 3, b: 3, answer: 6, emoji: "🍪", name: "biskuit", options: [5, 6, 7, 8] },
    { a: 4, b: 2, answer: 6, emoji: "🧁", name: "kue", options: [4, 5, 6, 7] },
    { a: 5, b: 2, answer: 7, emoji: "🍬", name: "permen", options: [6, 7, 8, 9] }
  ]
};

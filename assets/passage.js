/* Heartkept shared-passage page.
   Link format: https://heartkeptbible.com/v/?r=JHN.3.16-18&t=ESV
   r = BOOK.CH | BOOK.CH.V | BOOK.CH.V-V2 | BOOK.CH.V,V2-V3 | BOOK.CH.V-CH2.V2  (USFM book codes)
   t = version the sender was reading (optional). The website always shows the
       Berean Standard Bible (public domain). It never shows ESV or NIV text. */
(function () {
  "use strict";
  var BOOKS = [
    ["GEN","Genesis",50],["EXO","Exodus",40],["LEV","Leviticus",27],["NUM","Numbers",36],["DEU","Deuteronomy",34],
    ["JOS","Joshua",24],["JDG","Judges",21],["RUT","Ruth",4],["1SA","1 Samuel",31],["2SA","2 Samuel",24],
    ["1KI","1 Kings",22],["2KI","2 Kings",25],["1CH","1 Chronicles",29],["2CH","2 Chronicles",36],["EZR","Ezra",10],
    ["NEH","Nehemiah",13],["EST","Esther",10],["JOB","Job",42],["PSA","Psalms",150],["PRO","Proverbs",31],
    ["ECC","Ecclesiastes",12],["SNG","Song of Songs",8],["ISA","Isaiah",66],["JER","Jeremiah",52],["LAM","Lamentations",5],
    ["EZK","Ezekiel",48],["DAN","Daniel",12],["HOS","Hosea",14],["JOL","Joel",3],["AMO","Amos",9],
    ["OBA","Obadiah",1],["JON","Jonah",4],["MIC","Micah",7],["NAM","Nahum",3],["HAB","Habakkuk",3],
    ["ZEP","Zephaniah",3],["HAG","Haggai",2],["ZEC","Zechariah",14],["MAL","Malachi",4],["MAT","Matthew",28],
    ["MRK","Mark",16],["LUK","Luke",24],["JHN","John",21],["ACT","Acts",28],["ROM","Romans",16],
    ["1CO","1 Corinthians",16],["2CO","2 Corinthians",13],["GAL","Galatians",6],["EPH","Ephesians",6],["PHP","Philippians",4],
    ["COL","Colossians",4],["1TH","1 Thessalonians",5],["2TH","2 Thessalonians",3],["1TI","1 Timothy",6],["2TI","2 Timothy",4],
    ["TIT","Titus",3],["PHM","Philemon",1],["HEB","Hebrews",13],["JAS","James",5],["1PE","1 Peter",5],
    ["2PE","2 Peter",3],["1JN","1 John",5],["2JN","2 John",1],["3JN","3 John",1],["JUD","Jude",1],["REV","Revelation",22]
  ];
  var BY_CODE = {};
  BOOKS.forEach(function (b) { BY_CODE[b[0]] = { code: b[0], name: b[1], chapters: b[2] }; });
  var API = "https://bible.helloao.org/api/BSB/";
  var MAX_CHAPTERS = 3;

  // Parse "JHN.3.16-18" style references. Returns null if invalid.
  function parse(r) {
    if (!r) return null;
    r = String(r).trim().toUpperCase().replace(/\s+/g, "").replace(/[:]/g, ".");
    var m = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})(?:\.(.+))?$/.exec(r);
    if (!m || !BY_CODE[m[1]]) return null;
    var book = BY_CODE[m[1]], ch = +m[2];
    if (ch < 1 || ch > book.chapters) return null;
    if (!m[3]) return { book: book, start: { c: ch, v: 1 }, end: { c: ch, v: null }, list: null, whole: true };
    var rest = m[3];
    // Cross-chapter range: V-CH2.V2
    var x = /^(\d{1,3})-(\d{1,3})\.(\d{1,3})$/.exec(rest);
    if (x) {
      var c2 = +x[2];
      if (c2 < ch || c2 > book.chapters || (c2 === ch && +x[3] < +x[1])) return null;
      return { book: book, start: { c: ch, v: +x[1] }, end: { c: c2, v: +x[3] }, list: null };
    }
    // List of verses / ranges in one chapter: 16 | 16-18 | 16,18-20
    var parts = rest.split(","), list = [];
    for (var i = 0; i < parts.length; i++) {
      var p = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(parts[i]);
      if (!p) return null;
      var a = +p[1], b = p[2] ? +p[2] : a;
      if (a < 1 || b < a) return null;
      list.push([a, b]);
    }
    list.sort(function (u, w) { return u[0] - w[0]; });
    return { book: book, start: { c: ch, v: list[0][0] }, end: { c: ch, v: list[list.length - 1][1] }, list: list };
  }

  function label(ref) {
    var name = ref.book.code === "PSA" ? "Psalm" : ref.book.name, one = ref.book.chapters === 1;
    if (ref.whole) return one ? name : name + " " + ref.start.c;
    if (ref.list) {
      var vs = ref.list.map(function (r) { return r[0] === r[1] ? r[0] : r[0] + "–" + r[1]; }).join(", ");
      return one ? name + " " + vs : name + " " + ref.start.c + ":" + vs;
    }
    return name + " " + ref.start.c + ":" + ref.start.v + "–" + ref.end.c + ":" + ref.end.v;
  }

  function wanted(ref, c, v) {
    if (ref.whole) return true;
    if (ref.list) {
      for (var i = 0; i < ref.list.length; i++) if (v >= ref.list[i][0] && v <= ref.list[i][1]) return true;
      return false;
    }
    if (c === ref.start.c && v < ref.start.v) return false;
    if (c === ref.end.c && v > ref.end.v) return false;
    return true;
  }

  function verseText(content) {
    var out = "";
    (content || []).forEach(function (item) {
      if (typeof item === "string") out += item;
      else if (item && typeof item.text === "string") out += item.text;
      else if (item && item.lineBreak) out += " ";
      // footnote references and inline headings are left out
    });
    return out.replace(/\s+/g, " ").trim();
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function show(ref, chapters, box) {
    var multi = chapters.length > 1, count = 0, prevV = null, para = null;
    chapters.forEach(function (data) {
      var c = data.chapter.number;
      if (multi) box.appendChild(el("span", "ch", "Chapter " + c));
      para = el("p"); prevV = null;
      (data.chapter.content || []).forEach(function (item) {
        if (!item || item.type !== "verse" || !wanted(ref, c, item.number)) return;
        if (prevV !== null && item.number !== prevV + 1 && para.childNodes.length) {
          box.appendChild(para); para = el("p");
        }
        para.appendChild(el("sup", "vn", String(item.number)));
        para.appendChild(document.createTextNode(verseText(item.content) + " "));
        prevV = item.number; count++;
      });
      if (para.childNodes.length) box.appendChild(para);
    });
    return count;
  }

  function fail(box, msg) {
    box.textContent = "";
    box.appendChild(el("p", "note", msg));
  }

  window.__heartkeptPassage = { parse: parse, label: label, wanted: wanted, verseText: verseText, show: show };
  if (!document.getElementById("text")) return;

  var params = new URLSearchParams(location.search);
  var ref = parse(params.get("r"));
  var title = document.getElementById("ref");
  var box = document.getElementById("text");
  var note = document.getElementById("version-note");
  var more = document.getElementById("more");

  if (!ref) {
    title.textContent = "Passage not found";
    fail(box, "This link doesn’t point to a passage we recognize. Try opening it again from Heartkept.");
    return;
  }

  var name = label(ref);
  title.textContent = name;
  document.title = name + " · Heartkept";

  var t = (params.get("t") || "").toUpperCase();
  if (/^[A-Z0-9]{2,8}$/.test(t) && t !== "BSB") {
    note.textContent = "Shared from the " + t + " in Heartkept. Shown here in the Berean Standard Bible (BSB).";
  } else {
    note.textContent = "Berean Standard Bible (BSB)";
  }

  if (!ref.whole) {
    var a = el("a", null, "Read all of " + label({ book: ref.book, start: ref.start, whole: true }));
    a.href = "/v/?r=" + ref.book.code + "." + ref.start.c;
    more.appendChild(a);
  }

  var lastC = Math.min(ref.end.c, ref.start.c + MAX_CHAPTERS - 1);
  var trimmed = lastC < ref.end.c;
  var jobs = [];
  for (var c = ref.start.c; c <= lastC; c++) {
    jobs.push(fetch(API + ref.book.code + "/" + c + ".json").then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }));
  }
  Promise.all(jobs).then(function (chapters) {
    box.textContent = "";
    var n = show(ref, chapters, box);
    if (!n) fail(box, "We couldn’t find those verses. They may be numbered differently in the BSB.");
    else if (trimmed) box.appendChild(el("p", "note", "The rest of this passage is in Heartkept."));
  }).catch(function () {
    fail(box, "We couldn’t load the text right now. Please try again in a moment, or open it in Heartkept.");
  });
})();

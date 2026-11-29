"use strict";

// Edit this object to personalize the gift. Media paths are relative to index.html.
const CONFIG = {
  recipient: "Mama Cherry",
  language: "en",
  copy: {
    mast: "A birthday letter from home",
    greeting: "Happy Birthday,",
    intro: "A little piece of home, sent with all our love.",
    address: "With love, to",
    sealHint: "Tap the wax seal to open",
    sealOpened: "Opened with love",
    welcome: "Dear {recipient},",
    welcomeText: "Bisan layo ka, Ma, duol ka pirmi sa among kasingkasing. Today we wanted to send you a little of what we wish we could give you in person: a birthday cake, a few memories, and the biggest hug from home.",
    wishTitle: "Make a wish, Ma",
    candles: "Blow out the candles",
    candlesOut: "Candles blown out",
    wish: "May God keep you safe and give you good health, deep rest, and more days that make you smile. Ang among wish kay magkuyog ug maggakos ta pag-usab puhon. Happy birthday, Ma!",
    lettersTitle: "Letters from us",
    sendLove: "Send love back",
    loveSent: "Sending a hug right back to you, Ma.",
    albumTitle: "Our photo album",
    albumIntro: "A few moments we keep close until we can make more together.",
    missingPhoto: "A photo goes here.",
    closePhoto: "Close photo",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    videosTitle: "Birthday greetings",
    videosIntro: "Two little messages, straight from home.",
    playVideo: "Play greeting",
    missingVideo: "This greeting is unavailable right now.",
    reasonsTitle: "Why we love you, {recipient}",
    nextReason: "Another reason",
    closingTitle: "With all our love",
    closing: "Hangtod sa sunod natong gakos, Ma. Wherever you are today, we hope you feel how much you are loved. Happy birthday, {recipient}.",
    signature: "Vincent, Shyra & Bryll",
    celebrate: "Celebrate",
    celebrated: "Happy birthday, {recipient}!",
    playMusic: "Play background music",
    pauseMusic: "Pause background music",
    muteAfterVideo: "Keep background music paused after the greeting",
    playAfterVideo: "Play background music after the greeting",
    musicAfterVideo: "The music will play after the greeting.",
    missingMusic: "The birthday song is unavailable right now.",
    retryMusic: "Tap the record again to play the music."
  },
  letters: [
    {
      name: "Vincent", lang: "ceb", paragraphs: [
        "Ma, happy birthday. 🌸",
        "Dili ko kahibalo unsaon pag-ingon kung unsa kadako ang among pasalamat nimo. Tungod sa imong mga sakripisyo, pagpaningkamot, ug mga pag-ampo, nakaabot mi sa kung asa mi karon. Wala gyud ka nagkulang sa amoa, Mama. Ikaw ang among kusog ug among tuboran sa gugma.",
        "Bisan layo ka, ang imong gugma kauban namo matag adlaw. Nahidlaw mi nimo kaayo, ug naghulat mi sa adlaw nga makagakos na mi nimo pag-usab.",
        "God bless you, {recipient}. Gihigugma ka namo kaayo, kanunay ug hangtod sa kahangtoran."
      ]
    },
    {
      name: "Shyra", lang: "en", paragraphs: [
        "Happy birthday, Ma.",
        "I wish I could sit beside you today and talk with you for as long as we wanted. Until then, I hope this little letter feels like the hug I wish I could give you.",
        "I hope you get to slow down today and feel as cared for as you’ve always made us feel. Nahidlaw ko nimo, Ma. I love you."
      ]
    },
    {
      name: "Bryll", lang: "en", paragraphs: [
        "Happy birthday, Mama!",
        "Thank you for looking after us even from far away, and for all the times you’ve put us first. I’m looking forward to when we can all sit around the same table again.",
        "Take care of yourself, Ma. Mingaw na kaayo mi nimo. I love you."
      ]
    }
  ],
  photos: [
    { file: "images/mama-01.jpg", alt: "{recipient} smiling beside a blue-lit pool", caption: "I miss seeing that smile in person, Ma." },
    { file: "images/family-01.jpg", alt: "Two side-by-side family photos with {recipient}, taken years apart", caption: "Through the years, you’ve always been right beside us." }
  ],
  videos: [
    { title: "From Vincent", file: "videos/greeting-1.mp4", poster: "videos/greeting-1.jpg" },
    { title: "From Shyra & Bryll", file: "videos/greeting-2.mp4", poster: "videos/greeting-2.jpg" }
  ],
  reasons: [
    "You make us feel looked after, even from miles away.",
    "Your prayers and encouragement have carried us through hard days.",
    "You taught us what it means to show up for the people we love.",
    "When we picture home, we always picture you there.",
    "We love you for who you are, Ma, and we’re so glad we get to call you ours."
  ],
  audio: "audio/song.mp3"
};

const $ = (selector) => document.querySelector(selector);
const personalize = (text) => text.replaceAll("{recipient}", () => CONFIG.recipient);
const message = (key) => personalize(CONFIG.copy[key]);
const motion = matchMedia("(prefers-reduced-motion: reduce)");

document.documentElement.lang = CONFIG.language;
document.title = `${message("greeting")} ${CONFIG.recipient}`;
document.querySelectorAll("[data-recipient]").forEach((node) => { node.textContent = CONFIG.recipient; });
document.querySelectorAll("[data-copy]").forEach((node) => { node.textContent = message(node.dataset.copy); });
document.querySelectorAll("[data-label]").forEach((node) => { node.setAttribute("aria-label", message(node.dataset.label)); });

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function placeholder(text) {
  const node = element("span", "placeholder");
  // Constant decorative SVG only. Config text is always assigned as text.
  node.innerHTML = '<svg aria-hidden="true"><use href="#blossom"/></svg>';
  node.append(element("span", "", text));
  return node;
}

const song = $("#song");
const record = $("#music");
const musicStatus = $("#music-status");
let wantsMusic = false;
let activeVideo = null;
let musicRequest = 0;

function musicNotice(text = "") {
  musicStatus.textContent = text;
  musicStatus.hidden = !text;
}

function syncRecord() {
  record.setAttribute("aria-pressed", String(!song.paused));
  const label = activeVideo
    ? (wantsMusic ? "muteAfterVideo" : "playAfterVideo")
    : (wantsMusic && !song.error ? "pauseMusic" : "playMusic");
  record.setAttribute("aria-label", message(label));
}

function updateMusic() {
  const request = ++musicRequest;
  syncRecord();
  if (!wantsMusic || activeVideo) {
    song.pause();
    return;
  }
  if (!CONFIG.audio) return;
  if (!song.getAttribute("src")) song.src = CONFIG.audio;
  song.play().then(() => {
    if (request === musicRequest) musicNotice();
  }).catch(() => {
    if (request !== musicRequest || !wantsMusic || activeVideo) return;
    wantsMusic = false;
    syncRecord();
    musicNotice(message(song.error ? "missingMusic" : "retryMusic"));
  });
}

song.volume = .42;
for (const event of ["playing", "pause", "error"]) song.addEventListener(event, syncRecord);
record.addEventListener("click", () => {
  wantsMusic = !wantsMusic;
  musicNotice(wantsMusic && activeVideo ? message("musicAfterVideo") : "");
  updateMusic();
});

const seal = $("#seal");
const gift = $("#gift");
seal.setAttribute("aria-label", message("sealHint"));
seal.addEventListener("click", () => {
  // Call play inside the original tap. Safari can reject it after a timer.
  wantsMusic = Boolean(CONFIG.audio);
  $("#music-box").hidden = !CONFIG.audio;
  updateMusic();
  seal.disabled = true;
  $(".envelope").classList.add("open");
  scatter(seal, false, true);
  setTimeout(() => {
    gift.hidden = false;
    seal.setAttribute("aria-expanded", "true");
    $("#hint").textContent = message("sealOpened");
    $("#welcome").focus({ preventScroll: true });
    $("#welcome").scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "center" });
  }, motion.matches ? 0 : 620);
});

$("#candles").addEventListener("click", (event) => {
  const button = event.currentTarget;
  $("#cake").classList.add("out");
  $("#cake").setAttribute("aria-label", "Illustrated birthday cake with the candles blown out");
  button.textContent = message("candlesOut");
  button.disabled = true;
  $("#wish-message").textContent = message("wish");
  scatter(button, false);
});

// Roving focus gives the sibling tabs arrow, Home and End keyboard support.
const tabs = [];
const panels = [];
function selectLetter(index, focus = false) {
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(index === i));
    tab.tabIndex = index === i ? 0 : -1;
    panels[i].hidden = index !== i;
  });
  if (focus) tabs[index].focus();
}

CONFIG.letters.forEach((letter, index) => {
  const tab = element("button", "", letter.name);
  const panel = element("article", "paper letter");
  tab.type = "button";
  tab.id = `tab-${index}`;
  panel.id = `letter-${index}`;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;
  panel.lang = letter.lang || CONFIG.language;
  for (const paragraph of letter.paragraphs) panel.append(element("p", "", personalize(paragraph)));
  const send = element("button", "action", message("sendLove"));
  send.type = "button";
  send.lang = CONFIG.language;
  send.addEventListener("click", () => {
    $("#love-status").textContent = message("loveSent");
    scatter(send, true);
  });
  panel.append(element("p", "signature", letter.name), send);
  tab.addEventListener("click", () => selectLetter(index));
  tab.addEventListener("keydown", (event) => {
    const last = tabs.length - 1;
    const targets = { ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    selectLetter(targets[event.key], true);
  });
  tabs.push(tab);
  panels.push(panel);
  $("#letter-tabs").append(tab);
  $("#letters").append(panel);
});
selectLetter(0);

function photoNode(entry, lazy) {
  const picture = element("img");
  const fallback = placeholder(message("missingPhoto"));
  const media = document.createDocumentFragment();
  picture.alt = personalize(entry.alt);
  picture.loading = lazy ? "lazy" : "eager";
  picture.decoding = "async";
  picture.addEventListener("error", () => { picture.hidden = true; fallback.hidden = false; }, { once: true });
  picture.addEventListener("load", () => { fallback.hidden = true; }, { once: true });
  fallback.hidden = true;
  picture.src = entry.file;
  media.append(fallback, picture);
  return media;
}

const lightbox = $("#lightbox");
let currentPhoto = 0;
let opener;
function showPhoto(index) {
  const total = CONFIG.photos.length;
  currentPhoto = (index + total) % total;
  const entry = CONFIG.photos[currentPhoto];
  $("#large-photo").replaceChildren(photoNode(entry, false));
  $("#photo-caption").textContent = entry.caption;
  $("#photo-count").textContent = `${currentPhoto + 1} / ${total}`;
}

CONFIG.photos.forEach((entry, index) => {
  const frame = element("figure", "polaroid");
  const button = element("button", "photo-button");
  const slot = element("span", "photo-slot");
  button.type = "button";
  button.setAttribute("aria-label", `Open photo: ${personalize(entry.alt)}`);
  button.setAttribute("aria-haspopup", "dialog");
  slot.append(photoNode(entry, true));
  button.append(slot);
  frame.append(button, element("figcaption", "", entry.caption));
  $("#gallery").append(frame);
  button.addEventListener("click", () => {
    opener = button;
    showPhoto(index);
    lightbox.showModal();
    $("#close-photo").focus();
  });
});
$("#previous-photo").disabled = $("#next-photo").disabled = CONFIG.photos.length < 2;
$("#previous-photo").addEventListener("click", () => showPhoto(currentPhoto - 1));
$("#next-photo").addEventListener("click", () => showPhoto(currentPhoto + 1));
$("#close-photo").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("close", () => opener?.focus());
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  showPhoto(currentPhoto + (event.key === "ArrowLeft" ? -1 : 1));
});

// Posters can load lazily. Video bytes are requested only on a tap.
CONFIG.videos.forEach((entry) => {
  const frame = element("article", "film");
  const slot = element("div", "film-slot");
  const poster = element("img", "poster");
  const play = element("button", "action load-video", message("playVideo"));
  const video = element("video");
  const fallback = placeholder(message("missingVideo"));
  poster.alt = "";
  poster.loading = "lazy";
  poster.addEventListener("error", () => { poster.hidden = true; }, { once: true });
  if (entry.poster) poster.src = entry.poster;
  play.type = "button";
  play.setAttribute("aria-label", `${message("playVideo")} · ${entry.title}`);
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.hidden = fallback.hidden = true;
  video.setAttribute("aria-label", entry.title);
  const releaseMusic = () => {
    if (activeVideo !== video) return;
    activeVideo = null;
    musicNotice();
    updateMusic();
  };
  video.addEventListener("play", () => {
    const previousVideo = activeVideo;
    activeVideo = video;
    previousVideo?.pause();
    updateMusic();
  });
  video.addEventListener("pause", releaseMusic);
  video.addEventListener("ended", releaseMusic);
  video.addEventListener("error", () => {
    video.hidden = true;
    fallback.hidden = false;
    releaseMusic();
  });
  play.addEventListener("click", () => {
    play.hidden = poster.hidden = true;
    video.hidden = false;
    if (entry.poster) video.poster = entry.poster;
    video.src = entry.file;
    video.focus();
    video.play().catch(() => { /* Native controls are available if autoplay is declined. */ });
  });
  slot.append(poster, play, video, fallback);
  frame.append(element("h3", "", entry.title), slot);
  $("#videos").append(frame);
});

let reasonIndex = 0;
$("#reason").textContent = CONFIG.reasons[0] || "";
$("#next-reason").disabled = CONFIG.reasons.length < 2;
$("#next-reason").addEventListener("click", () => {
  reasonIndex = (reasonIndex + 1) % CONFIG.reasons.length;
  $("#reason").textContent = CONFIG.reasons[reasonIndex];
});
$("#celebrate").addEventListener("click", (event) => {
  $("#celebration-status").textContent = message("celebrated");
  scatter(event.currentTarget, true, true);
});

// Draw short bursts only. No animation loop runs between celebrations.
const canvas = $("#petals");
const context = canvas.getContext("2d");
let particles = [];
let frameId = 0;
let lastFrame;
function scatter(origin, hearts, shower = false) {
  if (!context || motion.matches) return;
  const { left, top, width, height } = origin.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const colors = ["#a8324e", "#d97288", "#edabc0", "#bd9557", "#728463"];
  for (let i = 0; i < (shower ? 45 : 25); i++) {
    particles.push({
      x: shower ? Math.random() * innerWidth : left + width / 2,
      y: shower ? -Math.random() * innerHeight * .45 : top + height / 2,
      vx: (Math.random() - .5) * (shower ? 78 : 410),
      vy: shower ? 35 + Math.random() * 85 : -90 - Math.random() * 165,
      turn: (Math.random() - .5) * 3, angle: Math.random() * Math.PI,
      age: 0, life: shower ? 2.8 + Math.random() * 1.1 : 1.2 + Math.random() * .7,
      size: 4 + Math.random() * 6, color: colors[i % colors.length], heart: hearts && i % 3 === 0
    });
  }
  particles = particles.slice(-85);
  if (!frameId) frameId = requestAnimationFrame(draw);
}

function draw(time) {
  const elapsed = Math.min((time - (lastFrame ?? time)) / 1000, .04);
  lastFrame = time;
  context.clearRect(0, 0, innerWidth, innerHeight);
  particles = particles.filter((particle) => particle.age < particle.life && !motion.matches);
  for (const p of particles) {
    p.age += elapsed;
    p.x += p.vx * elapsed;
    p.y += p.vy * elapsed;
    p.vy += 120 * elapsed;
    p.angle += p.turn * elapsed;
    context.save();
    context.translate(p.x, p.y);
    context.rotate(p.angle);
    context.globalAlpha = Math.min(1, (p.life - p.age) * 3);
    context.fillStyle = p.color;
    if (p.heart) {
      context.font = `${p.size * 2}px Georgia`;
      context.fillText("♥", 0, 0);
    } else {
      context.beginPath();
      context.ellipse(0, 0, p.size * .55, p.size, .3, 0, 2 * Math.PI);
      context.fill();
    }
    context.restore();
  }
  frameId = particles.length ? requestAnimationFrame(draw) : 0;
  if (!frameId) lastFrame = undefined;
}

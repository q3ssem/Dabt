// Athran audio adapter (DRAGON WAR VIII). The B07 drivers ask for sounds by file name
// (services.audio.play('ml10_20_interact.wav')); the Grand Final AudioService plays media elements.
// This adapter turns a name into an element ONLY for files listed in AVAILABLE (verified source + sha256,
// see ATHRAN_FINAL_LOCK/04_AUDIO/ATHRAN_AUDIO_REGISTRY.json). Nothing is listed today: the 12 B07 WAVs
// were never delivered in any recovered package, so every named request is a silent no-op with no
// network request. Media elements (other callers) pass straight through. Brain-game audio is separate.
const NAME = /^ml10_(2[0-4])_(interact|error|hint|success)\.wav$/;
export const AVAILABLE = Object.freeze({}); // name -> {url, sha256}
export function athranAudio(core, available = AVAILABLE, make = url => new Audio(url)) {
  const log = [];
  return {
    get muted() { return core.muted; },
    setMuted: v => core.setMuted(v),
    stop: () => core.stop(),
    bindVisibility: (d, s) => core.bindVisibility(d, s),
    log,
    async play(media) {
      if (typeof media !== 'string') return core.play(media);
      const ok = NAME.test(media), entry = ok ? available[media] : undefined;
      log.push({name: media, known: ok, available: Boolean(entry), muted: core.muted});
      if (!entry) { core.stop(); return false; }
      if (core.muted) { core.stop(); return false; }
      const a = make(entry.url); a.volume = 0.55; a.preload = 'auto';
      return core.play(a);
    }
  };
}

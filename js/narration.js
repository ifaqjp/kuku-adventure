// One mono MP3 per chapter. Cues are in seconds, measured on the edited
// recording. A missing or late clip leaves speech to the device voice.
export class Narration {
  constructor(context, cues) {
    this.ctx = context;
    this.cues = cues;
    this.tracks = new Map();
    this.current = null;
  }

  load(track) {
    const stored = this.tracks.get(track);
    if (stored) {
      this.tracks.delete(track);
      this.tracks.set(track, stored);
      return stored;
    }
    const request = this.decode(track).catch(() => {
      if (this.tracks.get(track) === request) this.tracks.delete(track);
      return null;
    });
    this.tracks.set(track, request);
    if (this.tracks.size > 3) this.tracks.delete(this.tracks.keys().next().value);
    return request;
  }

  async decode(track) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const url = new URL('../voice/' + track + '.mp3', import.meta.url);
      const response = await fetch(url, {signal:controller.signal});
      if (!response.ok) throw new Error('Narration unavailable');
      const bytes = await response.arrayBuffer();
      return await this.ctx.decodeAudioData(bytes);
    } finally {
      clearTimeout(timeout);
    }
  }

  stop() {
    this.current?.finish('cancelled');
  }

  // Signal cancellation even during a slow download. A cancelled cue must
  // never restart in the device voice after the child changes the page.
  play(text, onStart) {
    this.stop();
    const cue = this.cues[text];
    if (!cue || this.ctx.state !== 'running') return Promise.resolve('missing');
    const [track, start, end] = cue;
    return new Promise(resolve => {
      let source, timer;
      const finish = status => {
        if (this.current?.finish !== finish) return;
        this.current = null;
        clearTimeout(timer);
        if (source) {
          source.onended = null;
          if (status !== 'ended') { try { source.stop(); } catch {} }
          source.disconnect();
        }
        resolve(status);
      };
      this.current = { finish };
      timer = setTimeout(() => finish('missing'), 1000);
      this.load(track).then(buffer => {
        if (this.current?.finish !== finish) return;
        if (!buffer || start < 0 || end <= start || end > buffer.duration + .04 ||
            this.ctx.state !== 'running') return finish('missing');
        clearTimeout(timer);
        source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.ctx.destination);
        source.onended = () => finish('ended');
        source.start(0, start, end - start);
        onStart();
        timer = setTimeout(() => finish('timeout'), (end - start) * 1000 + 900);
      }).catch(() => finish('missing'));
    });
  }
}

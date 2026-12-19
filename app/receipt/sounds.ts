// 소리 파일 없이 브라우저에서 바로 만드는 효과음.

let context: AudioContext | null = null;

// 휴대폰은 손으로 누른 순간에만 소리를 켤 수 있다. 누를 때마다 부른다.
export function unlockSound() {
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume();
}

// 도장이 쾅 찍히는 소리: 낮게 떨어지는 울림과 짧게 부딪히는 소리
export function playStamp() {
  if (context?.state !== "running") return;
  const now = context.currentTime;

  const body = context.createOscillator();
  const bodyGain = context.createGain();
  body.frequency.setValueAtTime(170, now);
  body.frequency.exponentialRampToValueAtTime(48, now + 0.14);
  bodyGain.gain.setValueAtTime(0.9, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  body.connect(bodyGain).connect(context.destination);
  body.start(now);
  body.stop(now + 0.25);

  playNoise(context, 0.06, 900, "lowpass", 0.7, (t) => Math.exp(-t * 70));
}

// 영수증을 찌익 뜯는 소리: 점선 구멍이 하나씩 터지고, 끝으로 갈수록 빨라진다
export function playTear() {
  if (context?.state !== "running") return;
  const length = 0.5;
  const holes = 26;
  playNoise(context, length, 3200, "bandpass", 0.9, (t) => {
    const progress = t / length;
    const hole = (progress ** 1.5 * holes) % 1;
    const swell = 0.35 + 0.65 * progress;
    const ending = Math.min(1, (length - t) / 0.04);
    return swell * ending * (0.25 + 0.75 * Math.exp(-hole * 5));
  });
}

function playNoise(
  audio: AudioContext,
  seconds: number,
  frequency: number,
  type: BiquadFilterType,
  volume: number,
  shape: (seconds: number) => number,
) {
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, Math.ceil(rate * seconds), rate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() * 2 - 1) * shape(i / rate);
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = 0.6;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

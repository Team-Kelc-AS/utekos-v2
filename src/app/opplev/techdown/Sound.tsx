import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import s from "./story.module.css";

// A quiet, generated surf sound. No network requests, no autoplay.
function surf() {
  const context = new AudioContext();
  const buffer = context.createBuffer(
    2,
    context.sampleRate * 6,
    context.sampleRate,
  );
  for (let i = 0; i < 2; i++) {
    const channel = buffer.getChannelData(i);
    for (let n = 0; n < channel.length; n++) channel[n] = Math.random() * 2 - 1;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 640;
  const volume = context.createGain();
  volume.gain.value = 0.115;
  const wave = context.createOscillator();
  wave.frequency.value = 0.105;
  const depth = context.createGain();
  depth.gain.value = 0.08;
  wave.connect(depth).connect(volume.gain);
  const fade = context.createGain();
  fade.gain.value = 0;
  source
    .connect(filter)
    .connect(volume)
    .connect(fade)
    .connect(context.destination);
  wave.start();
  source.start();
  return { context, fade };
}

export function Sound() {
  const audio = useRef<ReturnType<typeof surf> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const pause = () => {
      if (document.hidden && audio.current) {
        void audio.current.context.suspend();
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      void audio.current?.context.close();
    };
  }, []);
  async function toggle() {
    try {
      const { context, fade } = (audio.current ??= surf());
      if (playing) await context.suspend();
      else {
        await context.resume();
        fade.gain.setTargetAtTime(1, context.currentTime, 0.45);
      }
      setPlaying(!playing);
    } catch {
      setFailed(true);
    }
  }
  if (failed) return <span role="status">Lyd er utilgjengelig</span>;
  return (
    <button
      type="button"
      className={s.circle}
      onClick={toggle}
      aria-label="Bølgelyd"
      title={playing ? "Slå av bølgelyd" : "Slå på bølgelyd"}
      aria-pressed={playing}
    >
      {playing ? <Volume2 /> : <VolumeX />}
    </button>
  );
}

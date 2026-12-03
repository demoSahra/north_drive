import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowUpRight, AudioLines, Diamond, Snowflake, VolumeX } from "lucide-react";
import { asset, cars, carPhoto } from "./cars";

export const atmospheres = [
  { id: "morning", name: "Морозное утро", count: 53, speed: .66, wind: 7 },
  { id: "night", name: "Полярная ночь", count: 94, speed: 1, wind: 11 },
  { id: "storm", name: "Снежная буря", count: 170, speed: 2.45, wind: 65 },
] as const;
export type Atmosphere = typeof atmospheres[number]["id"];

function Snow({ mode, enabled }: { mode: Atmosphere; enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !host || !enabled) return;
    const preset = atmospheres.find((setting) => setting.id === mode)!;
    const reduction = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
    const limit = Math.round(preset.count * (compact || navigator.hardwareConcurrency < 5 ? .52 : 1));
    const flakes = Array.from({ length: limit }, (_, index) => {
      const close = index % 8 === 0;
      return { x: Math.random(), y: Math.random(), size: close ? 1.65 + Math.random() * 1.6 : .4 + Math.random(), alpha: .14 + Math.random() * .53, speed: (close ? 24 : 9) + Math.random() * 18 };
    });
    let width = 1, height = 1, current = 0, target = 0, frame = 0, previous = 0, inView = true;
    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(devicePixelRatio, compact ? 1.25 : 1.65);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (time: number) => {
      const delta = Math.min(.05, (time - previous) / 1000);
      previous = time;
      current += (target - current) * .045;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#ebf4f8";
      for (const flake of flakes) {
        flake.x = (flake.x + (preset.wind + current) * delta / width + 1) % 1;
        flake.y = (flake.y + flake.speed * preset.speed * delta / height) % 1;
        context.globalAlpha = flake.alpha;
        context.beginPath();
        context.arc(flake.x * width, flake.y * height, flake.size, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (inView && !document.hidden && !reduction.matches) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      } else if (reduction.matches) context.clearRect(0, 0, width, height);
    };
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "mouse") target = (event.clientX / innerWidth - .5) * 55;
    };
    const leave = () => { target = 0; };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    const sizing = new ResizeObserver(resize);
    observer.observe(host);
    sizing.observe(host);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", update);
    reduction.addEventListener("change", update);
    resize();
    update();
    return () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
      observer.disconnect();
      sizing.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", update);
      reduction.removeEventListener("change", update);
    };
  }, [enabled, mode]);
  return <canvas className="snow" ref={ref} aria-hidden="true" />;
}

export function WindButton() {
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => () => { void audio.current?.close(); }, []);
  async function toggle() {
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        audio.current = ctx;
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < samples.length; i++) {
          last = .975 * last + (Math.random() * 2 - 1) * .025;
          samples[i] = last * Math.min(1, i / 600, (samples.length - i) / 600);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const low = ctx.createBiquadFilter();
        low.type = "lowpass";
        low.frequency.value = 370;
        const gain = ctx.createGain();
        gain.gain.value = .52;
        const gust = ctx.createOscillator();
        const depth = ctx.createGain();
        gust.frequency.value = .17;
        depth.gain.value = .16;
        gust.connect(depth).connect(gain.gain);
        noise.connect(low).connect(gain).connect(ctx.destination);
        noise.start();
        gust.start();
      }
      const ctx = audio.current;
      if (playing) await ctx.suspend(); else await ctx.resume();
      setPlaying(!playing);
      setError(false);
    } catch { setError(true); }
  }
  return <button className="icon-btn wind" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Выключить звук ветра" : "Включить звук ветра"} title={error ? "Звук недоступен" : "Звук ветра"}>
    {playing ? <AudioLines /> : <VolumeX />}{error && <span className="sr" role="status">Браузер не смог включить звук.</span>}
  </button>;
}

type HeroProps = { mode: Atmosphere; setMode: (mode: Atmosphere) => void; snow: boolean; setSnow: (snow: boolean) => void; onVisibility: (heroVisible: boolean) => void };
export function Hero({ mode, setMode, snow, setSnow, onVisibility }: HeroProps) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const hero = section.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      onVisibility(entry.intersectionRatio >= .53);
      hero.dataset.visible = String(entry.isIntersecting);
    }, { threshold: [0, .53] });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [onVisibility]);
  function parallax(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--px", ((event.clientX / box.width - .5) * -13) + "px");
    event.currentTarget.style.setProperty("--py", (((event.clientY - box.top) / box.height - .5) * -10) + "px");
  }
  return <section ref={section} className="hero" id="home" data-mode={mode} onPointerMove={parallax} onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty("--px"); event.currentTarget.style.removeProperty("--py");
  }}>
    <picture className="hero-back"><source media="(max-width: 42rem)" srcSet={asset("hero-mobile")} /><img src={asset("hero")} alt="Серебристый Porsche 911 Turbo S на заснеженном горном перевале" fetchPriority="high" /></picture>
    <div className="fog" aria-hidden="true" /><Snow mode={mode} enabled={snow} />
    <div className="shell hero-content">
      <div className="hero-copy"><p className="eyebrow"><Diamond size={12} /> Beyond the Winter</p>
        <h1>Зима.<br />Без компромиссов<span>.</span></h1>
        <p className="hero-intro">Автомобили для тех, кто выбирает больше.</p>
        <div className="buttons"><a className="btn filled magnetic" href="#catalog">Исследовать коллекцию <ArrowUpRight /></a><a href="#showroom" className="btn outline">Войти в шоурум <ArrowUpRight /></a></div>
      </div>
      <div className="hero-model"><span>В кадре</span><strong>Porsche 911 Turbo S</strong><span>650 л. с. <i /> 2,7 с до 100 км/ч</span></div>
    </div>
    <div className="hero-foot shell">
      <a className="scroll-cue" href="#collection"><ArrowDown size={15} /><span>Листайте вниз</span></a>
      <fieldset className="modes" aria-label="Атмосфера">
        {atmospheres.map(({ id, name }) => <button key={id} type="button" onClick={() => setMode(id)} aria-pressed={id === mode}>{name}</button>)}
      </fieldset>
      <button className="icon-btn snow-toggle" onClick={() => setSnow(!snow)} aria-pressed={snow} aria-label={snow ? "Выключить снег" : "Включить снег"} title="Снег"><Snowflake size={18} /></button>
    </div>
  </section>;
}

export function Frost({ open }: { open: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const last = useRef<{x: number; y: number} | null>(null);
  const [revealed, setRevealed] = useState(false);
  const car = cars[3];
  useEffect(() => {
    const surface = canvas.current;
    const host = panel.current;
    if (!surface || !host || revealed) return;
    const paint = () => {
      const width = host.clientWidth, height = host.clientHeight;
      surface.width = width; surface.height = height;
      const ctx = surface.getContext("2d");
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#c8d3d9");
      gradient.addColorStop(.52, "#8196a2");
      gradient.addColorStop(1, "#bac9cf");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < Math.min(width * height / 15, 29000); i++) {
        const x = Math.random() * width, y = Math.random() * height;
        ctx.fillStyle = i % 3 === 0 ? "#edfbff4a" : "#45596640";
        ctx.fillRect(x, y, 1 + Math.random() * 3, 1);
      }
      ctx.strokeStyle = "#edfbff60";
      for (let i = 0; i < 245; i++) {
        const x = Math.random() * width, y = Math.random() * height;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + Math.random() * 28, y - 6 - Math.random() * 36); ctx.stroke();
      }
    };
    const observer = new ResizeObserver(paint);
    observer.observe(host);
    return () => observer.disconnect();
  }, [revealed]);
  function wipe(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "touch" && event.type !== "pointerdown" && event.buttons === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const ctx = event.currentTarget.getContext("2d");
    if (!ctx || !box.width || !box.height) return;
    const current = { x: event.clientX - box.left, y: event.clientY - box.top };
    const before = last.current ?? { x: current.x - .1, y: current.y };
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = event.pointerType === "touch" ? 65 : 90;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(before.x, before.y); ctx.lineTo(current.x, current.y); ctx.stroke();
    last.current = current;
  }
  return <section className="frost-section shell scene" aria-labelledby="frost-title">
    <div className="frost-panel" ref={panel}>
      <img src={carPhoto(car)} alt={revealed ? car.name : ""} loading="lazy" />
      <canvas ref={canvas} className={revealed ? "cleared" : ""} aria-hidden="true" onPointerDown={(event) => {
        if (event.pointerType === "touch") event.currentTarget.setPointerCapture(event.pointerId);
        wipe(event);
      }} onPointerMove={wipe} onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} onPointerLeave={() => { last.current = null; }} />
      <span className="frost-label"><Snowflake size={14} /> Морозное стекло</span>
    </div>
    <div className="frost-copy"><p className="eyebrow">Скрытый автомобиль</p><h2 id="frost-title">{revealed ? car.name : "Под слоем льда."}</h2><p>{revealed ? car.description : "Проведите по стеклу курсором или пальцем, чтобы рассмотреть автомобиль."}</p>
      <div className="buttons"><button className="btn filled" onClick={() => setRevealed(!revealed)}>{revealed ? "Вернуть иней" : "Открыть автомобиль"} {revealed ? <Snowflake /> : <ArrowUpRight />}</button>
      {revealed && <button className="btn outline" onClick={open}>Смотреть модель <ArrowUpRight /></button>}</div>
    </div>
  </section>;
}

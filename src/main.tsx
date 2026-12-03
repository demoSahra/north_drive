import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createRoot } from "react-dom/client";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { ArrowDown, ArrowUpRight, Check, ClipboardCheck, Compass, GitCompare, Heart, KeyRound, Menu, Mountain, X } from "lucide-react";
import { carFor, carPhoto, cars, money } from "./cars";
import { atmospheres, Frost, Hero, WindButton, type Atmosphere } from "./atmosphere";
import { ActionIcons, CarDetail, Catalog, Collection, Comparison, DialogBody, RoutePicker, Showroom, type CarActions } from "./inventory";
import "./style.css";

const storage = "north-drive.v1.";
function readSetting(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(storage + key) ?? "null"); } catch { return null; }
}
function useSetting<T>(key: string, initial: T, restore: (value: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    const saved = readSetting(key);
    return saved === null ? initial : restore(saved);
  });
  useEffect(() => {
    try { localStorage.setItem(storage + key, JSON.stringify(value)); } catch { /* The current session continues in memory. */ }
  }, [key, value]);
  return [value, setValue] as const;
}
function savedIds(value: unknown) {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && !!carFor(id)))] : [];
}

function Wordmark() {
  return <a className="wordmark" href="#home" aria-label="NORTH DRIVE, в начало"><Mountain size={26} strokeWidth={1.5} /><span>NORTH <b>DRIVE</b></span></a>;
}
function Header({ count, favorites }: { count: number; favorites: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const change = () => setScrolled(scrollY > 40);
    window.addEventListener("scroll", change, { passive: true });
    change();
    return () => window.removeEventListener("scroll", change);
  }, []);
  return <header className={scrolled || open ? "header solid" : "header"} onKeyDown={(e) => {
    if (e.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
  }}><div className="shell header-layout">
    <Wordmark />
    <nav id="nav" className={open ? "nav open" : "nav"} aria-label="Главная навигация">
      <a href="#catalog" onClick={() => setOpen(false)}>Коллекция</a>
      <a href="#showroom" onClick={() => setOpen(false)}>Шоурум</a>
      <a href="#about" onClick={() => setOpen(false)}>О нас</a>
      <a href="#contacts" onClick={() => setOpen(false)}>Контакты</a>
    </nav>
    <div className="header-actions"><WindButton />
      <button className="icon-btn header-fav" aria-label={"Избранное, " + count} onClick={() => { setOpen(false); favorites(); }}><Heart size={20} />{count > 0 && <span>{count}</span>}</button>
      <a href="#test-drive" className="header-drive">Тест-драйв <ArrowUpRight size={16} /></a>
      <button ref={toggle} className="icon-btn menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav" aria-label={open ? "Закрыть меню" : "Открыть меню"}>{open ? <X /> : <Menu />}</button>
    </div>
  </div></header>;
}

function About() {
  const benefits = [
    { icon: ClipboardCheck, name: "Открытая история", text: "Год, пробег и комплектация видны в карточке. Сравните интересующие машины по одинаковым параметрам." },
    { icon: Compass, name: "Маршрут под задачу", text: "Город, перевал или лесная дорога. У каждого маршрута свой автомобиль в подборке шоурума." },
    { icon: KeyRound, name: "Знакомство за рулём", text: "Выберите автомобиль и удобный день тест-драйва прямо из карточки." },
  ];
  return <section className="about shell scene" id="about"><div className="section-lead"><div><p className="eyebrow"><span /> О NORTH DRIVE</p><h2>Выбор начинается<br />с деталей.</h2></div></div>
    <div className="benefits">{benefits.map(({ icon: Icon, name, text }) => <article key={name}><Icon size={28} strokeWidth={1.4} /><h3>{name}</h3><p>{text}</p></article>)}</div>
  </section>;
}

function Finance() {
  const [id, setId] = useState(cars[0].id);
  const [down, setDown] = useState(35);
  const [months, setMonths] = useState(48);
  const price = carFor(id)!.price;
  const rate = .169 / 12;
  const deposit = price * down / 100;
  const monthly = Math.round((price - deposit) * rate / (1 - (1 + rate) ** -months));
  return <section className="finance scene" id="finance"><div className="shell finance-layout">
    <div><p className="eyebrow"><span /> Финансирование</p><h2>Посчитайте<br />комфортный платёж.</h2><p className="muted">Демонстрационный расчёт по условной ставке 16,9% годовых.</p></div>
    <div className="finance-controls">
      <label>Автомобиль<select value={id} onChange={(e) => setId(e.target.value)}>{cars.map((car) => <option key={car.id} value={car.id}>{car.name}</option>)}</select></label>
      <label><span>Первый взнос <b>{down}% · {money(deposit)}</b></span><input type="range" min={10} max={90} step={5} value={down} onChange={(e) => setDown(+e.target.value)} /></label>
      <label><span>Срок <b>{months} мес.</b></span><input type="range" min={12} max={84} step={12} value={months} onChange={(e) => setMonths(+e.target.value)} /></label>
      <div className="payment"><span>В месяц</span><output aria-live="polite">{money(monthly)}</output></div><p className="fine muted">Сумма ориентировочная. Комиссии и страхование в расчёт не входят.</p>
    </div>
  </div></section>;
}

function TestDrive({ id, setId }: { id: string; setId: (id: string) => void }) {
  const [receipt, setReceipt] = useState("");
  const today = new Date();
  const minimum = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const name = String(fields.get("name")).trim();
    const method = String(fields.get("contact")).trim();
    const date = String(fields.get("day"));
    const nameInput = e.currentTarget.elements.namedItem("name") as HTMLInputElement;
    const contactInput = e.currentTarget.elements.namedItem("contact") as HTMLInputElement;
    if (name.length < 2) { nameInput.setCustomValidity("Введите имя из двух или более символов."); nameInput.reportValidity(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(method) && !(/^[+\d\s()\-]+$/.test(method) && /^\d{10,15}$/.test(method.replace(/\D/g, "")))) {
      contactInput.setCustomValidity("Укажите телефон с 10–15 цифрами или адрес электронной почты."); contactInput.reportValidity(); return;
    }
    const label = new Intl.DateTimeFormat("ru", { day: "numeric", month: "long" }).format(new Date(date + "T12:00:00"));
    setReceipt(`${name}, демо-заявка на ${carFor(id)!.name} оформлена. Выбранная дата — ${label}. Данные остались на этой странице.`);
    e.currentTarget.reset();
  }
  return <section className="test-drive shell scene" id="test-drive"><div><p className="eyebrow"><span /> Тест-драйв</p><h2>Займите<br />место водителя.</h2><p className="muted">Демонстрационная запись. Форма не отправляет личные данные.</p></div>
    <form onSubmit={submit} onChange={() => { if (receipt) setReceipt(""); }}><label>Автомобиль<select value={id} onChange={(e) => setId(e.target.value)}>{cars.map((car) => <option key={car.id} value={car.id}>{car.name}</option>)}</select></label>
      <div className="form-pair"><label>Имя<input name="name" autoComplete="name" required maxLength={70} onInput={(e) => e.currentTarget.setCustomValidity("")} placeholder="Ваше имя" /></label>
      <label>Телефон или email<input name="contact" required maxLength={100} onInput={(e) => e.currentTarget.setCustomValidity("")} placeholder="+7 или email" /></label></div>
      <label>Удобная дата<input type="date" name="day" required min={minimum} /></label>
      <button className="btn filled" type="submit">Оформить демо-заявку <ArrowUpRight /></button>
      <div className={receipt ? "receipt" : "sr"} role="status">{receipt && <><Check size={18} /> {receipt}</>}</div>
    </form>
  </section>;
}

function Contacts() {
  const [status, setStatus] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText("hello@northdrive.example"); setStatus("Скопировано"); } catch { setStatus("Выделите адрес, чтобы скопировать его."); }
  }
  return <section className="contacts shell scene" id="contacts"><div><p className="eyebrow"><span /> Контакты</p><h2>До встречи<br />в NORTH DRIVE.</h2></div>
    <address><p>Демонстрационный шоурум · Москва</p><p>Предлагаемые часы: ежедневно, 10:00–21:00</p><p>hello@northdrive.example</p><button className="text-button" onClick={copy}>Скопировать демо-email <ArrowUpRight /></button><span className="copy-status" role="status">{status}</span></address>
  </section>;
}

function presentationMotion() {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  if (media.matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { target.classList.remove("scene-pending"); observer.unobserve(target); }
  }), { threshold: .06 });
  document.querySelectorAll(".scene").forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight + 35) { el.classList.add("scene-pending"); observer.observe(el); }
  });
  function focus(e: FocusEvent) {
    const scene = (e.target as HTMLElement).closest(".scene-pending");
    if (scene) { scene.classList.remove("scene-pending"); observer.unobserve(scene); }
  }
  document.addEventListener("focusin", focus);
  return () => { observer.disconnect(); document.removeEventListener("focusin", focus); };
}

type Popup = { kind: "car"; id: string } | { kind: "favorites" };
function App() {
  const [mode, setMode] = useSetting<Atmosphere>("mode", "night", (v) => atmospheres.find((a) => a.id === v)?.id ?? "night");
  const [snow, setSnow] = useSetting("snow", true, (v) => v !== false);
  const [favorites, setFavorites] = useSetting("favorites", [], savedIds);
  const [comparison, setComparison] = useSetting("compare", [], (v) => savedIds(v).slice(0, 3));
  const [popup, setPopup] = useState<Popup | null>(null);
  const [wide, setWide] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [testCar, setTestCar] = useState(cars[0].id);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(presentationMotion, []);
  useEffect(() => {
    if (popup && !dialog.current?.open) dialog.current?.showModal();
    if (popup) dialog.current?.scrollTo(0, 0);
  }, [popup]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function say(text: string) {
    setNotice(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 3800);
  }
  function close() { dialog.current?.close(); setPopup(null); setWide(false); setNotice(""); }
  function hover(e: MouseEvent<HTMLDivElement>) {
    const button = (e.target as HTMLElement).closest<HTMLElement>(".magnetic");
    if (!button || !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const box = button.getBoundingClientRect();
    button.style.setProperty("--mx", (e.clientX - box.left - box.width / 2) * .085 + "px");
    button.style.setProperty("--my", (e.clientY - box.top - box.height / 2) * .13 + "px");
  }
  const actions: CarActions = {
    favorites, comparison,
    favorite(id) { setFavorites((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]); },
    compare(id) {
      if (!comparison.includes(id) && comparison.length >= 3) { say("В сравнении уже три автомобиля."); return; }
      setComparison((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(0, 3));
      say(comparison.includes(id) ? "Автомобиль убран из сравнения." : "Автомобиль добавлен к сравнению.");
    },
    open(id) { setWide(false); setNotice(""); setPopup({ kind: "car", id }); },
    drive(id) {
      setTestCar(id);
      close();
      requestAnimationFrame(() => { location.hash = "test-drive"; document.querySelector<HTMLSelectElement>("#test-drive select")?.focus({ preventScroll: true }); });
    },
  };
  return <div onMouseMove={hover} onMouseOut={(e) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>(".magnetic");
    if (button && !button.contains(e.relatedTarget as Node | null)) { button.style.removeProperty("--mx"); button.style.removeProperty("--my"); }
  }}>
    <a className="skip" href="#catalog">Перейти к каталогу</a><Header count={favorites.length} favorites={() => setPopup({ kind: "favorites" })} />
    <main>
      <Hero mode={mode} setMode={setMode} snow={snow} setSnow={setSnow} onVisibility={setHeroVisible} />
      <Collection open={actions.open} /><Frost open={() => actions.open(cars[3].id)} /><Catalog actions={actions} />
      <Showroom actions={actions} /><RoutePicker open={actions.open} /><Comparison actions={actions} />
      <About /><Finance /><TestDrive id={testCar} setId={setTestCar} /><Contacts />
    </main>
    <footer><div className="shell footer-layout"><Wordmark /><span>Beyond the Winter</span><p>Портфолио-проект · NORTH DRIVE</p><a className="icon-btn" href="#home" aria-label="Вернуться наверх"><ArrowDown className="up" size={18} /></a></div></footer>
    {!!comparison.length && <a className="compare-float" hidden={heroVisible} href="#compare"><GitCompare size={17} /> Сравнение <b>{comparison.length}</b></a>}
    {!popup && <div className={notice ? "notice" : "sr"} role="status">{notice}</div>}
    <dialog ref={dialog} className={wide ? "popup wide" : "popup"} aria-labelledby="dialog-title" onClose={() => {
      if (!dialog.current?.open) { setPopup(null); setWide(false); setNotice(""); }
    }} onCancel={(event) => {
      if (wide) { event.preventDefault(); setWide(false); }
    }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      {popup && <DialogBody close={close}>{popup.kind === "car" ? <CarDetail key={popup.id} car={carFor(popup.id)!} actions={actions} wide={wide} setWide={setWide} />
        : <div className="favorite-list"><h2 id="dialog-title">Избранное</h2>{favorites.length ? favorites.map((id) => {
          const car = carFor(id)!;
          return <article key={id}><img src={carPhoto(car)} alt="" /><div><button className="text-button" onClick={() => actions.open(id)}>{car.name} <ArrowUpRight /></button><p>{money(car.price)}</p></div><ActionIcons car={car} actions={actions} /></article>;
        }) : <p className="muted">Сохраняйте понравившиеся автомобили сердечком в каталоге.</p>}</div>}
        {popup.kind === "car" && !wide && comparison.includes(popup.id) && <a className="modal-compare text-button" onClick={close} href="#compare">Перейти к сравнению <ArrowUpRight /></a>}
        <div className={notice ? "notice" : "sr"} role="status">{notice}</div>
      </DialogBody>}
    </dialog>
  </div>;
}

createRoot(document.getElementById("root")!).render(<MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict><App /></LazyMotion></MotionConfig>);

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowDownUp, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, GitCompare, Heart, Maximize, Minimize, Search, X } from "lucide-react";
import { attributes, cars, carFor, carPhoto, money, routes, type Car } from "./cars";

export type CarActions = {
  favorites: string[];
  comparison: string[];
  favorite: (id: string) => void;
  compare: (id: string) => void;
  open: (id: string) => void;
  drive: (id: string) => void;
};

export function ActionIcons({ car, actions }: { car: Car; actions: CarActions }) {
  const liked = actions.favorites.includes(car.id);
  const compared = actions.comparison.includes(car.id);
  return <div className="action-icons">
    <button className="icon-btn" onClick={() => actions.favorite(car.id)} aria-pressed={liked} title="Избранное" aria-label={(liked ? "Убрать из избранного: " : "В избранное: ") + car.name}><Heart size={18} fill={liked ? "currentColor" : "none"} /></button>
    <button className="icon-btn" onClick={() => actions.compare(car.id)} aria-pressed={compared} title="Сравнение" aria-label={(compared ? "Убрать из сравнения: " : "К сравнению: ") + car.name}><GitCompare size={18} /></button>
  </div>;
}

export function Collection({ open }: { open: (id: string) => void }) {
  const [picked, setPicked] = useState(0);
  const highlights = [cars[0], cars[1], cars[3]];
  const car = highlights[picked];
  const reduced = useReducedMotion();
  return <section className="collection shell scene" id="collection">
    <div className="section-lead"><div><p className="eyebrow"><span /> Коллекция NORTH DRIVE</p><h2>Характер.<br />На любой широте.</h2></div><p>Три разных подхода к зимней дороге. Начните со своего.</p></div>
    <div className="feature">
      <div className="feature-photo"><AnimatePresence initial={false}><m.img key={car.id} src={carPhoto(car)} alt={car.name} loading="lazy"
        initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .34 }} /></AnimatePresence>
        <div className="feature-metadata"><span>{car.body}</span><button className="text-button" onClick={() => open(car.id)}>Смотреть модель <ArrowUpRight /></button></div>
      </div>
      <div className="feature-options" role="group" aria-label="Избранные модели коллекции">
        {highlights.map((item, index) => <button key={item.id} onClick={() => setPicked(index)} aria-pressed={picked === index}><small>{item.brand}</small><strong>{item.name.replace(item.brand + " ", "")}</strong><ArrowUpRight size={17} /></button>)}
      </div>
    </div>
  </section>;
}

export function Catalog({ actions }: { actions: CarActions }) {
  const [query, search] = useState("");
  const [brand, setBrand] = useState("");
  const [body, setBody] = useState("");
  const [cost, setCost] = useState("");
  const [order, setOrder] = useState("featured");
  const [onlySaved, setOnlySaved] = useState(false);
  const shown = useMemo(() => {
    const list = cars.filter((c) => c.name.toLocaleLowerCase("ru").includes(query.trim().toLocaleLowerCase("ru"))
      && (!brand || brand === c.brand) && (!body || body === c.body)
      && (!cost || (cost === "20" ? c.price < 20000000 : c.price >= 20000000))
      && (!onlySaved || actions.favorites.includes(c.id)));
    if (order === "cheap") list.sort((a, b) => a.price - b.price);
    if (order === "expensive") list.sort((a, b) => b.price - a.price);
    if (order === "power") list.sort((a, b) => b.power - a.power);
    return list;
  }, [query, brand, body, cost, order, onlySaved, actions.favorites]);
  function reset() { search(""); setBrand(""); setBody(""); setCost(""); setOrder("featured"); setOnlySaved(false); }
  return <section className="catalog scene" id="catalog"><div className="shell">
    <div className="section-lead"><div><p className="eyebrow"><span /> В наличии в демо-шоуруме</p><h2>Коллекция автомобилей</h2></div></div>
    <div className="filters">
      <label className="search"><Search size={18} /><input type="search" value={query} onChange={(e) => search(e.target.value)} aria-label="Поиск по названию" placeholder="Поиск по названию" /></label>
      <select aria-label="Марка" value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">Все марки</option>{[...new Set(cars.map((c) => c.brand))].map((value) => <option key={value}>{value}</option>)}</select>
      <select aria-label="Кузов" value={body} onChange={(e) => setBody(e.target.value)}><option value="">Все кузова</option>{[...new Set(cars.map((c) => c.body))].map((value) => <option key={value}>{value}</option>)}</select>
      <select aria-label="Цена" value={cost} onChange={(e) => setCost(e.target.value)}><option value="">Любая цена</option><option value="20">До 20 млн ₽</option><option value="over">От 20 млн ₽</option></select>
      <label className="sort"><ArrowDownUp size={15} /><select aria-label="Сортировка" value={order} onChange={(e) => setOrder(e.target.value)}><option value="featured">По подборке</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option><option value="power">По мощности</option></select></label>
    </div>
    <div className="catalog-meta"><span role="status">Найдено: {shown.length} из {cars.length}</span><div><button className="text-button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}><Heart size={16} fill={onlySaved ? "currentColor" : "none"} /> Только избранные</button><button className="text-button" onClick={reset}>Сбросить</button></div></div>
    {shown.length ? <div className="car-grid">{shown.map((car) => <article className="car-card" key={car.id}>
      <div className="car-image"><button onClick={() => actions.open(car.id)} aria-label={"Открыть " + car.name}><img src={carPhoto(car)} alt={car.name} loading="lazy" decoding="async" /></button><ActionIcons car={car} actions={actions} /></div>
      <div className="car-meta"><div><p>{car.body} · {car.year}</p><h3><button onClick={() => actions.open(car.id)}>{car.name}</button></h3></div><strong>{money(car.price)}</strong></div>
      <div className="car-data"><span>{car.power} л. с. <i /> {car.drive} привод</span><button className="icon-btn" aria-label={"Подробнее: " + car.name} onClick={() => actions.open(car.id)}><ArrowUpRight size={19} /></button></div>
    </article>)}</div> : <div className="empty"><p>По этим условиям ничего нет.</p><button className="btn ink" onClick={reset}>Сбросить фильтры</button></div>}
  </div></section>;
}

export function Paints({ car, selected, pick }: { car: Car; selected: number; pick: (index: number) => void }) {
  return <div className="paint-row"><span>Цвет кузова <strong>{car.paints[selected].name}</strong></span><div className="swatches" role="group" aria-label="Доступные цвета кузова">
    {car.paints.map((paint, index) => <button key={paint.name} onClick={() => pick(index)} style={{ "--tone": paint.tone } as CSSProperties} aria-label={paint.name} aria-pressed={selected === index} title={paint.name}>{selected === index && <Check size={14} />}</button>)}
  </div></div>;
}

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const previous = useRef(value);
  useEffect(() => {
    const start = previous.current;
    previous.current = value;
    if (reduced || start === value) return;
    const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: decimals });
    const control = animate(start, value, { duration: .46, onUpdate: (frame) => {
      if (ref.current) ref.current.textContent = format.format(frame);
    } });
    return () => control.stop();
  }, [value, decimals, reduced]);
  return <span ref={ref}>{value.toLocaleString("ru-RU")}</span>;
}

export function Meters({ car }: { car: Car }) {
  return <dl className="meters"><div><dt>Мощность</dt><dd><AnimatedNumber value={car.power} /> <small>л. с.</small></dd><div className="meter" aria-hidden="true"><i style={{ width: car.power / 7.5 + "%" }} /></div></div>
    <div><dt>Разгон 0–100 км/ч</dt><dd><AnimatedNumber value={car.sprint} decimals={1} /> <small>с</small></dd><div className="meter" aria-hidden="true"><i style={{ width: (7 - car.sprint) * 17 + "%" }} /></div></div></dl>;
}

export function Showroom({ actions }: { actions: CarActions }) {
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);
  const [color, setColor] = useState(0);
  const reduced = useReducedMotion();
  const car = cars[index];
  function move(next: number) { setIndex((next + cars.length) % cars.length); setAngle(0); setColor(0); }
  return <section className="showroom shell scene" id="showroom">
    <div className="section-lead"><div><p className="eyebrow"><span /> Интерактивный шоурум</p><h2>Ближе к машине.</h2></div><div className="show-nav"><button className="icon-btn" onClick={() => move(index - 1)} aria-label="Предыдущий автомобиль"><ChevronLeft /></button><span>{String(index + 1).padStart(2, "0")} / {String(cars.length).padStart(2, "0")}</span><button className="icon-btn" onClick={() => move(index + 1)} aria-label="Следующий автомобиль"><ChevronRight /></button></div></div>
    <div className="show-grid" style={{ "--accent": car.paints[color].tone } as CSSProperties}>
      <div className="show-photo" onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") setAngle(1 - angle); }}>
        <AnimatePresence initial={false}><m.img key={car.id + angle} src={carPhoto(car, angle)} alt={car.name + (angle ? ", вид сзади" : ", вид спереди")} loading="lazy"
          initial={reduced ? false : { opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .32 }} /></AnimatePresence>
        <div className="angles" role="group" aria-label="Ракурс"><button onClick={() => setAngle(0)} aria-pressed={!angle}>Спереди</button><button onClick={() => setAngle(1)} aria-pressed={!!angle}>Сзади</button></div>
      </div>
      <div className="show-details"><p className="eyebrow">{car.year} · {car.body}</p><h3>{car.name}</h3><p className="description">{car.description}</p><Meters car={car} /><Paints car={car} selected={color} pick={setColor} />
        <div className="show-buy"><strong>{money(car.price)}</strong><button className="text-button" onClick={() => actions.open(car.id)}>Подробнее <ArrowUpRight /></button></div>
      </div>
    </div>
  </section>;
}

export function RoutePicker({ open }: { open: (id: string) => void }) {
  const [route, setRoute] = useState(1);
  const current = routes[route];
  return <section className="route shell scene" aria-labelledby="route-title">
    <div><p className="eyebrow"><span /> Зимний маршрут</p><h2 id="route-title">Куда поедем?</h2>
      <div className="route-options" role="group" aria-label="Выберите маршрут">{routes.map((item, i) => <button className="text-button" key={item.title} onClick={() => setRoute(i)} aria-pressed={i === route}>{item.title}</button>)}</div>
      <p>{current.note}</p><button className="btn outline" onClick={() => open(current.car)}>{carFor(current.car)!.name} <ArrowUpRight /></button>
    </div>
    <figure className="route-plot"><svg viewBox="0 0 288 155" role="img" aria-label={"Схема маршрута «" + current.title + "»"}>
      <defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" stroke="#69808d" strokeOpacity=".31" fill="none" /></pattern></defs>
      <rect width="288" height="155" fill="url(#grid)" />
      <path d="M0 108q55-90 117-74t89-24q34-30 82 9M0 125q55-90 117-74t89-24q34-30 82 9M0 144q55-90 117-74t89-24q34-30 82 9M0 164q55-90 117-74t89-24q34-30 82 9" stroke="#7c929d" strokeOpacity=".26" fill="none" />
      <m.path key={current.title} d={current.path} initial={{ opacity: .3 }} animate={{ opacity: 1 }} stroke="#d4e5e9" strokeWidth="2" strokeLinejoin="round" fill="none" />
    </svg><figcaption>{current.surface} <span>{current.distance}</span></figcaption></figure>
  </section>;
}

export function Comparison({ actions }: { actions: CarActions }) {
  const [candidate, setCandidate] = useState("");
  const [differences, setDifferences] = useState(false);
  const picked = actions.comparison.map(carFor).filter((car): car is Car => !!car);
  const rows = attributes.filter(([, fn]) => !differences || picked.length < 2 || new Set(picked.map(fn)).size > 1);
  return <section className="compare shell scene" id="compare"><div className="section-lead"><div><p className="eyebrow"><span /> Сравнение</p><h2>Детали решают.</h2></div><p>До трёх автомобилей рядом.</p></div>
    <div className="compare-controls"><select aria-label="Добавить автомобиль к сравнению" value={candidate} onChange={(e) => setCandidate(e.target.value)} disabled={picked.length === 3}><option value="">Выберите автомобиль</option>{cars.filter((car) => !actions.comparison.includes(car.id)).map((car) => <option key={car.id} value={car.id}>{car.name}</option>)}</select>
      <button className="btn outline" disabled={!candidate || picked.length === 3} onClick={() => { actions.compare(candidate); setCandidate(""); }}>Добавить</button>
      {picked.length > 1 && <label><input type="checkbox" checked={differences} onChange={(e) => setDifferences(e.target.checked)} /> Только различия</label>}
    </div>
    {picked.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label="Таблица сравнения"><table><thead><tr><th scope="col">Характеристика</th>{picked.map((car) => <th key={car.id} scope="col"><button className="text-button" onClick={() => actions.open(car.id)}>{car.name} <ArrowUpRight size={14} /></button><button className="icon-btn" aria-label={"Убрать из сравнения: " + car.name} onClick={() => actions.compare(car.id)}><X size={15} /></button></th>)}</tr></thead>
      <tbody>{rows.map(([label, fn]) => <tr key={label}><th scope="row">{label}</th>{picked.map((car) => <td key={car.id}>{fn(car)}</td>)}</tr>)}</tbody></table></div> : <p className="muted">Выберите модель здесь или добавьте её из каталога.</p>}
  </section>;
}

export function CarDetail({ car, actions, wide, setWide }: { car: Car; actions: CarActions; wide: boolean; setWide: (wide: boolean) => void }) {
  const [angle, setAngle] = useState(0);
  const [paint, setPaint] = useState(0);
  const start = useMemo(() => ({ x: 0 }), []);
  const angleLabel = angle ? "вид сзади" : "вид спереди";
  function changeAngle() { setAngle((current) => 1 - current); }
  return <div className={wide ? "detail expanded" : "detail"}>
    <div className="detail-gallery" onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") changeAngle(); }}>
      <img src={carPhoto(car, angle)} alt={car.name + ", " + angleLabel} onTouchStart={(e) => { start.x = e.touches[0].clientX; }} onTouchEnd={(e) => { if (Math.abs(e.changedTouches[0].clientX - start.x) > 40) changeAngle(); }} />
      <button className="icon-btn expand" aria-label={wide ? "Свернуть фото" : "Фото на весь экран"} onClick={() => setWide(!wide)}>{wide ? <Minimize /> : <Maximize />}</button>
      <div className="gallery-controls"><button className="icon-btn" onClick={changeAngle} aria-label="Предыдущее фото"><ArrowLeft /></button><span>{angle + 1} / 2 · {angleLabel}</span><button className="icon-btn" onClick={changeAngle} aria-label="Следующее фото"><ArrowRight /></button></div>
    </div>
    {!wide && <div className="detail-details"><p className="eyebrow">{car.body} · {car.year}</p><h2 id="dialog-title">{car.name}</h2><p>{car.description}</p>
      <div className="detail-actions"><strong>{money(car.price)}</strong><ActionIcons car={car} actions={actions} /></div><Meters car={car} />
      <dl className="specs">{attributes.slice(3).map(([label, fn]) => <div key={label}><dt>{label}</dt><dd>{fn(car)}</dd></div>)}</dl>
      <Paints car={car} selected={paint} pick={setPaint} /><button className="btn filled" onClick={() => actions.drive(car.id)}>Записаться на тест-драйв <ArrowUpRight /></button>
      <p className="muted fine">Демонстрационные характеристики и визуализации.</p></div>}
    {wide && <h2 className="sr" id="dialog-title">{car.name}, галерея</h2>}
  </div>;
}

export function DialogBody({ children, close }: { children: ReactNode; close: () => void }) {
  return <><button className="icon-btn dialog-close" onClick={close} aria-label="Закрыть окно" autoFocus><X /></button>{children}</>;
}

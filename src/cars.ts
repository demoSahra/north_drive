export type Paint = { name: string; tone: string };
export type Car = {
  id: string; brand: string; name: string; body: "Купе" | "Седан" | "Внедорожник";
  price: number; power: number; sprint: number; year: number; mileage: number;
  motor: string; drive: string; trim: string; description: string; paints: Paint[];
};

const silver = { name: "Ледяное серебро", tone: "#b6c4ca" };
const black = { name: "Чёрный обсидиан", tone: "#4b5057" };
const gray = { name: "Серый графит", tone: "#81878b" };
const blue = { name: "Полярный синий", tone: "#62829f" };
const green = { name: "Хвойный зелёный", tone: "#718982" };
const white = { name: "Снежный белый", tone: "#e5e8e4" };

// Illustrative inventory for the showroom. Prices, mileage and options are demo data.
export const cars: Car[] = [
  { id: "porsche-911", brand: "Porsche", name: "Porsche 911 Turbo S", body: "Купе", price: 28490000, power: 650, sprint: 2.7, year: 2023, mileage: 8200, motor: "3,8 л · оппозитный 6-цилиндровый битурбо", drive: "Полный", trim: "Sport Chrono · PDK · карбон-керамика", description: "Низкая посадка и точные реакции. Оппозитный битурбо и полный привод раскрываются на извилистой дороге.", paints: [silver, black, blue] },
  { id: "mercedes-g", brand: "Mercedes-AMG", name: "Mercedes-AMG G 63", body: "Внедорожник", price: 24900000, power: 585, sprint: 4.5, year: 2023, mileage: 18500, motor: "4,0 л · V8 битурбо", drive: "Полный", trim: "AMG Night Package · кожа Nappa · Burmester", description: "Прямые линии, высокий обзор и три блокировки дифференциалов. G 63 для маршрутов за линией асфальта.", paints: [black, gray, white] },
  { id: "bmw-m5", brand: "BMW", name: "BMW M5 Competition", body: "Седан", price: 16490000, power: 625, sprint: 3.3, year: 2023, mileage: 21400, motor: "4,4 л · V8 M TwinPower Turbo", drive: "Полный M xDrive", trim: "Competition · карбоновая крыша · Merino", description: "Спокойный силуэт седана скрывает V8 и шасси M. Четыре двери для города, запас тяги для длинной трассы.", paints: [gray, blue, black] },
  { id: "range-sport", brand: "Range Rover", name: "Range Rover Sport P530", body: "Внедорожник", price: 18750000, power: 530, sprint: 4.5, year: 2024, mileage: 11600, motor: "4,4 л · V8 битурбо", drive: "Полный", trim: "First Edition · пневмоподвеска · Meridian", description: "Высокая посадка и пневмоподвеска для долгих поездок по зимним дорогам. В салоне тихо даже на грубом покрытии.", paints: [silver, green, white] },
  { id: "audi-rsq8", brand: "Audi", name: "Audi RS Q8", body: "Внедорожник", price: 17890000, power: 600, sprint: 3.8, year: 2024, mileage: 12400, motor: "4,0 л · V8 TFSI битурбо", drive: "Полный quattro", trim: "RS Dynamic · пневмоподвеска · RS Sport", description: "Широкая колея, практичный салон и полный привод quattro. Ровно держит темп на длинных дугах.", paints: [gray, black, blue] },
  { id: "porsche-cayenne", brand: "Porsche", name: "Porsche Cayenne Turbo GT", body: "Внедорожник", price: 24390000, power: 659, sprint: 3.3, year: 2024, mileage: 6900, motor: "4,0 л · V8 битурбо", drive: "Полный", trim: "Turbo GT · Sport Chrono · титановый выхлоп", description: "Силуэт купе, точный руль и выверенный баланс шасси. Для тех, кому нужен багажник и характер спорткара.", paints: [silver, gray, black] },
  { id: "bmw-x6", brand: "BMW", name: "BMW X6 M Competition", body: "Внедорожник", price: 19790000, power: 625, sprint: 3.9, year: 2024, mileage: 9600, motor: "4,4 л · V8 M TwinPower Turbo", drive: "Полный M xDrive", trim: "Competition · M Sport · Bowers & Wilkins", description: "Покатая крыша, широкие арки и запас тяги на зимней трассе. Настройки M позволяют выбрать отклик автомобиля.", paints: [gray, black, blue] },
  { id: "mercedes-gt", brand: "Mercedes-AMG", name: "Mercedes-AMG GT 63", body: "Купе", price: 22700000, power: 585, sprint: 3.2, year: 2024, mileage: 5400, motor: "4,0 л · V8 битурбо", drive: "Полный 4MATIC+", trim: "AMG Performance · Active Ride Control · Nappa", description: "Длинный капот и полный привод. Купе для протяжённых связок поворотов и поздних выездов из города.", paints: [silver, black, gray] },
];
export const carFor = (id: string) => cars.find((car) => car.id === id);
export const formatNumber = new Intl.NumberFormat("ru-RU");
export const money = (value: number) => formatNumber.format(value) + " ₽";
export const asset = (name: string) => import.meta.env.BASE_URL + "cars/" + name + ".webp";
export const carPhoto = (car: Car, angle = 0) => asset(car.id + (angle === 0 ? "-front" : "-rear"));
export const attributes: [string, (car: Car) => string][] = [
  ["Стоимость", (c) => money(c.price)], ["Мощность", (c) => c.power + " л. с."],
  ["0–100 км/ч", (c) => c.sprint.toLocaleString("ru-RU") + " с"], ["Двигатель", (c) => c.motor],
  ["Привод", (c) => c.drive], ["Год выпуска", (c) => String(c.year)],
  ["Пробег", (c) => formatNumber.format(c.mileage) + " км"], ["Комплектация", (c) => c.trim],
];
export const routes = [
  { title: "Ночной город", surface: "Холодный асфальт", distance: "18 км", car: "bmw-m5", note: "Городской маршрут для точных реакций и спокойного хода.", path: "M22 124 54 88 107 88 135 59 176 59 209 27 263 27" },
  { title: "Горный перевал", surface: "Сухой снег", distance: "42 км", car: "porsche-911", note: "Связки поворотов и перепады высот. Здесь полезен точный руль.", path: "M23 130 82 130 105 109 64 77 91 56 149 77 181 49 150 27 188 17 264 25" },
  { title: "Лесная дорога", surface: "Укатанный снег", distance: "31 км", car: "range-sport", note: "На неровном покрытии пригодятся высокий клиренс и мягкий ход.", path: "M22 131 58 112 74 77 124 96 151 70 194 83 230 52 266 36" },
];

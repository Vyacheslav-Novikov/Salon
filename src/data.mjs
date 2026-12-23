export const origin = 'https://artstyle4you.ru';
export const brandName = 'WOW FOR YOU';

const makeBranch = (branch) => ({
  ...branch,
  locationName: branch.name[0].toLowerCase() + branch.name.slice(1),
  route: 'https://yandex.ru/maps/?' + new URLSearchParams({ mode: 'routes', rtext: '~' + branch.latitude + ',' + branch.longitude, rtt: 'auto' }),
  booking: 'https://n' + branch.widget + '.yclients.ru/company/' + branch.company + '/personal/select-services?o=m-1',
  map: 'https://yandex.ru/maps/-/' + branch.mapId,
  photo: '/media/' + branch.slug + '.webp',
  address: branch.street + ', ' + branch.house,
});

export const branches = [
  makeBranch({
    slug: 'peredovikov', name: 'На Передовиков', street: 'ул. Передовиков', house: '9, к. 2',
    metro: 'Ладожская', district: 'Красногвардейский район', widget: 1938485, company: 28553, latitude: 59.939583, longitude: 30.471525,
    phone: '+7 (911) 198-88-89', mapId: 'CThZVT18', position: 'center 51%',
  }),
  makeBranch({
    slug: 'kondratevskiy', name: 'На Кондратьевском', street: 'Кондратьевский проспект', house: '64, к. 4',
    metro: 'Лесная', district: 'Калининский район', widget: 1938486, company: 214889, latitude: 59.982951, longitude: 30.392763,
    phone: '+7 (921) 891-04-93', mapId: 'CPEeuOyy', position: 'center 50%',
  }),
  makeBranch({
    slug: 'lyzhnyy', name: 'В Лыжном переулке', street: 'Лыжный переулок', house: '8, к. 1',
    metro: 'Беговая', district: 'Приморский район', widget: 1938621, company: 649092, latitude: 59.999004, longitude: 30.198636,
    phone: '+7 (921) 799-18-55', mapId: 'CPEeyMPt', position: 'center 54%',
  }),
  makeBranch({
    slug: 'bryantseva', name: 'На Брянцева', street: 'ул. Брянцева', house: '7, к. 1',
    metro: 'Гражданский проспект', district: 'Калининский район', widget: 1938624, company: 881357, latitude: 60.035564, longitude: 30.405358,
    phone: '+7 (921) 919-97-96', mapId: 'CPEeyRNL', position: 'center 50%',
  }),
];

export const directions = [
  { slug: 'pricevolosy', image: 'hair', title: 'Волосы', heading: 'Парикмахерский зал', summary: 'Стрижки, окрашивание, укладки и уход за волосами.', details: ['Женские, мужские и детские стрижки', 'Окрашивание, тонирование и осветление', 'Восстановление и профессиональный уход'] },
  { slug: 'pricenogti', image: 'nails', title: 'Маникюр и педикюр', heading: 'Ногтевой сервис', summary: 'Маникюр, педикюр, покрытие и уход за руками и стопами.', details: ['Маникюр с покрытием и без', 'Педикюр и обработка стоп', 'Укрепление, ремонт и дизайн ногтей'] },
  { slug: 'pricekosmetolog', image: 'skin', title: 'Косметология', heading: 'Косметология', summary: 'Чистки, пилинги, массаж и аппаратный уход за лицом.', details: ['Чистка и базовый уход за кожей', 'Массаж лица', 'Аппаратные процедуры'] },
  { slug: 'pricevzglyad', image: 'brows', title: 'Брови и ресницы', label: 'Оформление взгляда', heading: 'Оформление бровей и ресниц', summary: 'Коррекция бровей, окрашивание и ламинирование.', details: ['Коррекция и окрашивание бровей', 'Ламинирование и наращивание ресниц', 'Перманентный макияж'] },
  { slug: 'pricelazer', image: 'epilation', title: 'Эпиляция', label: 'Эпиляция', heading: 'Эпиляция и депиляция', summary: 'Лазерная эпиляция, шугаринг и восковая депиляция.', details: ['Лазерная эпиляция', 'Депиляция сахарной пастой', 'Депиляция воском'] },
  { slug: 'pricemassage', image: 'massage', title: 'Массаж', label: 'Массаж', heading: 'Массаж и уход за телом', summary: 'Ручной и аппаратный массаж, программы ухода за телом.', details: ['Ручной массаж', 'Аппаратный массаж', 'Обёртывания и уход за телом'] },
];

export const stories = [
  { slug: 'blonde', title: 'Мягкий блонд', duration: '0:39' },
  { slug: 'dark', title: 'Тёмное каре', duration: '0:15' },
  { slug: 'pixie', title: 'Стрижка пикси', duration: '0:13' },
  { slug: 'cherry', title: 'Вишнёвый боб', duration: '0:49' },
  { slug: 'honey', title: 'Тёплый оттенок', duration: '0:44' },
  { slug: 'silver', title: 'Серебристая пикси', duration: '0:51' },
  { slug: 'volume', title: 'Объёмное каре', duration: '0:19' },
];

export const gallery = [
  { image: 'look-color', label: 'Тёплый оттенок волос' },
  { image: 'look-cut', label: 'Каре с мягкой укладкой' },
  { image: 'look-nails', label: 'Нюдовый маникюр' },
  { image: 'look-design', label: 'Маникюр с дизайном' },
];

export const legacyPaths = [
  'giftwowforyou', 'page42772517.html', 'politicaperedovicov', 'pravila', 'podrobnee', 'bonus',
  'booktime', 'wowforyou', 'reviewsforyou', 'administrator', 'happybirthday', 'medicine', 'iphone16',
  'dogovorsertificate', 'cashback', 'politicasalon', 'politicawowforyou', 'kunareva', 'malugina',
  'page90759606.html', 'page90759686.html', 'page90759766.html', 'timevoitushko', 'timecharushkina',
  'timemalugina', 'timemurtazalieva', 'page92485806.html', 'page92486576.html', 'page92488066.html',
  'page92488556.html', 'page97434696.html', 'page97435326.html', 'page97436006.html', 'page97436226.html',
  'salehair', 'salemanicure', 'salemassage', 'page115881386.html', 'page115882016.html', 'page115883166.html',
  'page115883936.html', 'page115885196.html', 'page115885356.html', 'page115885776.html', 'page115885966.html',
  'page115886426.html', 'page115886706.html', 'page115886876.html', 'page115887036.html', 'sale', 'manicure',
  'massage', 'haircut', 'salon_spb', 'massage_sale', 'manicur_sale', 'sale_haircut', 'salesandbonus',
  'loyalnost', 'politica', 'franshiza', 'calendar', 'newclients', 'salesclients', 'salesmonths',
  'manicurozon', 'massageozon', 'hairozon', 'newyear', 'vknails', 'vkhair', 'insthair',
  'tvhair', 'tvmanicur', 'tvmassage', 'threadshair',
];

export const legacyRedirects = {
  '/mastera': '/uslugi',
  '/price': '/uslugi',
  '/onlinerezerved': '/zapis',
};

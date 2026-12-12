const TRANSLIT_PRIMARY: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

const TRANSLIT_MODEL: Record<string, string> = {
  ...TRANSLIT_PRIMARY,
  в: 'w',
  с: 'c',
  х: 'x',
  й: 'i',
};

function transliterate(input: string, map: Record<string, string>): string {
  let out = '';
  for (const ch of input) {
    out += map[ch] ?? ch;
  }
  return out;
}

type SlangRule = {
  aliases: string[];
  targets: string[];
};

const SLANG_RULES: SlangRule[] = [
  { aliases: ['банан'], targets: ['cls 55', 'cls 63'] },
  { aliases: ['цлс'], targets: ['cls'] },
  { aliases: ['глс'], targets: ['gls'] },
  { aliases: ['гле'], targets: ['gle'] },
  { aliases: ['кабан'], targets: ['w140', 's600'] },
  { aliases: ['лупатый'], targets: ['w210', 'e55'] },
  { aliases: ['волчок'], targets: ['300e hammer', 'w124'] },
  { aliases: ['гелик', 'гелендваген', 'кубик'], targets: ['g63', 'g65'] },
  { aliases: ['акула'], targets: ['gt63', 'amg gt', 'e34', 'evolution x'] },
  { aliases: ['бумер', 'беха', 'бэха', 'бмв'], targets: ['bmw'] },
  { aliases: ['мерин', 'мерс', 'мерседес', 'амг'], targets: ['mercedes'] },
  { aliases: ['порш', 'порше'], targets: ['porsche'] },
  { aliases: ['ламба', 'ламборгини'], targets: ['lamborghini'] },
  { aliases: ['ферра', 'феррари'], targets: ['ferrari'] },
  { aliases: ['ауди'], targets: ['audi'] },
  { aliases: ['тойота', 'тоёта'], targets: ['toyota'] },
  { aliases: ['ниссан'], targets: ['nissan'] },
  { aliases: ['лексус'], targets: ['lexus'] },
  { aliases: ['бугатти', 'бугати'], targets: ['bugatti'] },
  { aliases: ['чирон', 'широн', 'утюг'], targets: ['chiron'] },
  { aliases: ['вейрон'], targets: ['veyron'] },
  { aliases: ['урус'], targets: ['urus'] },
  { aliases: ['хуракан', 'уракан'], targets: ['huracan'] },
  { aliases: ['авентадор'], targets: ['aventador'] },
  { aliases: ['куллинан', 'каллинан'], targets: ['cullinan'] },
  { aliases: ['роллс', 'ролс', 'ройс'], targets: ['rolls royce'] },
  { aliases: ['фантом'], targets: ['phantom'] },
  { aliases: ['рейндж', 'рендж', 'рэндж', 'ровер'], targets: ['range rover'] },
  { aliases: ['эскалейд'], targets: ['escalade'] },
  { aliases: ['додж'], targets: ['dodge'] },
  { aliases: ['челленджер', 'демон'], targets: ['challenger'] },
  { aliases: ['чарджер', 'хеллкэт'], targets: ['charger'] },
  { aliases: ['вайпер'], targets: ['viper'] },
  { aliases: ['корвет'], targets: ['corvette'] },
  { aliases: ['мустанг'], targets: ['mustang'] },
  { aliases: ['раптор'], targets: ['raptor'] },
  { aliases: ['бронко'], targets: ['bronco'] },
  { aliases: ['форд'], targets: ['ford'] },
  { aliases: ['транзит'], targets: ['transit'] },
  { aliases: ['спринтер'], targets: ['sprinter'] },
  { aliases: ['хантер'], targets: ['уаз 3151'] },
  { aliases: ['уаз', 'уазик'], targets: ['уаз'] },
  { aliases: ['семёрка', 'семерка', 'жига', 'жигули'], targets: ['2107'] },
  { aliases: ['четырка'], targets: ['2114'] },
  { aliases: ['восьмёрка', 'восьмерка', 'зубило'], targets: ['2108'] },
  { aliases: ['копейка'], targets: ['21011'] },
  { aliases: ['приора'], targets: ['приора', '2170'] },
  { aliases: ['веста'], targets: ['веста', '2180'] },
  { aliases: ['нива'], targets: ['нива', '2121'] },
  { aliases: ['ока'], targets: ['ока', '1111'] },
  { aliases: ['волга'], targets: ['газ 24'] },
  { aliases: ['запорожец', 'запор', 'жужик'], targets: ['заз 968'] },
  { aliases: ['матиз'], targets: ['matiz'] },
  { aliases: ['шкода', 'октавия'], targets: ['skoda octavia'] },
  { aliases: ['фольксваген', 'гольф'], targets: ['volkswagen golf'] },
  { aliases: ['крузак', 'крузер', 'сотка', 'двухсотый'], targets: ['land cruiser'] },
  { aliases: ['камри', 'камрюха'], targets: ['camry'] },
  { aliases: ['чайзер', 'чаек'], targets: ['chaser'] },
  { aliases: ['марк', 'марковник', 'самурай'], targets: ['mark ii'] },
  { aliases: ['супра'], targets: ['supra'] },
  { aliases: ['альтеза', 'алтеза'], targets: ['altezza'] },
  { aliases: ['ае86', 'хачироку'], targets: ['ae86'] },
  { aliases: ['слива', 'сильвия'], targets: ['silvia'] },
  { aliases: ['скай', 'скайлик', 'скайлайн'], targets: ['skyline'] },
  { aliases: ['гтр', 'годзилла'], targets: ['gt-r'] },
  { aliases: ['эвик', 'эволюшн'], targets: ['evolution'] },
  { aliases: ['субару', 'субарик', 'импреза', 'вырик'], targets: ['subaru', 'impreza', 'wrx'] },
  { aliases: ['мазда', 'рыкса', 'рх7'], targets: ['mazda', 'rx-7'] },
  { aliases: ['миата'], targets: ['mx-5'] },
  { aliases: ['хонда', 'сивик'], targets: ['honda', 'civic'] },
  { aliases: ['тесла'], targets: ['tesla'] },
  { aliases: ['лисян', 'ли9'], targets: ['lixiang'] },
  { aliases: ['хаммер', 'хамер'], targets: ['hummer'] },
  { aliases: ['делориан', 'бэтмобиль'], targets: ['delorean'] },
  { aliases: ['мак', 'макларен'], targets: ['mclaren'] },
  { aliases: ['кенигсегг', 'кёнигсегг', 'агера', 'джеско'], targets: ['koenigsegg'] },
  { aliases: ['пагани', 'зонда'], targets: ['pagani'] },
  { aliases: ['буса', 'хаябуса'], targets: ['hayabusa'] },
  { aliases: ['дукати'], targets: ['ducati'] },
  { aliases: ['харлей'], targets: ['harley'] },
  { aliases: ['ямаха'], targets: ['yamaha'] },
  { aliases: ['скания'], targets: ['scania'] },
  { aliases: ['вольво'], targets: ['volvo'] },
];

function tokenMatchesHaystack(
  haystack: string,
  haystackCompact: string,
  token: string
): boolean {
  if (haystack.includes(token)) return true;

  const compactToken = token.replace(/[-_\s.]+/g, '');
  if (compactToken && haystackCompact.includes(compactToken)) return true;

  const t1 = transliterate(token, TRANSLIT_PRIMARY).replace(/bmv/g, 'bmw');
  const t2 = transliterate(token, TRANSLIT_MODEL).replace(/bmv/g, 'bmw');

  for (const variant of [t1, t2]) {
    if (!variant) continue;
    if (haystack.includes(variant)) return true;
    const compactVariant = variant.replace(/[-_\s.]+/g, '');
    if (compactVariant && haystackCompact.includes(compactVariant)) return true;
  }

  for (const rule of SLANG_RULES) {
    const matchedAlias = rule.aliases.some((alias) =>
      token.length >= 3 ? alias.includes(token) || token.includes(alias) : alias === token
    );
    if (matchedAlias && rule.targets.some((target) => haystack.includes(target))) {
      return true;
    }
  }

  return false;
}

export function matchesCatalogSearch(haystack: string, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase().replace(/ё/g, 'е');
  if (!q) return true;

  const normalizedHaystack = haystack.toLowerCase().replace(/ё/g, 'е');
  if (normalizedHaystack.includes(q)) return true;

  const haystackCompact = normalizedHaystack.replace(/[-_\s.]+/g, '');
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  return tokens.every((token) =>
    tokenMatchesHaystack(normalizedHaystack, haystackCompact, token)
  );
}

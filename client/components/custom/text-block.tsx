import { DeleteText } from "@/components/custom/delete-text";
import { Sentence } from "@/components/custom/sentence";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { enPOSTag, Segment, useDefault } from "segmentit";

const RU_POS_NAMES = {
  a: "Морфема прилагательного",
  b: "Различающие слова, различающие морфемы",
  c: "Союзы и морфемы",
  d: "Наречие, морфема наречия",
  e: "Восклицательная морфема",
  f: "Азимут, азимутальная морфема",
  i: "Идиома",
  l: "Идиомы",
  m: "Числительная морфема",
  mq: "Кванторы",
  n: "Морфема имени существительного",
  o: "Звукоподражание",
  p: "Предлог",
  q: "Квантификатор, морфема квантификатора",
  r: "Местоимения и морфемы",
  s: "Место слова",
  t: "Временное слово",
  u: "Вспомогательные морфемы",
  v: "Морфемы глагола",
  w: "Пунктуация",
  x: "Неморфемы",
  y: "Тон, интонация, морфема",
  z: "Слово статуса",
  nr: "Имя",
  ns: "Название места",
  nt: "Организация",
  nx: "Символы на иностранном языке",
  nz: "Другие имена собственные",
  h: "Предварительно соединенные ингредиенты",
  k: "Затем следуют ингредиенты",
  un: "Неизвестная часть речи",
  uri: "URL-адрес, адрес электронной почты",
};

interface TextBlockProps {
  id: string;
  ru: string;
  zh: string;
  word: string;
  tags: string[];
}

const URL_DICT_CHINESE =
  "https://www.trainchinese.com/v2/search.php?tcLanguage=ru&searchWord=";
const URL_DICT_RUSSIAN = "https://gramota.ru/poisk?mode=all&query=";

interface WordInfo {
  pos: string;
  word: string;
  link: string;
}

const segmentit = useDefault(new Segment());

function get_idx(sentence: string[], phrase: string): number[] {
  const join_sentence = sentence.join("").toLowerCase();
  const phrase_idx = join_sentence.indexOf(phrase.toLowerCase());

  if (phrase_idx === -1) return [];

  let cur_idx = 0;
  let indices: number[] = [];

  for (let i = 0; i < sentence.length; i++) {
    for (let char of sentence[i]) {
      if (cur_idx >= phrase_idx && cur_idx < phrase_idx + phrase.length) {
        indices.push(i);
      }
      cur_idx++;
    }
  }

  return [...new Set(indices)];
}

async function get_ru_pos(word: string) {
  // const baseURL = "http://localhost:8000";
  const baseURL = "http://fastapi_server:8000";

  const url = new URL("/api/pos/ru", baseURL);
  const query = `word=${word}`;
  url.search = query;

  try {
    const res = await fetch(url.href);
    const { pos } = await res.json();
    return pos;
  } catch (err) {
    console.error("error fetching data:", err);
    throw err;
  }
}

async function get_words_info(
  words: string[],
  words_pos: string[],
  baseURL: string
): Promise<WordInfo[]> {
  const words_info: WordInfo[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];

    let cur_pos = words_pos[i];
    const pos_from_backend = await get_pos(w);
    if (pos_from_backend) {
      cur_pos = pos_from_backend;
    }

    words_info.push({
      pos: cur_pos,
      word: w,
      link: `${baseURL}${w}`,
    });
  }

  return words_info;
}

async function get_pos(word: string) {
  // const baseURL = "http://localhost:8080";
  const baseURL = "http://hono_server:8080";

  const url = new URL("/api/pos", baseURL);
  const params = url.searchParams;

  params.set("word", word);

  try {
    const res = await fetch(url.href);
    const { row } = await res.json();
    if (row[0]) {
      return row[0][0];
    } else {
      return "";
    }
  } catch (err) {
    console.error("error fetching data:", err);
    throw err;
  }
}

export async function TextBlock({
  id,
  ru,
  zh,
  word,
  tags,
}: Readonly<TextBlockProps>) {
  if (!ru && !zh && !word) {
    return <></>;
  }

  const is_word = (token: string): boolean => /\p{L}+/u.test(token);
  const ru_words = ru.match(/[\p{L}]+|[\p{P}]+|\s+/gu) || [];
  const ru_highligth = get_idx(ru_words, word);
  const ru_pos: string[] = [];
  for (let w of ru_words) {
    let pos = w;
    if (is_word(w)) {
      pos = await get_ru_pos(w);
    }
    ru_pos.push(pos);
  }
  const ru_words_info = await get_words_info(
    ru_words,
    ru_pos,
    URL_DICT_RUSSIAN
  );

  const zh_segmentit = segmentit.doSegment(zh);
  const zh_words: string[] = zh_segmentit.map((i) => i.w);
  const zh_pos = zh_segmentit.map(
    (i) => RU_POS_NAMES[enPOSTag(i.p)] || enPOSTag(i.p)
  );
  const zh_highligth = get_idx(zh_words, word);
  const zh_words_info = await get_words_info(
    zh_words,
    zh_pos,
    URL_DICT_CHINESE
  );

  return (
    <div className="flex flex-col gap-2">
      <Sentence sentence={ru_words_info} highlight={ru_highligth} text={true} />
      <Separator />
      <Sentence sentence={zh_words_info} highlight={zh_highligth} text={true} />
      <div className="grid grid-cols-6 px-3 gap-2">
        <div className="col-start-1 col-end-4 flex gap-2">
          {tags.length !== 0
            ? tags.map((item: any, idx: number) => {
                return (
                  <Badge key={idx} variant="secondary">
                    {item}
                  </Badge>
                );
              })
            : null}
        </div>
        <DeleteText id={id} />
      </div>
    </div>
  );
}

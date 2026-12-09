import { SQL } from "bun";
import { Hono } from "hono";
import { cors } from "hono/cors";

const api = new Hono().basePath("/api");

const db = new SQL({
  hostname: "pgsql",
  // hostname: "localhost",
  port: 5432,
  database: "pgsql_db",
  username: "pgsql_user",
  password: "pgsql_pas",
});

function capitalize(word: string) {
  if (!word) return word;
  return word[0].toUpperCase() + word.slice(1).toLowerCase();
}

api.use("*", cors());

api.get("/sentence", async (c) => {
  const word = c.req.query("word");
  const tags = c.req.queries("tags");
  const page_size = parseInt(c.req.query("page_size"));
  const page_number = parseInt(c.req.query("page_number"));
  const is_zh = word ? /[\p{Script=Han}]/u.test(word[0]) : false;

  let sql_word = "";
  if (word) {
    sql_word = `%${word}%`;
  }

  let rows;
  let total_count;
  let sql_tags = null;

  if (tags) {
    sql_tags = '{"' + tags.join('","') + '"}';
    rows = await db`
      select id, ru, zh, tags
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      and (tags && ${sql_tags})
      limit ${page_size} offset ${page_number * page_size}
    `;
    total_count = await db`
      select count(*)
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      and (tags && ${sql_tags})
    `;
  } else {
    rows = await db`
      select id, ru, zh, tags
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      limit ${page_size} offset ${page_number * page_size}
    `;
    total_count = await db`
      select count(*)
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
    `;
  }

  const idx_delete: Number[] = [];
  if (
    !is_zh &&
    rows &&
    word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(" ").length === 1
  ) {
    rows.forEach((item, idx) => {
      const words = item.ru
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
        .toLowerCase()
        .split(" ");
      if (!words.includes(word?.toLowerCase())) {
        idx_delete.push(idx);
      }
    });
  }

  idx_delete.sort((a, b) => b - a);
  for (let i of idx_delete) {
    rows.splice(i, 1);
  }

  const has_more = total_count[0].count > (page_number + 1) * page_size;

  return c.json({ rows, hasMore: has_more });
});

api.post("/sentence", async (c) => {
  const { ru, zh, tags } = await c.req.json();

  const ru_arr = ru.split(/(?<=[.!?])\s*/).filter((s) => s.trim() !== "");
  const zh_arr = zh.split(/(?<=[.!?])\s*/).filter((s) => s.trim() !== "");

  const ru_length = ru_arr.length;
  const zh_length = zh_arr.length;

  if (ru_length != zh_length) {
    c.header("Content-Type", "application/json");
    c.status(400);

    return c.json({
      error: "the number of sentences is not the same",
      len_ru: ru_length,
      len_zh: zh_length,
    });
  }

  if (tags) {
    tags.forEach((word: string, idx: number, arr: string[]) => {
      arr[idx] = capitalize(word);
    });
  }

  const sql_tags = '{"' + tags.join('","') + '"}';

  for (let i = 0; i < ru_length; i++) {
    await db`
      insert into sentence (ru, zh, tags)
      values (${ru_arr[i]}, ${zh_arr[i]}, ${sql_tags})
    `;
  }

  c.status(201);
  return c.text("ok");
});

api.get("/tags", async (c) => {
  const rows = await db`
    select id, name
    from tag
  `;
  return c.json({ rows });
});

api.post("/tags", async (c) => {
  const { tags } = await c.req.json();
  for (let i = 0; i < tags.length; i++) {
    await db`
      insert into tag (name)
      values (initcap(${tags[i]}))
      on conflict (name) do nothing;
    `;
  }

  c.status(200);
  return c.text("ok");
});

api.get("/pos", async (c) => {
  const word = c.req.query("word");
  const row = await db`
    select pos from pos
    where word = ${word} limit 1
  `.values();
  return c.json({ row });
});

api.post("/pos", async (c) => {
  const word = c.req.query("word");
  const pos = c.req.query("pos");

  await db`
    insert into pos (word, pos)
    values (${word}, ${pos})
    on conflict (word) do update
    set pos = excluded.pos
  `;

  c.status(201);
  return c.text("ok");
});

api.get("/stat", async (c) => {
  const word = c.req.query("word");
  const count_sentence = await db`select count(*) from sentence`;
  const count_tags = await db`select count(*) from tag`;
  const [{ count: count_text }] = await db`select count(*) from text`;

  let sql_word = "";
  if (word) {
    sql_word = `%${word}%`;
  } else {
    return c.json({
      count_sentence: count_sentence[0].count,
      count_tags: count_tags[0].count,
      count_text: count_text,
    });
  }

  const data = await db`
    select count(*), tags from sentence
    where (ru ilike ${sql_word} or zh ilike ${sql_word})
    group by id
  `;

  let count = 0;
  const tags_word = [
    ...new Set(
      data
        .filter((i) => i.tags)
        .map((i) => {
          count++;
          return i.tags;
        })
        .flat()
    ),
  ];

  return c.json({
    count_sentence: count_sentence[0].count,
    count_tags: count_tags[0].count,
    count_text: count_text,
    count_sentence_word: count,
    tags_word: tags_word,
  });
});

api.get("/sentence", async (c) => {
  const word = c.req.query("word");
  const tags = c.req.queries("tags");
  const page_size = parseInt(c.req.query("page_size"));
  const page_number = parseInt(c.req.query("page_number"));
  const is_zh = word ? /[\p{Script=Han}]/u.test(word[0]) : false;

  let sql_word = "";
  if (word) {
    sql_word = `%${word}%`;
  }

  let rows;
  let total_count;
  let sql_tags = null;

  if (tags) {
    sql_tags = '{"' + tags.join('","') + '"}';
    rows = await db`
      select id, ru, zh, tags
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      and (tags && ${sql_tags})
      limit ${page_size} offset ${page_number * page_size}
    `;
    total_count = await db`
      select count(*)
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      and (tags && ${sql_tags})
    `;
  } else {
    rows = await db`
      select id, ru, zh, tags
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
      limit ${page_size} offset ${page_number * page_size}
    `;
    total_count = await db`
      select count(*)
      from sentence
      where (ru ilike ${sql_word} or zh ilike ${sql_word})
    `;
  }

  const idx_delete: Number[] = [];
  if (
    !is_zh &&
    rows &&
    word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(" ").length === 1
  ) {
    rows.forEach((item, idx) => {
      const words = item.ru
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
        .toLowerCase()
        .split(" ");
      if (!words.includes(word?.toLowerCase())) {
        idx_delete.push(idx);
      }
    });
  }

  idx_delete.sort((a, b) => b - a);
  for (let i of idx_delete) {
    rows.splice(i, 1);
  }

  const has_more = total_count[0].count > (page_number + 1) * page_size;

  return c.json({ rows, hasMore: has_more });
});

api.post("/text", async (c) => {
  const { ru, zh, tags } = await c.req.json();

  const ru_arr = ru.split(/(?<=[.!?])\s*/).filter((s) => s.trim() !== "");
  const zh_arr = zh.split(/(?<=[.!?])\s*/).filter((s) => s.trim() !== "");

  const ru_length = ru_arr.length;
  const zh_length = zh_arr.length;

  if (ru_length != zh_length) {
    c.header("Content-Type", "application/json");
    c.status(400);

    return c.json({
      error: "the number of sentences is not the same",
      len_ru: ru_length,
      len_zh: zh_length,
    });
  }

  if (tags) {
    tags.forEach((word: string, idx: number, arr: string[]) => {
      arr[idx] = capitalize(word);
    });
  }

  const sql_tags = '{"' + tags.join('","') + '"}';
  const sentence_ids: string[] = [];

  db.begin(async (tx) => {
    for (let i = 0; i < ru_length; i++) {
      const [{ id }] = await tx`
        insert into sentence (ru, zh, tags)
        values (${ru_arr[i]}, ${zh_arr[i]}, ${sql_tags})
        returning id
      `;
      sentence_ids.push(id);
    }

    for (let i = 0; i < tags.length; i++) {
      await tx`
        insert into tag (name)
        values (${tags[i]})
        on conflict (name) do nothing;
      `;
    }

    const sql_ids = '{"' + sentence_ids.join('","') + '"}';
    await tx`
      insert into text (sentence_id, tags)
      values (${sql_ids}, ${sql_tags})
    `;
  });

  c.status(201);
  return c.text("ok");
});

api.get("/text", async (c) => {
  const word = c.req.query("word");
  const tags = c.req.queries("tags");
  const page_size = parseInt(c.req.query("page_size")) || 100;
  const page_number = parseInt(c.req.query("page_number")) || 0;

  const sql_tags = tags ? '{"' + tags.join('","') + '"}' : "";

  let sql_word = "%%";
  if (word) {
    sql_word = `%${word}%`;
  }

  let texts = {};
  if (tags) {
    texts = await db`
      with aggregated_texts as (
        with normalized_texts AS (
          select id, unnest(sentence_id) as sentence_id, tags
          from text
          where tags && ${sql_tags}
        )
        select
          nt.id,
          string_agg(s.ru, ' ') as ru_text,
          string_agg(s.zh, ' ') as zh_text,
          max(nt.tags) as tags
        from normalized_texts nt
        join sentence s on nt.sentence_id::integer = s.id
        group by nt.id
      )
      select
        id, ru_text, zh_text, tags, count(*) over() as total_count
      from aggregated_texts
      where (ru_text ilike ${sql_word} or zh_text ilike ${sql_word})
      limit ${page_size} offset ${page_number * page_size}
    `;
  } else {
    texts = await db`
      with aggregated_texts as (
        with normalized_texts AS (
          select id, unnest(sentence_id) as sentence_id, tags
          from text
        )
        select
          nt.id,
          string_agg(s.ru, ' ') as ru_text,
          string_agg(s.zh, ' ') as zh_text,
          max(nt.tags) as tags
        from normalized_texts nt
        join sentence s on nt.sentence_id::integer = s.id
        group by nt.id
      )
      select
        id, ru_text, zh_text, tags, count(*) over() as total_count
      from aggregated_texts
      where (ru_text ilike ${sql_word} or zh_text ilike ${sql_word})
      limit ${page_size} offset ${page_number * page_size}
    `;
  }
  const total_count = texts.length > 0 ? texts[0].total_count : 0;

  const has_more = total_count > (page_number + 1) * page_size;

  return c.json({ texts, has_more });
});

api.delete("/text", async (c) => {
  const id = parseInt(c.req.query("id"));
  if (!id) {
    c.status(400);
    return c.text("where is id?");
  }

  db.begin(async (tx) => {
    const [{ sentence_id }] = await tx`
      select sentence_id
      from text
      where id = ${id}
    `;

    const ids = sentence_id.map(Number);
    await tx`
      delete from text
      where id = ${id}
    `;
    await tx`
      delete from sentence
      where id in ${db(ids)}
    `;
  });

  return c.text("ok");
});
export default {
  host: "0.0.0.0",
  port: 8080,
  fetch: api.fetch,
};

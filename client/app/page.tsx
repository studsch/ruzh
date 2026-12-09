import { AddText } from "@/components/custom/add-text";
import { PaginationComponent } from "@/components/custom/pagination-component";
import { Search } from "@/components/custom/search";
import { SentenceBlock } from "@/components/custom/sentence-block";
import { Stat } from "@/components/custom/stat";
import { Tags } from "@/components/custom/tags";
import { Separator } from "@/components/ui/separator";

interface SearchParamsProps {
    searchParams?: Promise<{
        page?: string;
        query?: string;
        tags?: string[];
    }>;
}

// const baseURL = "http://localhost:8080";
const baseURL = "http://hono_server:8080";

function replace_zh_punctuation(zh: string) {
    let result = "";
    for (const char of zh) {
        if (char === ".") result += "。";
        else if (char === "?") result += "？";
        else if (char === "!") result += "！";
        else result += char;
    }
    return result;
}

async function get_sentence(
    query: string,
    currentPage: number,
    tags: string[]
) {
    const PAGE_SIZE = 10;
    const url = new URL("/api/sentence", baseURL);
    const params = url.searchParams;

    params.set("page_size", PAGE_SIZE.toString());
    params.set("page_number", `${currentPage - 1}`);
    params.set("word", query);

    if (!Array.isArray(tags)) {
        tags = [tags];
    }
    if (tags) {
        for (let i = 0; i < tags.length; i++) {
            params.append("tags", tags[i]);
        }
    }

    try {
        const res = await fetch(url.href);
        const data = await res.json();
        return data;
    } catch (err) {
        console.error("error fetching data:", err);
        throw err;
    }
}

async function get_all_tags() {
    const url = new URL("/api/tags", baseURL);

    try {
        const res = await fetch(url.href);
        const data = await res.json();
        return data;
    } catch (err) {
        console.error("error fetching data:", err);
        throw err;
    }
}

async function get_stat(word: string) {
    const url = new URL("/api/stat", baseURL);
    const params = url.searchParams;
    params.set("word", word);

    try {
        const res = await fetch(url.href);
        const data = await res.json();
        return data;
    } catch (err) {
        console.error("error fetching data:", err);
        throw err;
    }
}

export default async function Home({ searchParams }: SearchParamsProps) {
    const search = await searchParams;
    const query = search?.query ?? "";
    const currentPage = Number(search?.page) || 1;
    const tags = search?.tags ?? [];

    const { rows, hasMore } = await get_sentence(query, currentPage, tags);
    const all_tags = await get_all_tags();
    const data = await get_stat(query);

    for (let i = 0; i < rows.length; i++) {
        rows[i].zh = replace_zh_punctuation(rows[i].zh);
    }

    return (
        <div className="container mx-auto max-w-5xl ">
            <div className="flex flex-col gap-2 my-8">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                    <div className="flex w-full gap-2">
                        <Search />
                        <Stat
                            count_sentence={data.count_sentence}
                            count_tags={data.count_tags}
                            count_text={data.count_text}
                            count_sentence_word={data.count_sentence_word}
                            tags_word={data.tags_word}
                        />
                    </div>

                    <div className="w-full sm:w-auto flex flex-row items-center gap-2">
                        <AddText />
                        <Tags tags={all_tags.rows} />
                    </div>
                </div>
                {rows.length === 0 && query !== "" ? (
                    <p className="px-3">К сожалению, с этим словом предложений нет</p>
                ) : null}
                {rows.length !== 0
                    ? rows.map((item: any, idx: number) => {
                        return (
                            <div key={item.id} className="flex flex-col gap-2">
                                <SentenceBlock ru={item.ru} zh={item.zh} word={query} />
                                {idx < rows.length - 1 ? <Separator /> : null}
                            </div>
                        );
                    })
                    : null}
                <PaginationComponent hasMore={hasMore} />
            </div>
        </div>
    );
}

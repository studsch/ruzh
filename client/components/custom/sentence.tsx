"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { DialogClose } from "@radix-ui/react-dialog";
import { BookA, Pencil, Save } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface WordInfo {
  pos: string;
  word: string;
  link: string;
}

interface SentenceProps {
  sentence: WordInfo[];
  highlight: number[];
  text?: boolean;
}

async function set_pos(word: string, pos: string) {
  const baseURL = "http://localhost:8080";
  const url = new URL("/api/pos", baseURL);
  const params = url.searchParams;

  params.set("word", word);
  params.set("pos", pos);

  try {
    const res = await fetch(url.href, { method: "POST" });
    const data = await res.text();
    if (data === "ok") {
      toast.success("Часть речи успешно изменена", {
        description: `Новая часть речи для '${word}': ${pos}`,
      });

      setTimeout(function () {
        window.location.reload();
      }, 2000);
    } else {
      toast.error("Не удалось изменить часть речи");
    }
  } catch (err) {
    console.error("error fetching data:", err);
    toast.error("Не удалось изменить часть речи", {
      description: `Ошибка: ${err}`,
    });
    throw err;
  }
}

function Info({ pos, word, link }: WordInfo) {
  const inputRef = useRef(null);
  return (
    <div className="">
      <h4 className="text-base font-bold">{word}</h4>
      <div className="flex items-center pt-1 gap-2">
        <p className="text-sm">{pos}</p>
        <Dialog modal={true}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer h-6"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Изменить часть речи</DialogTitle>
              <DialogDescription>
                Часть речи для{" "}
                <span className="bg-primary text-primary-foreground rounded-xs">
                  {word}
                </span>{" "}
                будет изменена для этого предложения
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center space-x-2">
              <div className="grid flex-1 gap-2">
                <Label htmlFor="link" className="sr-only">
                  Изменить
                </Label>
                <Input id="link" defaultValue={pos} ref={inputRef} />
              </div>
              <DialogClose asChild>
                <Button
                  type="submit"
                  size="sm"
                  className="cursor-pointer px-3"
                  onClick={() => set_pos(word, inputRef.current.value)}
                >
                  <span className="sr-only">Изменить</span>
                  <Save />
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Link
        href={link}
        passHref={true}
        target="_blank"
        className="flex items-center gap-1 pt-1 hover:underline decoration-1"
      >
        <p className="text-sm">Ссылка на словарь</p>
        <BookA className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function Sentence({
  sentence,
  highlight,
  text,
}: Readonly<SentenceProps>) {
  const is_word = (token: string): boolean => /\p{L}+/u.test(token);

  return (
    <div className={`${text ? "" : "w-1/2"} px-3 gap-0`}>
      {sentence.map((word_info, i) => {
        const is_highlighted = highlight.includes(i);
        const is_first = is_highlighted && !highlight.includes(i - 1);
        const is_last = is_highlighted && !highlight.includes(i + 1);

        return (
          <span key={i} className="whitespace-pre-wrap">
            {is_word(word_info.word) ? (
              <HoverCard>
                <HoverCardTrigger asChild>
                  <span
                    className={`cursor-pointer hover:underline decoration-2 decoration-sky-500/30
                      ${is_highlighted ? "bg-sky-500/20" : ""}
                      ${is_first ? "rounded-l-xs" : ""}
                      ${is_last ? "rounded-r-xs" : ""}
                      ${
                        is_highlighted && !is_first && !is_last
                          ? "rounded-none"
                          : ""
                      }
                    `}
                  >
                    {word_info.word}
                  </span>
                </HoverCardTrigger>
                <HoverCardContent className="w-full">
                  <Info
                    pos={word_info.pos}
                    word={word_info.word}
                    link={word_info.link}
                  />
                </HoverCardContent>
              </HoverCard>
            ) : (
              <span
                className={`
                  ${is_highlighted ? "bg-sky-500/20" : ""}
                  ${is_first ? "rounded-l-xs" : ""}
                  ${is_last ? "rounded-r-xs" : ""}
                  ${
                    is_highlighted && !is_first && !is_last
                      ? "rounded-none"
                      : ""
                  }
                `}
              >
                {word_info.word}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

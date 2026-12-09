"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  ru: z.string().min(2, {
    message: "В поле должно быть хотя бы 2 символа",
  }),
  zh: z.string().min(2, {
    message: "В поле должно быть хотя бы 2 символа",
  }),
  tags: z.string().min(2, {
    message: "В поле должно быть хотя бы 2 символа",
  }),
});

function replace_zh_punctuation(zh: string) {
  let result = "";
  for (const char of zh) {
    if (char === "。") result += ".";
    else if (char === "？") result += "?";
    else if (char === "！") result += "!";
    else result += char;
  }
  return result;
}

export function AddText() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ru: "",
      zh: "",
      tags: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const baseURL = "http://localhost:8080";
    const url_text = new URL("/api/text", baseURL);
    const tags = values.tags.replace(/\s+/g, "").split(",");
    const new_zh = replace_zh_punctuation(values.zh);

    try {
      const res = await fetch(url_text.href, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ru: values.ru,
          zh: new_zh,
          tags: tags,
        }),
      });
      const data = await res.text();
      if (data === "ok") {
        function capitalize(word: string) {
          if (!word) return word;
          return word[0].toUpperCase() + word.slice(1).toLowerCase();
        }
        if (tags) {
          tags.forEach((word: string, idx: number, arr: string[]) => {
            arr[idx] = capitalize(word);
          });
        }

        toast.success("Текст успешно добавлен", {
          description: `Текст относится к тегам: ${tags.join(", ")}`,
        });

        setTimeout(function () {
          window.location.reload();
        }, 2000);
      } else {
        const data_json = JSON.parse(data);
        if (
          data_json.error &&
          data_json.error === "the number of sentences is not the same"
        ) {
          toast.error("Не удалось добавить текст", {
            description: `количество предложений не одинаковое\n(ru: ${data_json.len_ru}, zh: ${data_json.len_zh})`,
          });
        } else {
          toast.error("Не удалось добавить текст", {
            description: `Ошибка на сервере`,
          });
        }
      }
    } catch (err) {
      console.error("error fetching data:", err);
      toast.error("Не удалось добавить текст", {
        description: `Ошибка: ${err}`,
      });
      throw err;
    }
  }

  return (
    <Dialog modal={true}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          Добавить текст
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Добавить новый текст</DialogTitle>
          <DialogDescription>
            Не стоит забывать, что количество предложений в текстах должно быть
            одинаковым
          </DialogDescription>
        </DialogHeader>
        <div className="">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="ru"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Текст на русском языке</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Привет мир!" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="zh"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Текст на китайском языке</FormLabel>
                    <FormControl>
                      <Textarea placeholder="你好世界！" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Тег</FormLabel>
                    <FormControl>
                      <Input placeholder="история, новости" {...field} />
                    </FormControl>
                    <FormDescription>
                      Вы можете добавить несколько тегов для текста, просто
                      пишите их через запятую
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" className="cursor-pointer">
                  Сохранить
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

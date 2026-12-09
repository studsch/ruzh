"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteTextProps {
  id: string;
}

async function delete_text(id: string) {
  const baseURL = "http://localhost:8080";
  const url_text = new URL("/api/text", baseURL);
  const params = url_text.searchParams;

  params.set("id", id);

  try {
    const res = await fetch(url_text.href, {
      method: "DELETE",
    });
    const data = await res.text();
    if (data === "ok") {
      toast.success("Текст успешно удален");

      setTimeout(function () {
        window.location.reload();
      }, 2000);
    } else {
      toast.error("Не удалось удалить текст", {
        description: `Ошибка на сервере`,
      });
    }
  } catch (err) {
    console.error("error fetching data:", err);
    toast.error("Не удалось удалить текст", {
      description: `Ошибка: ${err}`,
    });
    throw err;
  }
}

export function DeleteText({ id }: Readonly<DeleteTextProps>) {
  return (
    <Button
      className="col-end-7 cursor-pointer"
      variant="destructive"
      onClick={() => delete_text(id)}
    >
      Удалить
      <Trash2 />
    </Button>
  );
}

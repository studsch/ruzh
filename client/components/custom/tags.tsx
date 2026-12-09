"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface ITag {
  id: string;
  name: string;
}

interface TagsProps {
  tags: ITag[];
}

export function Tags({ tags }: Readonly<TagsProps>) {
  if (!tags) {
    return <></>;
  }

  const pathname = usePathname();
  const { replace } = useRouter();
  const search_params = useSearchParams();
  let selected_tags = search_params.getAll("tags");

  const set_tag = (tag_name: string) => {
    if (selected_tags.includes(tag_name)) {
      selected_tags = selected_tags.filter((i) => i !== tag_name);
    } else {
      selected_tags.push(tag_name);
    }

    const params = new URLSearchParams(search_params);
    params.delete("tags");
    for (let i = 0; i < selected_tags.length; i++) {
      params.append("tags", selected_tags[i]);
    }

    replace(`${pathname}?${params.toString()}`);
  };

  const delete_tags = () => {
    const params = new URLSearchParams(search_params);
    params.delete("tags");
    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          Выбрать теги
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel className="flex justify-center">
          Теги
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {tags.map((item: ITag) => {
          return (
            <DropdownMenuCheckboxItem
              key={item.id}
              checked={selected_tags.includes(item.name)}
              onCheckedChange={() => set_tag(item.name)}
            >
              {item.name}
            </DropdownMenuCheckboxItem>
          );
        })}
        {selected_tags.length > 0 && (
          <div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => delete_tags()}
            >
              Очистить
            </DropdownMenuItem>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Info } from "lucide-react";

interface StatProps {
  count_sentence: string;
  count_tags: string;
  count_text: string;
  count_sentence_word?: number;
  tags_word?: string[];
}

export function Stat({
  count_sentence,
  count_tags,
  count_text,
  count_sentence_word,
  tags_word,
}: Readonly<StatProps>) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="icon" className="cursor-pointer">
          <Info />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-fit">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Статистика</h4>
          </div>
          <div className="grid gap-2">
            {count_sentence ? (
              <div className="grid grid-cols-3 gap-2">
                <Label className="col-span-2">Предложений</Label>
                <Badge className="h-6">{count_sentence}</Badge>
              </div>
            ) : null}
            {count_text ? (
              <div className="grid grid-cols-3 gap-2">
                <Label className="col-span-2">Текстов</Label>
                <Badge className="h-6">{count_text}</Badge>
              </div>
            ) : null}
            {count_tags ? (
              <div className="grid grid-cols-3 gap-2">
                <Label className="col-span-2">Тегов</Label>
                <Badge className="h-6">{count_tags}</Badge>
              </div>
            ) : null}
            {count_sentence_word ? (
              <>
                <Separator />
                <div className="grid grid-cols-3 gap-2">
                  <Label className="col-span-2">Предложений со словом</Label>
                  <Badge className="h-6">{count_sentence_word}</Badge>
                </div>
              </>
            ) : null}
            {tags_word?.length ? (
              <div className="grid grid-cols-3 gap-2 items-start">
                <Label className="col-span-2">Теги со словом</Label>
                <div className="flex flex-col gap-2">
                  {tags_word.map((name, idx) => (
                    <Badge key={idx} className="h-6">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

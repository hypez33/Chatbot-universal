"use client";

import { Brain, BriefcaseBusiness, Hospital, LifeBuoy } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { type BotSummary } from "@/types/chat";

const iconMap = {
  default: Brain,
  praxis: Hospital,
  autohaus: BriefcaseBusiness,
  support: LifeBuoy,
};

function getBotIcon(bot: BotSummary) {
  if (bot.key.includes("praxis")) return iconMap.praxis;
  if (bot.key.includes("autohaus")) return iconMap.autohaus;
  if (bot.key.includes("support")) return iconMap.support;
  return iconMap.default;
}

type ChatBotSelectorProps = {
  bots: BotSummary[];
  selectedBotKey: string;
  onSelect: (value: string) => void;
};

export function ChatBotSelector({
  bots,
  selectedBotKey,
  onSelect,
}: ChatBotSelectorProps) {
  return (
    <div className="border-b border-border/40 p-3">
      <Select value={selectedBotKey} onValueChange={onSelect}>
        <SelectTrigger className="h-auto border-none bg-transparent px-2 py-4 text-left text-lg font-medium shadow-none hover:bg-transparent focus:ring-0">
          <SelectValue placeholder="Assistent wählen" />
        </SelectTrigger>
        <SelectContent className="border-border/40 bg-background/90 backdrop-blur-xl">
          {bots.map((bot) => {
            const Icon = getBotIcon(bot);
            return (
              <SelectItem
                key={bot.key}
                value={bot.key}
                className="cursor-pointer focus:bg-primary/10"
              >
                <div className="flex items-center gap-3 py-1">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br",
                      bot.theme.gradientFrom,
                      bot.theme.gradientTo,
                    )}
                  >
                    <Icon className="h-4 w-4 text-foreground/80" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-medium">{bot.name}</span>
                    <span className="text-[10px] text-muted-foreground">{bot.description}</span>
                  </div>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

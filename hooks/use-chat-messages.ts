import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  name?: string;
  avatar?: string;
  meta?: string;
  checklist?: boolean;
};

function formatTime(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function useChatMessages() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!supabase) {
        return;
      }

      let query = supabase
        .from("wa_messages")
        .select("id,content,direction,created_at,org_id")
        .order("created_at", { ascending: true })
        .limit(12);

      const orgId = process.env.EXPO_PUBLIC_ORG_ID;
      if (orgId) {
        query = query.eq("org_id", orgId);
      }

      const { data, error } = await query;
      if (error || !data) {
        return;
      }

      const mapped = data
        .filter((message: any) => message.content)
        .map((message: any) => {
          const role = message.direction === "inbound" ? "user" : "assistant";
          return {
            id: message.id,
            role,
            text: message.content,
            name: role === "assistant" ? "Business Assistant" : undefined,
            meta: role === "user" ? formatTime(message.created_at) : undefined,
          } as ChatMessage;
        });

      setMessages(mapped);
    };

    fetchMessages();
  }, []);

  return { messages };
}

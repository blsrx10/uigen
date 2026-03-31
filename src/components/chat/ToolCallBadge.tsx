"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolInvocation {
  toolCallId: string;
  toolName: "str_replace_editor" | "file_manager" | string;
  state: "pending" | "result" | string;
  result?: any;
  args?: {
    // str_replace_editor args
    command?: "view" | "create" | "str_replace" | "insert";
    path?: string;
    file_text?: string;
    old_str?: string;
    new_str?: string;
    insert_line?: number;

    // file_manager args
    new_path?: string;
  };
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

function getFileName(path?: string): string {
  if (!path) return "file";
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  const parts = normalized.split("/");
  return parts[parts.length - 1] || "file";
}

function generateDescription(toolInvocation: ToolInvocation): { emoji: string; text: string } {
  const { toolName, args, state } = toolInvocation;
  const fileName = getFileName(args?.path);
  const newFileName = getFileName(args?.new_path);

  // Handle loading states
  if (state !== "result") {
    if (toolName === "str_replace_editor") {
      const command = args?.command;
      switch (command) {
        case "create":
          return { emoji: "📝", text: `Creating ${fileName}...` };
        case "str_replace":
          return { emoji: "✏️", text: `Updating ${fileName}...` };
        case "view":
          return { emoji: "👁️", text: `Reading ${fileName}...` };
        case "insert":
          return { emoji: "➕", text: `Adding to ${fileName}...` };
        default:
          return { emoji: "⚙️", text: `Processing ${fileName}...` };
      }
    } else if (toolName === "file_manager") {
      const command = args?.command;
      switch (command) {
        case "rename":
          return { emoji: "📝", text: `Renaming ${fileName}...` };
        case "delete":
          return { emoji: "🗑️", text: `Deleting ${fileName}...` };
        default:
          return { emoji: "📁", text: `Managing ${fileName}...` };
      }
    }
    return { emoji: "⚙️", text: "Processing..." };
  }

  // Handle completed states
  if (toolName === "str_replace_editor") {
    const command = args?.command;
    switch (command) {
      case "create":
        return { emoji: "📝", text: `Created ${fileName}` };
      case "str_replace":
        return { emoji: "✏️", text: `Updated ${fileName}` };
      case "view":
        return { emoji: "👁️", text: `Viewed ${fileName}` };
      case "insert":
        return { emoji: "➕", text: `Added content to ${fileName}` };
      default:
        return { emoji: "✅", text: `Modified ${fileName}` };
    }
  } else if (toolName === "file_manager") {
    const command = args?.command;
    switch (command) {
      case "rename":
        return { emoji: "📝", text: `Renamed ${fileName} to ${newFileName}` };
      case "delete":
        return { emoji: "🗑️", text: `Deleted ${fileName}` };
      default:
        return { emoji: "📁", text: `Updated ${fileName}` };
    }
  }

  // Fallback for unknown tools
  return { emoji: "✅", text: toolName };
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const { emoji, text } = generateDescription(toolInvocation);
  const isLoading = toolInvocation.state !== "result" || !toolInvocation.result;

  return (
    <div className={cn(
      "inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg text-xs border",
      isLoading
        ? "bg-blue-50/50 border-blue-200 text-blue-700"
        : "bg-neutral-50 border-neutral-200 text-neutral-700"
    )}>
      {isLoading ? (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      ) : (
        <span className="text-xs leading-none">{emoji}</span>
      )}
      <span className="font-medium">{text}</span>
    </div>
  );
}
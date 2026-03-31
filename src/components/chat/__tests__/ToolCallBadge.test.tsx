import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

describe("ToolCallBadge", () => {
  describe("str_replace_editor tool", () => {
    describe("create command", () => {
      it("renders loading state for create command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "pending",
          args: {
            command: "create" as const,
            path: "/components/Button.jsx",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Creating Button.jsx...")).toBeDefined();
        const container = screen.getByText("Creating Button.jsx...").closest("div");
        expect(container?.className).toContain("bg-blue-50/50");
        expect(container?.className).toContain("border-blue-200");
        expect(container?.className).toContain("text-blue-700");
      });

      it("renders completed state for create command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "result",
          result: "Success",
          args: {
            command: "create" as const,
            path: "/components/Button.jsx",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Created Button.jsx")).toBeDefined();
        expect(screen.getByText("📝")).toBeDefined();
        const container = screen.getByText("Created Button.jsx").closest("div");
        expect(container?.className).toContain("bg-neutral-50");
        expect(container?.className).toContain("border-neutral-200");
      });
    });

    describe("str_replace command", () => {
      it("renders loading state for str_replace command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "pending",
          args: {
            command: "str_replace" as const,
            path: "/App.jsx",
            old_str: "old text",
            new_str: "new text",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Updating App.jsx...")).toBeDefined();
      });

      it("renders completed state for str_replace command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "result",
          result: "Success",
          args: {
            command: "str_replace" as const,
            path: "/App.jsx",
            old_str: "old text",
            new_str: "new text",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Updated App.jsx")).toBeDefined();
        expect(screen.getByText("✏️")).toBeDefined();
      });
    });

    describe("view command", () => {
      it("renders loading state for view command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "pending",
          args: {
            command: "view" as const,
            path: "/package.json",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Reading package.json...")).toBeDefined();
      });

      it("renders completed state for view command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "result",
          result: "File contents",
          args: {
            command: "view" as const,
            path: "/package.json",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Viewed package.json")).toBeDefined();
        expect(screen.getByText("👁️")).toBeDefined();
      });
    });

    describe("insert command", () => {
      it("renders loading state for insert command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "pending",
          args: {
            command: "insert" as const,
            path: "/src/utils.js",
            insert_line: 10,
            new_str: "console.log('debug');",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Adding to utils.js...")).toBeDefined();
      });

      it("renders completed state for insert command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "str_replace_editor",
          state: "result",
          result: "Success",
          args: {
            command: "insert" as const,
            path: "/src/utils.js",
            insert_line: 10,
            new_str: "console.log('debug');",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Added content to utils.js")).toBeDefined();
        expect(screen.getByText("➕")).toBeDefined();
      });
    });
  });

  describe("file_manager tool", () => {
    describe("rename command", () => {
      it("renders loading state for rename command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "file_manager",
          state: "pending",
          args: {
            command: "rename" as const,
            path: "/old-file.js",
            new_path: "/new-file.js",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Renaming old-file.js...")).toBeDefined();
      });

      it("renders completed state for rename command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "file_manager",
          state: "result",
          result: "Success",
          args: {
            command: "rename" as const,
            path: "/old-file.js",
            new_path: "/new-file.js",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Renamed old-file.js to new-file.js")).toBeDefined();
        expect(screen.getByText("📝")).toBeDefined();
      });
    });

    describe("delete command", () => {
      it("renders loading state for delete command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "file_manager",
          state: "pending",
          args: {
            command: "delete" as const,
            path: "/temp-file.js",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Deleting temp-file.js...")).toBeDefined();
      });

      it("renders completed state for delete command", () => {
        const toolInvocation = {
          toolCallId: "test-id",
          toolName: "file_manager",
          state: "result",
          result: "Success",
          args: {
            command: "delete" as const,
            path: "/temp-file.js",
          },
        };

        render(<ToolCallBadge toolInvocation={toolInvocation} />);

        expect(screen.getByText("Deleted temp-file.js")).toBeDefined();
        expect(screen.getByText("🗑️")).toBeDefined();
      });
    });
  });

  describe("edge cases", () => {
    it("handles missing path gracefully", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "create" as const,
          // path is missing
        },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("Created file")).toBeDefined();
    });

    it("handles missing args gracefully", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        // args is missing
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("Modified file")).toBeDefined();
    });

    it("handles unknown commands gracefully", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "unknown_command" as any,
          path: "/test.js",
        },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("Modified test.js")).toBeDefined();
      expect(screen.getByText("✅")).toBeDefined();
    });

    it("handles unknown tool names gracefully", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "unknown_tool",
        state: "result",
        result: "Success",
        args: {
          path: "/test.js",
        },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("unknown_tool")).toBeDefined();
      expect(screen.getByText("✅")).toBeDefined();
    });

    it("extracts filename correctly from nested paths", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "create" as const,
          path: "/src/components/ui/Button.tsx",
        },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("Created Button.tsx")).toBeDefined();
    });

    it("handles paths without leading slash", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "create" as const,
          path: "components/Button.tsx",
        },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      expect(screen.getByText("Created Button.tsx")).toBeDefined();
    });
  });

  describe("styling", () => {
    it("applies loading styling correctly", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "pending",
        args: { command: "create" as const, path: "/test.js" },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      const container = screen.getByText("Creating test.js...").closest("div");
      expect(container?.className).toContain("inline-flex");
      expect(container?.className).toContain("items-center");
      expect(container?.className).toContain("gap-2");
      expect(container?.className).toContain("mt-2");
      expect(container?.className).toContain("px-3");
      expect(container?.className).toContain("py-1.5");
      expect(container?.className).toContain("rounded-lg");
      expect(container?.className).toContain("text-xs");
      expect(container?.className).toContain("border");
    });

    it("applies completed styling correctly", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create" as const, path: "/test.js" },
      };

      render(<ToolCallBadge toolInvocation={toolInvocation} />);

      const container = screen.getByText("Created test.js").closest("div");
      expect(container?.className).toContain("bg-neutral-50");
      expect(container?.className).toContain("border-neutral-200");
      expect(container?.className).toContain("text-neutral-700");
    });

    it("displays loading spinner for pending states", () => {
      const toolInvocation = {
        toolCallId: "test-id",
        toolName: "str_replace_editor",
        state: "pending",
        args: { command: "create" as const, path: "/test.js" },
      };

      const { container } = render(<ToolCallBadge toolInvocation={toolInvocation} />);

      // Find the spinner by looking for the SVG with animate-spin class
      const spinner = container.querySelector('svg.animate-spin');
      expect(spinner).toBeDefined();

      // Check that it's the Loader2 icon with the right classes
      expect(spinner?.getAttribute('class')).toContain('animate-spin');
      expect(spinner?.getAttribute('class')).toContain('text-blue-600');
    });
  });
});
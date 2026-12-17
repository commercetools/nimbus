import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { downloadText } from "./download-text";

/**
 * The state of the temporary anchor at the moment it is clicked.
 */
type ClickedAnchor = {
  element: HTMLAnchorElement;
  download: string;
  href: string | null;
  isConnected: boolean;
};

describe("downloadText", () => {
  // JSDOM has no object URLs; keep the originals to restore them.
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  let createObjectURL: ReturnType<typeof vi.fn<(object: Blob) => string>>;
  let revokeObjectURL: ReturnType<typeof vi.fn<(url: string) => void>>;
  let clicked: ClickedAnchor[];

  beforeEach(() => {
    createObjectURL = vi.fn(() => "blob:code-block-test");
    revokeObjectURL = vi.fn();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    clicked = [];
    // Records the anchor instead of navigating, which JSDOM does not support.
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicked.push({
        element: this,
        download: this.download,
        href: this.getAttribute("href"),
        isConnected: this.isConnected,
      });
    });
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("clicks an anchor in the document with the file name and object URL", () => {
    downloadText("name: nimbus", "config.yaml", "text/yaml");

    expect(clicked).toHaveLength(1);
    expect(clicked[0].download).toBe("config.yaml");
    expect(clicked[0].element).toHaveAttribute("download", "config.yaml");
    expect(clicked[0].href).toBe("blob:code-block-test");
    expect(clicked[0].isConnected).toBe(true);
  });

  it("creates the object URL from a Blob with the text and MIME type", async () => {
    downloadText('{"a":1}', "data.json", "application/json");

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/json");
    expect(await blob.text()).toBe('{"a":1}');
  });

  it("removes the anchor from the document", () => {
    downloadText("a", "a.txt", "text/plain");

    expect(clicked[0].element.isConnected).toBe(false);
    expect(document.querySelector("a[download]")).toBeNull();
  });

  it("revokes the object URL after the click, in a later task", () => {
    vi.useFakeTimers();

    downloadText("a", "a.txt", "text/plain");

    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.runAllTimers();

    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:code-block-test");
  });
});

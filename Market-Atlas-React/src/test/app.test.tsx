import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import App from "@/App";

describe("App", () => {
  it("renders the workspace without crashing", () => {
    const { container } = render(<App />);
    expect(container.firstChild).not.toBeNull();
  });
});

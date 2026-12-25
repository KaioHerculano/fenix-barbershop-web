import { render } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

describe("UI Primitives ref forwarding", () => {
  it("forwards ref on Input and Button for React Hook Form and Radix compatibility", () => {
    const inputRef = createRef<HTMLInputElement>();
    const buttonRef = createRef<HTMLButtonElement>();

    render(
      <div>
        <Input ref={inputRef} aria-label="E-mail" />
        <Button ref={buttonRef}>Enviar</Button>
      </div>,
    );

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(buttonRef.current).toBeInstanceOf(HTMLButtonElement);
  });
});

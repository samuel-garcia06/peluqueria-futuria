import { describe, expect, it } from "vitest";
import { fotoDeCategoria } from "./foto-categoria";

describe("fotoDeCategoria", () => {
  it("reconoce las categorías de la carta aunque cambien de nombre", () => {
    expect(fotoDeCategoria("Corte")).toBe("corte");
    expect(fotoDeCategoria("Peinados y recogidos")).toBe("peinado");
    expect(fotoDeCategoria("COLORACIÓN")).toBe("color");
    expect(fotoDeCategoria("Hidratación")).toBe("tratamiento");
  });

  it("una categoría nueva sin foto no rompe nada", () => {
    expect(fotoDeCategoria("Uñas")).toBeNull();
    expect(fotoDeCategoria("")).toBeNull();
  });
});

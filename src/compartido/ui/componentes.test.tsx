import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Aviso } from "./aviso";
import { Boton } from "./boton";
import { Campo } from "./campo";

afterEach(cleanup);

const descripcion = (el: HTMLElement) =>
  (el.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

describe("Boton", () => {
  it("cargando: no se puede pulsar, lo anuncia y cambia el texto", () => {
    render(<Boton cargando>Guardar</Boton>);
    const boton = screen.getByRole<HTMLButtonElement>("button", { name: "Un momento…" });
    expect(boton.disabled).toBe(true);
    expect(boton.getAttribute("aria-busy")).toBe("true");
  });

  it("por defecto es type=button (no envía formularios por accidente)", () => {
    render(<Boton>Abrir</Boton>);
    expect(screen.getByRole("button", { name: "Abrir" }).getAttribute("type")).toBe("button");
  });
});

describe("Campo", () => {
  it("enlaza etiqueta, ayuda y error, y marca el campo como inválido", () => {
    render(<Campo etiqueta="Teléfono" ayuda="9 cifras" error="Revisa el número" required />);
    const campo = screen.getByLabelText("Teléfono");
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(descripcion(campo)).toBe("9 cifras Revisa el número");
  });

  it("sin error no se marca como inválido; los opcionales lo dicen", () => {
    render(<Campo etiqueta="Nombre" />);
    expect(screen.getByLabelText("Nombre (opcional)").hasAttribute("aria-invalid")).toBe(false);
  });
});

describe("Aviso", () => {
  it("los errores se anuncian al momento; los demás, con calma", () => {
    render(
      <>
        <Aviso tipo="error">Algo ha fallado</Aviso>
        <Aviso tipo="exito">Hecho</Aviso>
      </>,
    );
    expect(screen.getByRole("alert").textContent).toContain("Algo ha fallado");
    expect(screen.getByRole("status").textContent).toContain("Hecho");
  });
});

import { Kalam, Schibsted_Grotesk } from "next/font/google";
import Image from "next/image";
import { negocio } from "@/config/negocio";
import { SigueAlPuntero } from "../_compartido/sigue-al-puntero";
import corteTijera from "../_fotos/corte-tijera.jpg";
import e from "./estilos.module.css";

const titular = Schibsted_Grotesk({ subsets: ["latin"], variable: "--d3-titular" });
const rotulador = Kalam({
  subsets: ["latin"],
  weight: "700",
  variable: "--d3-rotulador",
});

// Marcas cada medio centímetro entre la línea de corte y las puntas (90 unidades = 1 cm).
const MARCAS = Array.from({ length: 9 }, (_, i) => ({ y: 2540 + i * 45, larga: i % 2 === 0 }));

// Plan de corte dibujado sobre la foto. Coordenadas en píxeles de la foto original
// (2400 × 3000); el SVG se recorta igual que la imagen para que todo encaje.
function PlanDeCorte() {
  return (
    <svg
      viewBox="0 0 2400 3000"
      preserveAspectRatio="xMidYMax slice"
      className={e.plan}
      focusable="false"
    >
      <g className={e.trazos} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          className={e.trazo}
          pathLength={1}
          style={{ animationDelay: "0.9s" }}
          d="M1395 470c180-60 420-5 470 150 45 150-120 270-300 270-190 0-330-110-300-250 20-90 110-150 200-170"
        />
        <path
          className={e.trazo}
          pathLength={1}
          style={{ animationDelay: "1.05s" }}
          d="M930 600c160-40 300-10 400 60m0 0-80 10m80-10-30-75"
        />
        <path
          className={e.trazo}
          pathLength={1}
          style={{ animationDelay: "1.25s" }}
          d="M860 1170c90 10 170-30 240-110m0 0-80 20m80-20 5 80"
        />
        <path
          className={e.trazo}
          pathLength={1}
          style={{ animationDelay: "1.45s" }}
          d="M1230 2040a260 260 0 0 1 90-200"
        />
        <path className={e.corte} d="M600 2545 1700 2525" />
        <g className={e.regla}>
          <path d="M1760 2540v360" />
          {MARCAS.map((m) => (
            <path key={m.y} d={`M1760 ${m.y}h${m.larga ? 70 : 40}`} />
          ))}
        </g>
      </g>
      <g className={e.notas}>
        <text x="170" y="540" style={{ animationDelay: "1s" }}>
          aquí manda el remolino
        </text>
        <text x="200" y="1210" style={{ animationDelay: "1.3s" }}>
          capas suaves
        </text>
        <text x="1080" y="1960" style={{ animationDelay: "1.5s" }}>
          45°
        </text>
        <text x="1870" y="2790" style={{ animationDelay: "1.7s" }}>
          −4 cm
        </text>
      </g>
    </svg>
  );
}

export default function DireccionAlMilimetro() {
  return (
    <div className={`${titular.variable} ${rotulador.variable} ${e.pagina}`}>
      <header className={e.cabecera}>
        <a href="/laboratorio/3" className={e.marca}>
          {negocio.nombre}
        </a>
        <a href="/entrar" className={e.cuenta}>
          Mi cuenta
        </a>
      </header>

      <div className={e.foto}>
        <Image
          src={corteTijera}
          alt="Una peluquera corta con tijera un mechón de pelo largo que sujeta entre los dedos"
          sizes="(min-width: 960px) 55vw, 100vw"
          placeholder="blur"
          preload
        />
        <SigueAlPuntero desplazamiento={-7} className={e.acetato}>
          <PlanDeCorte />
        </SigueAlPuntero>
      </div>

      <main className={e.textos}>
        <h1 className={e.titular}>
          <span>
            <span>Cercanos en el trato,</span>
          </span>{" "}
          <span>
            <span>precisos en la tijera.</span>
          </span>
        </h1>
        <div className={e.acciones}>
          <a href="/reservar" className={e.reservar}>
            Reservar cita
          </a>
          <a href={`tel:${negocio.contacto.telefono}`} className={e.telefono}>
            o llama al {negocio.contacto.telefonoVisible}
          </a>
        </div>
        <p className={e.entradilla}>
          Antes de cortar hablamos de tu pelo, de tu rutina y de lo que no quieres. Luego cortamos
          lo justo, ni un centímetro más.
        </p>
      </main>
    </div>
  );
}

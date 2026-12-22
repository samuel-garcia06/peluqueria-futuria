import { Anybody, Atkinson_Hyperlegible_Next } from "next/font/google";
import Image from "next/image";
import { negocio } from "@/config/negocio";
import { SigueAlPuntero } from "../_compartido/sigue-al-puntero";
import mechonesGrises from "../_fotos/mechones-grises.jpg";
import e from "./estilos.module.css";
import { trazarRemolino } from "./remolino";

const titular = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--d1-titular" });
const texto = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--d1-texto" });

const mechones = trazarRemolino();

export default function DireccionRemolino() {
  return (
    <div className={`${titular.variable} ${texto.variable} ${e.pagina}`}>
      <header className={e.cabecera}>
        <a href="/laboratorio/1" className={e.marca}>
          {negocio.nombreCorto}
        </a>
        <a href="/entrar" className={e.cuenta}>
          Mi cuenta
        </a>
      </header>

      <main className={e.hero}>
        <h1 className={e.titular}>
          <span>Cortamos</span> <span>a favor de</span> <span>tu remolino.</span>
        </h1>

        <div className={e.remolino}>
          <SigueAlPuntero giro={6} className={e.giro}>
            <svg viewBox="0 0 1000 1000" className={e.mechones} focusable="false">
              <defs>
                <radialGradient id="d1-desvanecer">
                  <stop offset="0.55" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </radialGradient>
                <mask id="d1-mascara">
                  <rect width="1000" height="1000" fill="url(#d1-desvanecer)" />
                </mask>
              </defs>
              <g mask="url(#d1-mascara)" fill="none" strokeLinecap="round">
                {mechones.map((m, i) => (
                  <path key={i} d={m.d} stroke={`var(--${m.tono})`} strokeWidth={m.ancho} />
                ))}
              </g>
            </svg>
          </SigueAlPuntero>
          <a href="/reservar" className={e.reservar}>
            <span>Reservar</span> <span>cita</span>
          </a>
        </div>

        <div className={e.detalle}>
          <p className={e.entradilla}>
            Peluquería de barrio en {negocio.direccion.barrio}. Antes de cortar miramos hacia dónde
            crece tu pelo, para que el corte siga funcionando el lunes a las ocho.
          </p>
          <div className={e.ficha}>
            <div className={e.muestra}>
              <Image src={mechonesGrises} alt="" sizes="88px" placeholder="blur" />
            </div>
            {/* EJEMPLO: dirección y horario; en la Parte 5 el horario se leerá de la base de datos. */}
            <p>
              {negocio.direccion.calle}, {negocio.direccion.ciudad}.
              <br />
              De lunes a viernes, mañana y tarde.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

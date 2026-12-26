import { Sheet } from "./Sheet";
export function Drawings({ l }: { l: number }) {
  const t = (en: string, uk: string) => (l ? uk : en);
  return (
    <section className="plans" id="drawings">
      <small>A — 01 / Podil　 ·　 48 {l ? "м²" : "m²"}</small>
      <h2>{t("Inside the drawing set", "Робочі креслення")}</h2>
      <p>
        {t(
          "The sliding screen connects the entrance to the window. Follow the A–A cut from the bed to the living room.",
          "Розсувна перегородка з’єднує вхід із вікном. Розріз А–А проходить від ліжка до вітальні.",
        )}
      </p>
      <div className="sheets">
        <figure>
          <Sheet l={l} label={t("Furniture plan", "План меблів")}>
            <svg
              viewBox="0 0 520 420"
              aria-label={t("Dimensioned plan", "План з розмірами")}
              role="img"
            >
              <defs>
                <pattern
                  id="tile"
                  width="15"
                  height="15"
                  patternUnits="userSpaceOnUse"
                >
                  <path d="M15 0H0V15" />
                </pattern>
              </defs>
              <path strokeWidth="7" d="M52 50H460V356H285M240 356H52Z" />
              <path
                strokeWidth="5"
                d="M211 50V165M211 212V352M53 226H135M173 226H211"
              />
              <path
                strokeWidth="9"
                stroke="#ebe8de"
                d="M81 50H184M250 50H428"
              />
              <path d="M81 47H184V53H81ZM250 47H428V53H250ZM300 47V53M370 47V53M211 165H218V213H211V165M214 165V212" />
              <path fill="url(#tile)" d="M56 229H208V352H56Z" />
              <path d="M240 354V310Q285 310 285 354M135 226V264Q173 264 173 226M58 90H167V177H58ZM64 96H82V129H64ZM64 137H82V171H64ZM94 90V177M58 59H83V84H58ZM58 183H83V207H58ZM180 105H207V158H180ZM180 105L207 158M180 158L207 105" />
              <path d="M60 277H128V349H60ZM60 277L128 349M128 277L60 349M60 233H113V264H60ZM202 275H179A12 12 0 0 0 179 299H202ZM456 348H303V316H424V208H456M432 213H451V249H432ZM362 319H404V345H362ZM411 318V348M320 318V348" />
              <path
                stroke="#993e24"
                strokeWidth="1.6"
                d="M211 284H263V289H211ZM263 280H302V285H263ZM302 283V315H306V283Z"
              />
              <ellipse cx="87" cy="248" rx="17" ry="10" />
              <circle cx="93" cy="312" r="4" />
              <rect x="342" y="94" width="99" height="43" rx="6" />
              <path d="M350 94V129H433V94M392 94V129M350 102H433M225 95H242V175H225Z" />
              <rect x="344" y="154" width="73" height="32" rx="12" />
              <circle cx="313" cy="255" r="33" />
              {[0, 90, 180, 270].map((a) => (
                <rect
                  key={a}
                  transform={"rotate(" + a + " 313 255)"}
                  x="300"
                  y="205"
                  width="26"
                  height="17"
                  rx="4"
                />
              ))}
              <path d="M52 44V10M211 44V10M460 44V10M42 20H470M46 26L58 14M205 26L217 14M454 26L466 14M52 365V393M460 365V393M42 383H470M46 389L58 377M454 389L466 377M470 50H500M470 356H500M490 40V366M484 56L496 44M484 362L496 350" />
              <path
                strokeDasharray="12 4 2 4"
                stroke="#a54529"
                d="M30 149H482"
              />
              <g>
                <text x="119" y="15">
                  3 120
                </text>
                <text x="319" y="15">
                  4 880
                </text>
                <text x="239" y="378">
                  8 000
                </text>
                <text transform="translate(486 220) rotate(-90)">6 000</text>
                <text x="15" y="153">
                  A
                </text>
                <text x="474" y="144">
                  A
                </text>
                <text x="112" y="203">
                  01
                </text>
                <text x="278" y="122">
                  02
                </text>
                <text x="154" y="327">
                  03
                </text>
                <text x="251" y="300">
                  04
                </text>
              </g>
            </svg>
          </Sheet>
          <figcaption>
            01　{t("Furniture plan", "План меблів")}　 /　 8 000 × 6 000 mm
          </figcaption>
        </figure>
        <figure>
          <Sheet l={l} label={t("Section A–A", "Розріз A–A")}>
            <svg
              viewBox="0 0 520 420"
              role="img"
              aria-label={t("Interior section", "Розріз квартири")}
            >
              <defs>
                <pattern
                  id="cut"
                  width="5"
                  height="5"
                  patternUnits="userSpaceOnUse"
                >
                  <path d="M0 5L5 0" />
                </pattern>
              </defs>
              <path
                fill="url(#cut)"
                d="M43 102H470V272H43ZM52 115V258H460V115Z"
                fillRule="evenodd"
              />
              <path d="M54 222H161V229H54V238H166V220H87Q61 211 59 220ZM54 210V258M62 239V258H68V239M154 239V258H161V239M55 176H84V185H55ZM70 185V206M211 115V258H217V115M209 119H221M222 115V258M231 115V258M240 115V258M249 115V258M258 115V258M267 115V258M276 115V258M285 115V258M362 115V170M337 180L351 170H373L387 180ZM343 221H432V252H343ZM350 237H425V221M388 222V237M350 252V258M425 252V258M310 240H335V244H310ZM322 244V258M35 115H10M35 258H10M20 105V268M15 120L25 110M15 263L25 253M43 284V319M470 284V319M33 308H480M37 314L49 302M464 314L476 302" />
              <path
                strokeDasharray="3 4"
                d="M51 72V353M214 72V353M460 72V353"
              />
              {[51, 214, 460].map((x, i) => (
                <g key={x}>
                  <circle cx={x} cy="365" r="12" />
                  <text x={x - 3} y="369">
                    {i + 1}
                  </text>
                </g>
              ))}
              <text transform="translate(16 203) rotate(-90)">2 800</text>
              <text x="229" y="302">
                8 000
              </text>
              <text x="79" y="142">
                +2.800
              </text>
              <text x="165" y="251">
                ±0.00
              </text>
              <text x="311" y="60">
                PODIL　/　A–A
              </text>
            </svg>
          </Sheet>
          <figcaption>
            02　{t("Section A–A", "Розріз A–A")}　 /　 2 800 mm
          </figcaption>
        </figure>
      </div>
      <small>
        {t(
          "Concept study · Not for construction",
          "Ескізна концепція · Не для будівництва",
        )}
      </small>
    </section>
  );
}

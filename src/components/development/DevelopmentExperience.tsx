// Apresenta os grupos de tecnologias e suas competências a partir de developmentData.
import { useState } from "react";

import { Braces, KeyRound, Database } from "lucide-react";

import { technologyGroups, type Technology } from "../../data/developmentData";

const symbolIcons = {
  api: Braces,
  jwt: KeyRound,
  sql: Database,
};

// Prioriza símbolos de conceitos e usa uma abreviação quando a imagem está ausente ou falha.
function TechnologyIcon({ technology }: { technology: Technology }) {
  const [failed, setFailed] = useState(false);

  if (technology.symbol) {
    const Icon = symbolIcons[technology.symbol];

    return (
      <Icon
        className={`development-concept-icon development-concept-${technology.symbol}`}
        size={36}
        strokeWidth={1.6}
        aria-hidden="true"
      />
    );
  }

  if (!technology.icon || failed) {
    return (
      <span className="development-technology-symbol" aria-hidden="true">
        {technology.name.slice(0, 3).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={technology.icon}
      alt=""
      width={36}
      height={36}
      className={
        technology.monochrome ? "development-icon-monochrome" : undefined
      }
      onError={() => setFailed(true)}
    />
  );
}

export default function DevelopmentExperience() {
  return (
    <div className="development-grid">
      {technologyGroups.map((group, index) => (
        <article className="development-group" key={group.title}>
          <header className="development-group-heading">
            <span className="development-group-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>

            <h3>{group.title}</h3>
          </header>

          <ul className="development-technologies">
            {group.technologies.map((technology) => (
              <li className="development-technology" key={technology.name}>
                <TechnologyIcon technology={technology} />

                <span>{technology.name}</span>
              </li>
            ))}
          </ul>

          <p className="development-competencies">{group.competencies}</p>
        </article>
      ))}
    </div>
  );
}
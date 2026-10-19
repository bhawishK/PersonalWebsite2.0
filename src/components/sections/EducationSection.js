import Section from "@/components/pixel/Section";
import { EDUCATION } from "@/data/resume";

function PeopleLink({ person }) {
  if (!person) return null;
  return (
    <li className="text-lg leading-snug">
      <span className="text-ink-soft">{person.label}: </span>
      <a
        href={person.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold border-b-2 border-ink pb-0.5 hover:border-azure hover:text-azure"
      >
        {person.name}
      </a>
    </li>
  );
}

function EducationCard({ ed, feature }) {
  const people = [ed.supervisor, ed.mentor].filter(Boolean);

  return (
    <article className={`px-box flex h-fit flex-col bg-paper ${feature ? "lg:row-span-2" : ""}`}>
      <header className={`border-b-[3px] border-ink px-5 py-4 bg-${ed.color}`}>
        <span className="px-chip bg-paper text-sm">{ed.kind}</span>
        <h3 className={`mt-3 font-display uppercase leading-relaxed ${feature ? "text-xl sm:text-2xl md:text-3xl" : "text-lg sm:text-xl"}`}>
          {ed.school}
        </h3>
        <p className="mt-1 font-term text-lg leading-tight">
          {ed.location} · {ed.dates}
        </p>
      </header>

      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-0.5">
            <p className={`font-semibold leading-snug ${feature ? "text-2xl" : "text-xl"}`}>{ed.degree}</p>
            {ed.concentration && <p className="text-lg leading-snug text-ink-soft">{ed.concentration}</p>}
          </div>
          {ed.gpa && (
            <div className={`px-box-sm shrink-0 px-3 py-2 text-center bg-${ed.color}-soft`}>
              <p className="font-display text-xl leading-none sm:text-2xl">{ed.gpa}</p>
              <p className="mt-1 font-term text-base leading-none">{ed.gpaLabel}</p>
            </div>
          )}
        </div>

        {people.length > 0 && (
          <ul className="space-y-0.5">
            {people.map((person) => (
              <PeopleLink key={person.href} person={person} />
            ))}
          </ul>
        )}

        {ed.honors.length > 0 && (
          <div className="space-y-2">
            {feature && <h4 className="font-display text-base uppercase sm:text-lg">Honors</h4>}
            <ul className="flex flex-wrap gap-2">
              {ed.honors.map((h) => (
                <li key={h} className={`px-box-sm px-3 py-1.5 text-base leading-snug ${feature ? "bg-sun-soft" : "bg-sun"}`}>
                  ★ {h}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

export default function EducationSection() {
  const [main, ...rest] = EDUCATION;
  return (
    <Section id="education" title="Education" accent="bg-azure" className="bg-azure-soft">
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
        <EducationCard ed={main} feature />
        <div className="grid gap-6 content-start lg:gap-8">
          {rest.map((ed) => (
            <EducationCard key={ed.school} ed={ed} />
          ))}
        </div>
      </div>
    </Section>
  );
}

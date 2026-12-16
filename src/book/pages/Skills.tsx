import { CORE_SKILLS } from '../../data/portfolioData';
import type { Content, SkillCategory } from '../../types/portfolio';
import { InkPanel, SpeedLines } from '../ink';
import { CHAPTER_ORDER, type BookPage } from '../pages';
import { ChapterTitle } from './art';

/** Splits the smaller categories into two columns of similar height. */
function columns(categories: SkillCategory[]) {
  const result: SkillCategory[][] = [[], []];
  const weight = [0, 0];
  for (const category of categories) {
    const i = weight[0] <= weight[1] ? 0 : 1;
    result[i].push(category);
    weight[i] += category.skills.length + 3;
  }
  return result;
}

function Ability({ category, className = '' }: { category: SkillCategory; className?: string }) {
  return (
    <InkPanel seed={`skill-${category.title}`} className={`mp-ability ${className}`}>
      <h3>{category.title}</h3>
      <ul className="mp-tags mp-tags-center">
        {category.skills.map((skill) => (
          <li key={skill} className={CORE_SKILLS.has(skill) ? 'mp-core' : undefined}>
            {skill}
          </li>
        ))}
      </ul>
    </InkPanel>
  );
}

export function Skills({ c, page }: { c: Content; page: Extract<BookPage, { kind: 'skills' }> }) {
  const [main, ...rest] = page.categories;
  return (
    <div className="mp-sheet">
      <ChapterTitle
        seed="skills-title"
        kicker={`${c.manga.chapter} ${CHAPTER_ORDER.indexOf('skills') + 1}`}
        title={c.manga.chapters.skills}
      />
      <div className="mp-ability-main">
        <SpeedLines radial clear={56} count={150} />
        <Ability category={main} />
      </div>
      <div className="mp-ability-columns">
        {columns(rest).map((column, i) => (
          <div key={i}>
            {column.map((category) => (
              <Ability key={category.title} category={category} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

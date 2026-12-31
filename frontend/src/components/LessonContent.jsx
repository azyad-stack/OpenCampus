import { useState } from 'react';
import { Check, ChevronDown, Copy, PencilLine, Target } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './LessonContent.css';

const sectionKinds = {
  Objectif: 'objective',
  'Exemple guidé': 'example',
  Exercice: 'exercise',
  Correction: 'solution',
};

const languageLabels = {
  bash: 'Terminal', shell: 'Terminal', sql: 'SQL', jsx: 'React', css: 'CSS',
  diff: 'Diff Git', text: 'Résultat', markdown: 'Markdown',
};

function splitSections(source) {
  const sections = [];
  let title = '';
  let lines = [];
  let fence = '';

  function finishSection() {
    const text = lines.join('\n').trim();
    if (text) sections.push({ title, text });
  }

  for (const line of source.split(/\r?\n/)) {
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (delimiter) {
      if (!fence) fence = delimiter[1];
      else if (delimiter[1].startsWith(fence) && !delimiter[2].trim()) fence = '';
      lines.push(line);
      continue;
    }
    const heading = !fence && line.match(/^ {0,3}##[\t ]+(.+?)\s*$/);
    const legacy = !fence && Object.hasOwn(sectionKinds, line.trim()) && (!lines.length || !lines.at(-1).trim());
    if (heading || legacy) {
      finishSection();
      title = heading ? heading[1].replace(/\s+#+$/, '') : line.trim();
      lines = [];
    } else {
      lines.push(line);
    }
  }
  finishSection();
  return sections;
}

function CodeExample({ node, children }) {
  const code = node?.children.find((child) => child.tagName === 'code');
  const language = code?.properties.className?.find((name) => name.startsWith('language-'))?.slice(9);
  const text = code?.children.map((child) => child.value ?? '').join('').replace(/\n$/, '');
  const [copyState, setCopyState] = useState('');

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('unavailable');
    }
  }

  return <div className="lesson-code">
    <div className="lesson-code-bar">
      <span>{Object.hasOwn(languageLabels, language) ? languageLabels[language] : 'Code'}</span>
      {text && <button type="button" className="lesson-copy" onClick={copyCode}>
        {copyState === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copyState === 'copied' ? 'Copié' : 'Copier'}
      </button>}
    </div>
    <pre tabIndex={0}>{children}</pre>
    {copyState === 'unavailable' && <p className="lesson-copy-feedback" role="status">Sélectionnez le code pour le copier.</p>}
  </div>;
}

const markdownComponents = {
  h1: 'h4', h2: 'h4', h3: 'h4',
  pre: CodeExample,
  table: ({ children }) => <div className="lesson-table-scroll"><table>{children}</table></div>,
};

function LessonSection({ section, markdown }) {
  const { title, text } = section;
  const kind = Object.hasOwn(sectionKinds, title) ? sectionKinds[title] : 'body';
  const body = markdown ? <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents} skipHtml
    disallowedElements={['img']}>{text}</Markdown> : text.split(/\r?\n[\t ]*\r?\n/).map((paragraph, index) =>
    <p className="lesson-content" key={index}>{paragraph}</p>);

  if (kind === 'solution') return <details className="lesson-block lesson-solution">
    <summary>Voir la correction <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" /></summary>
    <div className="lesson-prose">{body}</div>
  </details>;

  return <section className={`lesson-block lesson-${kind}`}>
    {title && <h3>
      {kind === 'objective' && <Target size={18} strokeWidth={1.5} aria-hidden="true" />}
      {kind === 'exercise' && <PencilLine size={18} strokeWidth={1.5} aria-hidden="true" />}
      {title}
    </h3>}
    <div className="lesson-prose">{body}</div>
  </section>;
}

export default function LessonContent({ content, media }) {
  const source = content?.trim() ?? '';
  const markdown = /^ {0,3}(?:#{1,6}[\t ]+|`{3,}|~{3,}|(?:[-+*]|\d+[.)])[\t ]+)|\*\*[^*]+\*\*|`[^`\r\n]+`/m.test(source);
  const sections = splitSections(source);
  if (!markdown && sections[0]?.title === 'Objectif') {
    const [goal, ...context] = sections[0].text.split(/\r?\n[\t ]*\r?\n/);
    if (context.length) sections.splice(0, 1, { title: 'Objectif', text: goal }, { title: '', text: context.join('\n\n') });
  }
  const objective = sections[0]?.title === 'Objectif' ? sections.shift() : null;

  return <div className="lesson-workbook">
    {objective && <LessonSection section={objective} markdown={markdown} />}
    {media}
    {sections.map((section, index) => <LessonSection key={`${section.title}-${index}`} section={section} markdown={markdown} />)}
  </div>;
}

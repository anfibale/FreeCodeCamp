// Configure Marked to support GitHub Flavored Markdown and line breaks (Optional Bonus)
marked.setOptions({
  breaks: true,
  gfm: true
});

const defaultMarkdown = `# Welcome to my React Markdown Previewer!

## This is a sub-heading...
### And here's some other cool stuff:

Heres some code, \`<div></div>\`, between 2 backticks.

\`\`\`
// this is multi-line code:

function anotherExample(firstLine, lastLine) {
  if (firstLine == '\`\`\`' && lastLine == '\`\`\`') {
    return multiLineCode;
  }
}
\`\`\`

You can also make text **bold**... whoa!
Or _italic_.
Or... wait for it... **_both!_**
And feel free to go crazy ~~crossing stuff out~~.

There's also [links](https://www.freecodecamp.org), and
> Block Quotes!

And if you want to get really crazy, even tables:

Wild Header | Crazy Header | Another Header?
------------ | ------------- | -------------
Your content can | be here, and it can | be here....
And here. | Okay. | I think we get it.

- And of course there are lists.
  - Some are bulleted.
     - With different indentation levels.
        - That look like this.


1. And there are numbered lists too.
1. Use just 1s if you want!
1. And last but not least, let's not forget embedded images:

![freeCodeCamp Logo](https://cdn.freecodecamp.org/testable-projects-fcc/images/fcc_secondary.svg)
`;

const appWrapper = document.querySelector('.app-wrapper');
const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const editorToggle = document.getElementById('editor-toggle');
const previewToggle = document.getElementById('preview-toggle');

function updatePreview() {
  preview.innerHTML = marked.parse(editor.value);
}

function toggleSection(mode) {
  const isAlreadyActive = appWrapper.classList.contains(mode);
  appWrapper.classList.remove('maximized', 'maximized-editor', 'maximized-preview');

  if (!isAlreadyActive) {
    appWrapper.classList.add('maximized', mode);
  }
}

editorToggle.addEventListener('click', () => toggleSection('maximized-editor'));
previewToggle.addEventListener('click', () => toggleSection('maximized-preview'));

// Initialize with default markdown
editor.value = defaultMarkdown;
updatePreview();

// Update preview as user types
editor.addEventListener('input', updatePreview);


(function addBackToHubButton() {
  if (document.querySelector('.fcc-back-btn')) return;

  const bar = document.createElement('div');
  bar.className = 'fcc-hub-bar';

  const link = document.createElement('a');
  link.href = '../index.html';
  link.className = 'fcc-back-btn';
  link.textContent = '← Voltar aos Projetos';

  bar.appendChild(link);
  document.body.prepend(bar);
})();
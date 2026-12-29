// .js
// Ficheiro: challenge-data.js (baseado em challenge-data_2.js)
// Finalidade: Define os passos do workshop/lab em window.CHALLENGE (Editors, Outputs, Editable e Solutions).

window.CHALLENGE = [
  
    {
Type: "Workshop",
    Step: "1",
    Description:
      "HTML significa HyperText Markup Language (Linguagem de Marcação de Hipertexto). É o código que define a estrutura e o conteúdo de uma página web. Este é o seu editor de código, onde vai escrever HTML.\n\nEncontre a linha 1 no editor e escreva este texto:\n\nWelcome to freeCodeCamp\n\n",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "Welcome to freeCodeCamp" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview: "Welcome to freeCodeCamp",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "2",
    Description:
      "O HTML é composto por elementos. O primeiro que vai usar é o h1.\nComeça com uma tag de abertura \n\n<h1>\n\n, termina com uma tag de fecho \n\n</h1>\n\n e tem o texto que será exibido entre as tags.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "<h1>Welcome to freeCodeCamp</h1>" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview: "Welcome to freeCodeCamp",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "3",
    Description:
      "Repare que o HTML que escreve no editor aparece na pré-visualização.\nNeste workshop, vai escrever o HTML para uma página web parcial de um currículo.\n\nAbaixo do seu elemento h1, escreva o seguinte na linha vazia:\n\nFull-Stack Curriculum",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "2", value: "Full-Stack Curriculum" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview: "Welcome to freeCodeCamp\nFull-Stack Curriculum",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "4",
    Description:
      "Um elemento h1 é o título principal de uma página web e deve usar apenas um por página.\n\nOs elementos h2 representam subtítulos. Pode ter vários por página e têm este aspeto:\n\n<h2>\n\nThis is a subheading.\n\n</h2>\n\nTransforme o texto Full-Stack Curriculum num elemento h2, envolvendo-o com tags h2 de abertura e fecho.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "2", value: "<h2>Full-Stack Curriculum</h2>" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview: "Welcome to freeCodeCamp\nFull-Stack Curriculum",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "5",
    Description:
      "Abaixo das outras duas linhas de texto, adicione:\n\nLearn the skills to become a full-stack developer",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "3", value: "Learn the skills to become a full-stack developer" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "6",
    Description:
      "Quando precisa de adicionar um parágrafo a uma página web, pode usar o elemento p assim:\n\n<p>\n\nThis is a paragraph element.\n\n</p>\n\nTransforme Learn the skills to become a full-stack developer num elemento de parágrafo.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: {
          line: "3",
          value: "<p>Learn the skills to become a full-stack developer</p>"
        },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "7",
    Description:
      "Existem seis elementos de título em HTML: do h1 ao h6. São usados para mostrar a importância das secções na sua página web, sendo h1 o mais importante e h6 o menos importante.\n\nAbaixo do seu elemento p, adicione um título h3 com o texto:\n\nIntroduction to HTML",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        // Linha 4 fica vazia como separador visual antes do bloco <h3>
        HTML: { line: "5", value: "<h3>Introduction to HTML</h3>" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer\nIntroduction to HTML",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "8",
    Description:
      "Repare que cada título tem um aspeto ligeiramente diferente na pré-visualização. O mesmo acontece com o parágrafo.\n\nDe seguida, adicione outro elemento p que exiba o seguinte texto:\n\nHTML represents the content and structure of a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: {
          line: "6",
          value: "<p>HTML represents the content and structure of a webpage</p>"
        },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer\nIntroduction to HTML\nHTML represents the content and structure of a webpage",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "9",
    Description:
      "Está a apanhar o jeito. De seguida, adicione outro elemento h3 no final do editor com o texto: Introduction to CSS",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        // Linha 7 fica vazia como separador visual antes do bloco <h3>
        HTML: { line: "8", value: "<h3>Introduction to CSS</h3>" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer\nIntroduction to HTML\nHTML represents the content and structure of a webpage\nIntroduction to CSS",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "10",
    Description:
      "Enquanto o HTML define a estrutura e o conteúdo de uma página web, o CSS é usado para adicionar estilo — coisas como cores, tipos de letra, espaçamento e layout.\n\nAbaixo do h3 que acabou de adicionar, adicione outro elemento de parágrafo com o texto: CSS is used to style a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "9", value: "<p>CSS is used to style a webpage</p>" },
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer\nIntroduction to HTML\nHTML represents the content and structure of a webpage\nIntroduction to CSS\nCSS is used to style a webpage",
        Console: ""
      }
    }
  },
  
    {
Type: "Workshop",
    Step: "11",
    Description:
      "Por fim, o JavaScript torna a sua página web interativa — permite-lhe dizer à página o que fazer quando alguém clica num botão, submete um formulário ou muitas outras coisas.\n\nPara o último passo do workshop, adicione outro elemento h3 e um elemento p à página a descrever o JavaScript.\n\nPrimeiro, adicione um elemento h3 com o texto:\nIntroduction to JavaScript\nDepois, abaixo desse elemento h3, adicione um elemento p com o seguinte texto:\nJavaScript adds interactivity to a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Editable: true,
    Outputs: { Preview: true, Console: false },
    ConsoleInput: true,
    Status: false,
    Solutions: {
      Editors: {
        // Linha 10 fica vazia como separador visual antes do ultimo bloco
        HTML: [
          { line: "11", value: "<h3>Introduction to JavaScript</h3>" },
          { line: "12", value: "<p>JavaScript adds interactivity to a webpage</p>" }
        ],
        CSS: "",
        JS: "",
        JSX: "",
        PY: ""
      },
      Outputs: {
        Preview:
          "Welcome to freeCodeCamp\nFull-Stack Curriculum\nLearn the skills to become a full-stack developer\nIntroduction to HTML\nHTML represents the content and structure of a webpage\nIntroduction to CSS\nCSS is used to style a webpage\nIntroduction to JavaScript\nJavaScript adds interactivity to a webpage",
        Console: ""
      }
    }
  }
];
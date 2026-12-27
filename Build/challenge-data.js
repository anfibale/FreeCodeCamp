// challenge-data.js
// Executavel: nao (ficheiro de dados estaticos consumido por index.html e script.js)
// Dados dos 11 passos do workshop (Step 1..11) com solucoes por linha para validacao e reset por loop
window.CHALLENGE = [
  {
    Type: "Workshop",
    Step: "1",
    Description:
      "HTML stands for HyperText Markup Language. It's the code that defines the structure and content of a webpage. This is your code editor, where you'll write HTML.\n\nFind line 1 in the editor and type this text:\n\nWelcome to freeCodeCamp\n\nWhen you are done, click the \"check your code\" button to see if it's correct.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "HTML is made up of elements. The first one you will use is the h1 element:\n\n<h1>Welcome to freeCodeCamp</h1>\nIt starts with an opening tag (<h1>), ends with a closing tag (</h1>), and has the text it will display in between the tags.\n\nTurn your Welcome to freeCodeCamp text into an h1 element by adding an opening tag in front of it, and a closing tag after it.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "Notice that the HTML you write in the editor shows up in the preview. In this workshop, you will write the HTML for a partial curriculum webpage.\n\nBelow your h1 element, type the following on the empty line:\n\nFull-Stack Curriculum",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "An h1 element is the main heading of a webpage and you should only use one per page. h2 elements represent subheadings. You can have multiple per page and they look like this:\n\n<h2>This is a subheading.</h2>\nTurn the Full-Stack Curriculum text into an h2 element by surrounding it with opening and closing h2 tags.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "Below the other two lines of text, add:\n\nLearn the skills to become a full-stack developer",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "When you need to add a paragraph to a webpage, you can use the p element like this:\n\n<p>This is a paragraph element.</p>\nTurn Learn the skills to become a full-stack developer into a paragraph element.",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "There are six heading elements in HTML: h1 through h6. They're used to show the importance of sections on your webpage, with h1 being the most important and h6 the least.\n\nBelow your p element, add an h3 heading with the text:\n\nIntroduction to HTML",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "Notice that each heading looks a little different in the preview. Same with the paragraph.\n\nNext, add another p element that displays the following text:\n\nHTML represents the content and structure of a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "You're getting the hang of it. Next, add another h3 element at the bottom of the editor with the text: Introduction to CSS",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "While HTML defines the structure and content of a webpage, CSS is used to add style — things like colors, fonts, spacing, and layout.\n\nBelow the h3 you just added, add another paragraph element with the text: CSS is used to style a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
      "Finally, JavaScript makes your webpage interactive — it lets you tell the page what to do when someone clicks a button, submits a form, or many other things.\n\nFor the last step of the workshop, add another h3 and p element to the page describing JavaScript.\n\nFirst, add an h3 element with the text:\nIntroduction to JavaScript\nThen, below that h3 element, add a p element with the following text:\nJavaScript adds interactivity to a webpage",
    Editors: { HTML: true, CSS: false, JS: false, JSX: false, PY: false },
    Outputs: { Preview: true, Console: false },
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
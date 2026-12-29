// .js
// Ficheiro: challenge-data.js
// Pasta: 1_Build a Greeting Bot (Workshop)
// Finalidade: Define os 15 passos do workshop em window.CHALLENGE (Editors, Outputs, Editable e Solutions).

window.CHALLENGE = [
  {
    Type: "Workshop",
    Step: "1",
    Editable: false,
    Description: "In this workshop you will learn how to work with JavaScript fundamentals by building a greeting bot.\n\nIn this first step, you will want to output a message to the console from the greeting bot.\n\nRemember that you learned about console.log() and strings in previous lessons.\n\nHere is a reminder of how to use console.log() with strings:\n\nconsole.log(\"Hello, World!\");\n\nAdd a console.log() statement that outputs the string \"Hi there!\" to the console. Don't forget your quotes around the message!",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "1", value: "console.log(\"Hi there!\")" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "2",
    Editable: false,
    Description: "Now you should see the first message from the bot in the console.\n\nIt is time to add a second message from the bot.\n\nAdd another console.log statement to output the message \"I am excited to talk to you.\" to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "2", value: "console.log(\"I am excited to talk to you.\");" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "3",
    Editable: false,
    Description: "In previous lessons, you learned about the let keyword and how to declare variables in JavaScript.\n\nHere is a reminder of how to declare a variable using the let keyword:\n\nlet greeting;\n\nUse the let keyword to declare a variable called bot.\n\nNOTE: You are using let here because later on in the workshop, you will be changing the value of the bot variable.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "3", value: "let bot;" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "4",
    Editable: false,
    Description: "Now, it is time to assign a value to your bot variable.\n\nIn previous lessons, you learned how to assign values to variables like this:\n\nvariableName = \"Here is the value\";\n\nRemember that what is on the right side of the assignment operator = is the value that you are assigning to the variable on the left side.\n\nAssign the string \"teacherBot\" to the bot variable.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "4", value: "bot = \"teacherBot\";" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "5",
    Editable: false,
    Description: "Now, it is time to initialize the botLocation variable.\n\nWhen you need to declare variables with multiple words, you can use the camelCase naming convention.\n\nWhen using camelCase, the first word is all lowercase and the first letter of each subsequent word is capitalized.\n\nHere is an example:\n\nlet thisIsCamelCase = \"Alice the camel is actually a mammal\";\n\nDeclare and assign the string \"the universe\" to the botLocation variable on the same line using the let keyword.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "5", value: "let botLocation = \"the universe\";" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "6",
    Editable: false,
    Description: "Now, it is time to add another message from the bot.\n\nAdd another console statement to the code that logs the message \"Allow me to introduce myself.\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "6", value: "console.log(\"Allow me to introduce myself.\");" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "7",
    Editable: false,
    Description: "Earlier, you created the bot and botLocation variables. Now, you will use them to output new messages to the console.\n\nIn previous lessons, you learned how to work with string concatenation using the + operator to concatenate strings together like this:\n\nlet firstName = \"John\";\n\nconsole.log(\"Hello, my name is \" + firstName + \".\");\n// result: \"Hello, my name is John.\"\n\nRemember that you need to be mindful of spaces when concatenating strings with variables.\n\nCreate a variable called botIntroduction.\n\nThen use string concatenation with the + operator to join the string \"My name is \" followed by the bot variable followed by a period (.).\n\nAssign this value to the botIntroduction variable.\n\nThen, log the botIntroduction variable to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: [
            { line: "7", value: "const botIntroduction = \"My name is \" + bot + \".\";" },
            { line: "8", value: "console.log(botIntroduction);" }
          ],
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "8",
    Editable: false,
    Description: "The next message from the bot will concern the bot's location.\n\nCreate a variable called botLocationSentence.\n\nThen use string concatenation with the + operator to join the string \"I live in \" with the botLocation variable followed by a period (.).\n\nAssign this value to the botLocationSentence variable.\n\nThen, log the value of botLocationSentence to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: [
            { line: "9", value: "const botLocationSentence = \"I live in \" + botLocation + \".\";" },
            { line: "10", value: "console.log(botLocationSentence);" }
          ],
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "9",
    Editable: false,
    Description: "In previous lessons, you learned how to reassign values to variables like this:\n\nlet name = \"John\";\nconsole.log(name); // \"John\"\n\nname = \"Jane\";\nconsole.log(name); // \"Jane\"\n\nUsing reassignment, assign the string \"professorBot\" to the bot variable.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "11", value: "bot = \"professorBot\";" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "10",
    Editable: false,
    Description: "Now it is time to see the new bot value.\n\nStart by creating a new variable called nicknameIntroduction.\n\nUse string concatenation to join the string \"My nickname is \" with the bot variable followed by a period (.).\n\nAssign the resulting string to the nicknameIntroduction variable.\n\nThen, log the value of nicknameIntroduction to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: [
            { line: "12", value: "const nicknameIntroduction = \"My nickname is \" + bot + \".\";" },
            { line: "13", value: "console.log(nicknameIntroduction);" }
          ],
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "11",
    Editable: false,
    Description: "Now it looks like the bot wants to change their nickname.\n\nUsing reassignment, assign the string \"awesomeTeacherBot\" to the bot variable.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "14", value: "bot = \"awesomeTeacherBot\";" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "12",
    Editable: false,
    Description: "To see the bot's new nickname, you will need to log a new message to the console.\n\nCreate a new variable called newNicknameGreeting.\n\nThen use string concatenation to join the string \"I love my nickname but I wish people would call me \" with the bot variable followed by a period.\n\nAssign the result to the newNicknameGreeting variable.\n\nThen, log the value of newNicknameGreeting to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: [
            { line: "15", value: "const newNicknameGreeting = \"I love my nickname but I wish people would call me \" + bot + \".\";" },
            { line: "16", value: "console.log(newNicknameGreeting);" }
          ],
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "13",
    Editable: false,
    Description: "The last few messages from the bot will focus on the bot's favorite subject.\n\nStart by creating a new variable called favoriteSubject and assign it the string \"Computer Science\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "17", value: "const favoriteSubject = \"Computer Science\";" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "14",
    Editable: false,
    Description: "Next, create a variable called favoriteSubjectSentence.\n\nUse string concatenation to join the string \"My favorite subject is \" with the favoriteSubject variable followed by a period.\n\nAssign the result to the favoriteSubjectSentence variable.\n\nThen, log the value of favoriteSubjectSentence to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: [
            { line: "18", value: "const favoriteSubjectSentence = \"My favorite subject is \" + favoriteSubject + \".\";" },
            { line: "19", value: "console.log(favoriteSubjectSentence);" }
          ],
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  },
  {
    Type: "Workshop",
    Step: "15",
    Editable: false,
    Description: "For the final step, you will log the bot's message of \"Well, it was nice to talk to you. Have a nice day!\" to the console.\n\nAnd with that, your greeting bot is complete!",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
    Outputs: { Preview: false, Console: true },
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "1", value: "" },
        CSS: { line: "1", value: "" },
        JS: { line: "20", value: "console.log(\"Well, it was nice to talk to you. Have a nice day!\");" },
        JSX: { line: "1", value: "" },
        PY: { line: "1", value: "" }
      },
      Outputs: {
        Preview: "",
        Console: ""
      }
    }
  }
];
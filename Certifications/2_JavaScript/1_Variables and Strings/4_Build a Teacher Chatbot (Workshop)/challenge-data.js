// .js
// Ficheiro: challenge-data.js
// Finalidade: Define os passos do workshop/lab em window.CHALLENGE (Editors, Outputs, Editable e Solutions).

window.CHALLENGE = [
  
  {
    Type: "",
    Step: "1",
    Description: "In this workshop, you are going to continue learning about strings by building a Teacher Chatbot.  To begin, add a console statement, with the message of \"Hi there!\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "11", value: "" },
        CSS: { line: "11", value: "" },
        JS: { line: "1", value: "console.log(\"Hi there!\");" },
        JSX: { line: "11", value: "" },
        PY: { line: "11", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "2",
    Description: "Now it is time to set the bot's name.  Create a variable called botName and assign it the string value of \"teacherBot\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "12", value: "" },
        CSS: { line: "12", value: "" },
        JS: { line: "2", value: "const botName = \"teacherBot\";" },
        JSX: { line: "12", value: "" },
        PY: { line: "12", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "3",
    Description: "Now it is time to create a greeting using the botName variable.  In previous lessons, you learned how to concatenate strings using template literals like this:  const name = \"John\";  // \"Hello, John!\" `Hello, ${name}!`; Start by creating a variable called greeting.  Next, using template literal syntax, assign a string that says My name is, followed by the botName variable, and ending with a period (.).  Finally, log the greeting variable to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "13", value: "" },
        CSS: { line: "13", value: "" },
        JS: [
          { line: "3", value: "const greeting = `My name is ${botName}.`;" },
          { line: "4", value: "console.log(greeting);" }
        ],
        JSX: { line: "13", value: "" },
        PY: { line: "13", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "4",
    Description: "The next step is to create a few more variables that will be used in future bot messages.  Create a variable called subject and assign it the string value \"JavaScript\".  Then create a variable called topic and assign it the string value \"strings\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "14", value: "" },
        CSS: { line: "14", value: "" },
        JS: [
          { line: "5", value: "const subject = \"JavaScript\";" },
          { line: "6", value: "const topic = \"strings\";" }
        ],
        JSX: { line: "14", value: "" },
        PY: { line: "14", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "5",
    Description: "Now, it's time to use the variables you created in the previous step.  In previous lessons, you learned how to work with template literals like this:  const name = \"John\"; const age = 30;  // My name is John and I am 30 years old. `My name is ${name} and I am ${age} years old.`; Start by creating a sentence variable.  Using template literal syntax, assign the string Today, you will learn about [topic variable goes here] in [subject variable goes here]. to the sentence variable.  You will replace the [topic variable goes here] and [subject variable goes here] placeholders with the topic and subject variables and ${} syntax.  Finally, log the sentence variable to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "15", value: "" },
        CSS: { line: "15", value: "" },
        JS: [
            { line: "7", value: "const sentence = `Today, you will learn about ${topic} in ${subject}.`;" },
            { line: "8", value: "console.log(sentence);" }
          ],
        JSX: { line: "15", value: "" },
        PY: { line: "15", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "6",
    Description: "For this next portion of the project, the bot will teach working with the string length property.  Start by creating a new variable called strLengthIntro.  Then using template literal syntax, assign the string Here is an example of using the length property on the word [subject]. to the strLengthIntro variable.  Replace [subject] with the subject variable like you did earlier.  Finally, log the strLengthIntro variable to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "16", value: "" },
        CSS: { line: "16", value: "" },
        JS: [
            { line: "9", value: "const strLengthIntro = `Here is an example of using the length property on the word ${subject}.`;" },
            { line: "10", value: "console.log(strLengthIntro);" }
          ],
        JSX: { line: "16", value: "" },
        PY: { line: "16", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "7",
    Description: "To get the length of a string, you can use the length property. This property returns the number of characters in a string.  Here is an example:  const greeting = \"Hello, world!\";  // Output: 13 console.log(greeting.length); Start by using the length property to get the length of the subject string and log that value to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "17", value: "" },
        CSS: { line: "17", value: "" },
        JS: { line: "11", value: "console.log(subject.length);" },
        JSX: { line: "17", value: "" },
        PY: { line: "17", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "8",
    Description: "Now it is time to get the length of the topic string.  You can use template literals inside console statements like this:  const developer = \"Jessica\"; console.log(`Hello, my name is ${developer}.`); Start by outputting the message Here is an example of using the length property on the word [topic]. to the console.  Remember to replace [topic] with the topic variable, and use proper template literal syntax as you did in the previous steps.  Then, add a second console.log statement that outputs the length of the topic string to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "18", value: "" },
        CSS: { line: "18", value: "" },
        JS: [
            { line: "12", value: "console.log(`Here is an example of using the length property on the word ${topic}.`);" },
            { line: "13", value: "console.log(topic.length);" }
          ],
        JSX: { line: "18", value: "" },
        PY: { line: "18", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "9",
    Description: "The next part of this workshop is to review accessing characters from a string.  Start by outputting the message Here is an example of accessing the first letter in the word [subject]. to the console.  Remember to replace [subject] with the subject variable and use proper template literal syntax like you did in the previous steps.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "19", value: "" },
        CSS: { line: "19", value: "" },
        JS: { line: "14", value: "console.log(`Here is an example of accessing the first letter in the word ${subject}.`);" },
        JSX: { line: "19", value: "" },
        PY: { line: "19", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "10",
    Description: "In previous lessons, you learned how to access characters in a string like this:  const firstName = \"Jessica\"; // returns \"J\" firstName[0]; Remember that index numbers start at 0, so the first letter in a string will always be at index 0.  Start by adding another console statement.  Inside the console statement, output the first letter of the subject variable using bracket notation and the correct index number.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "20", value: "" },
        CSS: { line: "20", value: "" },
        JS: { line: "15", value: "console.log(subject[0]);" },
        JSX: { line: "20", value: "" },
        PY: { line: "20", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "11",
    Description: "Now it is time to access the second letter of the subject variable.  Start by adding a console statement that outputs the message Here is an example of accessing the second letter in the word [subject]. Remember to replace [subject] with the actual value of the subject variable and use correct template literal syntax.  Then add another console statement that outputs the second letter of the subject variable using bracket notation and the correct index number.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "21", value: "" },
        CSS: { line: "21", value: "" },
        JS: [
            { line: "16", value: "console.log(`Here is an example of accessing the second letter in the word ${subject}.`);" },
            { line: "17", value: "console.log(subject[1]);" }
          ],
        JSX: { line: "21", value: "" },
        PY: { line: "21", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "12",
    Description: "Now it is time to access the last character of a string.  Start by adding another console statement that outputs the message Here is an example of accessing the last letter in the word [subject].  Remember to replace [subject] with the actual value of the subject variable and use correct template literal syntax.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "22", value: "" },
        CSS: { line: "22", value: "" },
        JS: { line: "18", value: "console.log(`Here is an example of accessing the last letter in the word ${subject}.`);" },
        JSX: { line: "22", value: "" },
        PY: { line: "22", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "13",
    Description: "In previous lessons, you learned how to access the last character in a string like this:  const firstName = \"Jessica\";  // returns \"a\" firstName[firstName.length - 1]; string.length - 1 will always give you the last index number for a string.  Create a new variable called lastCharacter and assign it the value of the last character in the subject variable.  Then, log the value of the lastCharacter variable to the console.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "23", value: "" },
        CSS: { line: "23", value: "" },
        JS: [
            { line: "19", value: "const lastCharacter = subject[subject.length - 1];" },
            { line: "20", value: "console.log(lastCharacter);" }
          ],
        JSX: { line: "23", value: "" },
        PY: { line: "23", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "14",
    Description: "For the last part of the workshop, you will review how to find the index position of substring in a string. Remember that a substring is a part of a string.  Start by creating a variable called learningIsFunSentence and assign it the string value of \"Learning is fun.\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "24", value: "" },
        CSS: { line: "24", value: "" },
        JS: { line: "21", value: "const learningIsFunSentence = \"Learning is fun.\";" },
        JSX: { line: "24", value: "" },
        PY: { line: "24", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "15",
    Description: "The next step is to add another console statement that outputs the string \"Here are examples of finding the positions of substrings in the sentence.\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "25", value: "" },
        CSS: { line: "25", value: "" },
        JS: { line: "22", value: "console.log(\"Here are examples of finding the positions of substrings in the sentence.\");" },
        JSX: { line: "25", value: "" },
        PY: { line: "25", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "16",
    Description: "In previous lessons, you learned how to work with the indexOf method like this:  const sentence = \"I love to learn.\";  // returns index 2 console.log(sentence.indexOf(\"love\"));  // returns -1 console.log(sentence.indexOf(\"hate\")); Remember that the indexOf method returns the index position of the first occurrence of a substring in a string. If the substring is not found, it returns -1.  Add a new console statement that outputs the result of using the indexOf method on the learningIsFunSentence variable to find the index position of the substring \"Learning\".",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "26", value: "" },
        CSS: { line: "26", value: "" },
        JS: { line: "26", value: "" },
        JSX: { line: "26", value: "" },
        PY: { line: "26", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "17",
    Description: "Next, you will add a new console statement that outputs the result of using the indexOf method on the learningIsFunSentence variable to find the position of the substring \"fun\".  Below that console statement, add a new console statement that outputs the result of using the indexOf method to find the position of the substring \"learning\".  Take note of what the last console statement outputs.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "27", value: "" },
        CSS: { line: "27", value: "" },
        JS: [
            { line: "23", value: "console.log(learningIsFunSentence.indexOf(\"fun\"));" },
            { line: "24", value: "console.log(learningIsFunSentence.indexOf(\"learning\"));" }
          ],
        JSX: { line: "27", value: "" },
        PY: { line: "27", value: "" }
      }
    }
  },
  {
    Type: "",
    Step: "18",
    Description: "Next, you will add a new console statement that outputs the result of using the indexOf method on the learningIsFunSentence variable to find the position of the substring \"fun\".  Below that console statement, add a new console statement that outputs the result of using the indexOf method to find the position of the substring \"learning\".  Take note of what the last console statement outputs.",
    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
   Editable: false,
    Outputs: { Preview: false, Console: true },
    ConsoleInput: false,
    Status: false,
    Solutions: {
      Editors: {
        HTML: { line: "28", value: "" },
        CSS: { line: "28", value: "" },
        JS: { line: "25", value: "console.log(\"I hope you enjoyed learning today.\");" },
        JSX: { line: "28", value: "" },
        PY: { line: "28", value: "" }
      }
    }
  }
];

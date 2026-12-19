(() => {
  const DISK_ITEMS = [
    {"module":"1_Variables and Strings","order":1,"title":"Build a Greeting Bot","type":"workshop","folder":"1_Build a Greeting Bot (Workshop)","path":"1_Variables and Strings/1_Build a Greeting Bot (Workshop)"},
    {"module":"1_Variables and Strings","order":2,"title":"Build a JavaScript Trivia Bot","type":"lab","folder":"2_Build a JavaScript Trivia Bot (Lab)","path":"1_Variables and Strings/2_Build a JavaScript Trivia Bot (Lab)"},
    {"module":"1_Variables and Strings","order":3,"title":"Build a Sentence Maker","type":"lab","folder":"3_Build a Sentence Maker (Lab)","path":"1_Variables and Strings/3_Build a Sentence Maker (Lab)"},
    {"module":"1_Variables and Strings","order":4,"title":"Build a String Inspector","type":"workshop","folder":"4_Build a String Inspector (Workshop)","path":"1_Variables and Strings/4_Build a String Inspector (Workshop)"},
    {"module":"1_Variables and Strings","order":5,"title":"Build a String Formatter","type":"workshop","folder":"5_Build a String Formatter (Workshop)","path":"1_Variables and Strings/5_Build a String Formatter (Workshop)"},
    {"module":"1_Variables and Strings","order":6,"title":"Build a String Transformer","type":"workshop","folder":"6_Build a String Transformer (Workshop)","path":"1_Variables and Strings/6_Build a String Transformer (Workshop)"},
    {"module":"2_Booleans and Numbers","order":1,"title":"Debug Type Coercion Errors in a Buggy App","type":"lab","folder":"1_Debug Type Coercion Errors in a Buggy App (Lab)","path":"2_Booleans and Numbers/1_Debug Type Coercion Errors in a Buggy App (Lab)"},
    {"module":"2_Booleans and Numbers","order":2,"title":"Debug Increment and Decrement Operator Errors in a Buggy App","type":"lab","folder":"2_Debug Increment and Decrement Operator Errors in a Buggy App (Lab)","path":"2_Booleans and Numbers/2_Debug Increment and Decrement Operator Errors in a Buggy App (Lab)"},
    {"module":"2_Booleans and Numbers","order":3,"title":"Build a Logic Checker App","type":"workshop","folder":"3_Build a Logic Checker App (Workshop)","path":"2_Booleans and Numbers/3_Build a Logic Checker App (Workshop)"},
    {"module":"2_Booleans and Numbers","order":4,"title":"Build a Mathbot","type":"workshop","folder":"4_Build a Mathbot (Workshop)","path":"2_Booleans and Numbers/4_Build a Mathbot (Workshop)"},
    {"module":"2_Booleans and Numbers","order":5,"title":"Build a Fortune Teller","type":"lab","folder":"5_Build a Fortune Teller (Lab)","path":"2_Booleans and Numbers/5_Build a Fortune Teller (Lab)"},
    {"module":"3_Functions","order":1,"title":"Build a Calculator","type":"workshop","folder":"1_Build a Calculator (Workshop)","path":"3_Functions/1_Build a Calculator (Workshop)"},
    {"module":"3_Functions","order":2,"title":"Build a Boolean Check Function","type":"lab","folder":"2_Build a Boolean Check Function (Lab)","path":"3_Functions/2_Build a Boolean Check Function (Lab)"},
    {"module":"3_Functions","order":3,"title":"Build a Loan Qualification Checker","type":"workshop","folder":"3_Build a Loan Qualification Checker (Workshop)","path":"3_Functions/3_Build a Loan Qualification Checker (Workshop)"},
    {"module":"3_Functions","order":4,"title":"Build a Celsius to Fahrenheit Converter","type":"lab","folder":"4_Build a Celsius to Fahrenheit Converter (Lab)","path":"3_Functions/4_Build a Celsius to Fahrenheit Converter (Lab)"},
    {"module":"3_Functions","order":5,"title":"Build a Card Counting Assistant","type":"lab","folder":"5_Build a Card Counting Assistant (Lab)","path":"3_Functions/5_Build a Card Counting Assistant (Lab)"},
    {"module":"3_Functions","order":6,"title":"Build a Leap Year Calculator","type":"lab","folder":"6_Build a Leap Year Calculator (Lab)","path":"3_Functions/6_Build a Leap Year Calculator (Lab)"},
    {"module":"3_Functions","order":7,"title":"Implement the Truncate String Algorithm","type":"lab","folder":"7_Implement the Truncate String Algorithm (Lab)","path":"3_Functions/7_Implement the Truncate String Algorithm (Lab)"},
    {"module":"3_Functions","order":8,"title":"Build a Confirm the Ending Tool","type":"lab","folder":"8_Build a Confirm the Ending Tool (Lab)","path":"3_Functions/8_Build a Confirm the Ending Tool (Lab)"},
    {"module":"4_Arrays","order":1,"title":"Build a Shopping List","type":"workshop","folder":"1_Build a Shopping List (Workshop)","path":"4_Arrays/1_Build a Shopping List (Workshop)"},
    {"module":"4_Arrays","order":2,"title":"Build a Lunch Picker Program","type":"lab","folder":"2_Build a Lunch Picker Program (Lab)","path":"4_Arrays/2_Build a Lunch Picker Program (Lab)"},
    {"module":"4_Arrays","order":3,"title":"Build a Golf Score Translator","type":"lab","folder":"3_Build a Golf Score Translator (Lab)","path":"4_Arrays/3_Build a Golf Score Translator (Lab)"},
    {"module":"5_Objects","order":1,"title":"Build a Wildlife Tracker","type":"workshop","folder":"1_Build a Wildlife Tracker (Workshop)","path":"5_Objects/1_Build a Wildlife Tracker (Workshop)"},
    {"module":"5_Objects","order":2,"title":"Build a Cargo Manifest Validator","type":"lab","folder":"2_Build a Cargo Manifest Validator (Lab)","path":"5_Objects/2_Build a Cargo Manifest Validator (Lab)"},
    {"module":"5_Objects","order":3,"title":"Build a Recipe Tracker","type":"workshop","folder":"3_Build a Recipe Tracker (Workshop)","path":"5_Objects/3_Build a Recipe Tracker (Workshop)"},
    {"module":"5_Objects","order":4,"title":"Build a Quiz Game","type":"lab","folder":"4_Build a Quiz Game (Lab)","path":"5_Objects/4_Build a Quiz Game (Lab)"},
    {"module":"5_Objects","order":5,"title":"Build a Record Collection","type":"lab","folder":"5_Build a Record Collection (Lab)","path":"5_Objects/5_Build a Record Collection (Lab)"},
    {"module":"5_Objects","order":6,"title":"Build an Artifact Provenance Auditor","type":"workshop","folder":"6_Build an Artifact Provenance Auditor (Workshop)","path":"5_Objects/6_Build an Artifact Provenance Auditor (Workshop)"},
    {"module":"6_Loops","order":1,"title":"Build a Factorial Calculator","type":"lab","folder":"1_Build a Factorial Calculator (Lab)","path":"6_Loops/1_Build a Factorial Calculator (Lab)"},
    {"module":"6_Loops","order":2,"title":"Build a String Repeating Function","type":"lab","folder":"2_Build a String Repeating Function (Lab)","path":"6_Loops/2_Build a String Repeating Function (Lab)"},
    {"module":"6_Loops","order":3,"title":"Build a Sentence Analyzer","type":"workshop","folder":"3_Build a Sentence Analyzer (Workshop)","path":"6_Loops/3_Build a Sentence Analyzer (Workshop)"},
    {"module":"6_Loops","order":4,"title":"Build a Longest Word Finder App","type":"lab","folder":"4_Build a Longest Word Finder App (Lab)","path":"6_Loops/4_Build a Longest Word Finder App (Lab)"},
    {"module":"6_Loops","order":5,"title":"Implement the Mutations Algorithm","type":"lab","folder":"5_Implement the Mutations Algorithm (Lab)","path":"6_Loops/5_Implement the Mutations Algorithm (Lab)"},
    {"module":"6_Loops","order":6,"title":"Build a Missing Letter Detector","type":"lab","folder":"6_Build a Missing Letter Detector (Lab)","path":"6_Loops/6_Build a Missing Letter Detector (Lab)"},
    {"module":"6_Loops","order":7,"title":"Build a Profile Lookup","type":"lab","folder":"7_Build a Profile Lookup (Lab)","path":"6_Loops/7_Build a Profile Lookup (Lab)"},
    {"module":"6_Loops","order":8,"title":"Implement the Data Sanitizer Sweep Process","type":"lab","folder":"8_Implement the Data Sanitizer Sweep Process (Lab)","path":"6_Loops/8_Implement the Data Sanitizer Sweep Process (Lab)"},
    {"module":"6_Loops","order":9,"title":"Build a Space Mission Roster","type":"workshop","folder":"9_Build a Space Mission Roster (Workshop)","path":"6_Loops/9_Build a Space Mission Roster (Workshop)"},
    {"module":"6_Loops","order":10,"title":"Implement the Chunky Monkey Algorithm","type":"lab","folder":"10_Implement the Chunky Monkey Algorithm (Lab)","path":"6_Loops/10_Implement the Chunky Monkey Algorithm (Lab)"},
    {"module":"6_Loops","order":11,"title":"Build a Device Loan Ledger","type":"lab","folder":"11_Build a Device Loan Ledger (Lab)","path":"6_Loops/11_Build a Device Loan Ledger (Lab)"},
    {"module":"6_Loops","order":12,"title":"Build a Heritage Library Catalog","type":"workshop","folder":"12_Build a Heritage Library Catalog (Workshop)","path":"6_Loops/12_Build a Heritage Library Catalog (Workshop)"},
    {"module":"6_Loops","order":13,"title":"Build a Smart Pantry Restocker","type":"lab","folder":"13_Build a Smart Pantry Restocker (Lab)","path":"6_Loops/13_Build a Smart Pantry Restocker (Lab)"},
    {"module":"6_Loops","order":14,"title":"Build a Festival Crowd Flow Simulator","type":"workshop","folder":"14_Build a Festival Crowd Flow Simulator (Workshop)","path":"6_Loops/14_Build a Festival Crowd Flow Simulator (Workshop)"},
    {"module":"6_Loops","order":15,"title":"Build a Campus Directory Normalizer","type":"workshop","folder":"15_Build a Campus Directory Normalizer (Workshop)","path":"6_Loops/15_Build a Campus Directory Normalizer (Workshop)"},
    {"module":"6_Loops","order":16,"title":"Build a Proofreading Tool","type":"lab","folder":"16_Build a Proofreading Tool (Lab)","path":"6_Loops/16_Build a Proofreading Tool (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":1,"title":"Build a String Inverter","type":"lab","folder":"1_Build a String Inverter (Lab)","path":"7_JavaScript Fundamentals Review/1_Build a String Inverter (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":2,"title":"Build the Largest Number Finder","type":"lab","folder":"2_Build the Largest Number Finder (Lab)","path":"7_JavaScript Fundamentals Review/2_Build the Largest Number Finder (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":3,"title":"Build a First Element Finder","type":"lab","folder":"3_Build a First Element Finder (Lab)","path":"7_JavaScript Fundamentals Review/3_Build a First Element Finder (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":4,"title":"Implement the Slice and Splice Algorithm","type":"lab","folder":"4_Implement the Slice and Splice Algorithm (Lab)","path":"7_JavaScript Fundamentals Review/4_Implement the Slice and Splice Algorithm (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":5,"title":"Build a Pyramid Generator","type":"lab","folder":"5_Build a Pyramid Generator (Lab)","path":"7_JavaScript Fundamentals Review/5_Build a Pyramid Generator (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":6,"title":"Build a Gradebook App","type":"lab","folder":"6_Build a Gradebook App (Lab)","path":"7_JavaScript Fundamentals Review/6_Build a Gradebook App (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":7,"title":"Restore a Coherent Narrative from an Array of Story Fragments","type":"lab","folder":"7_Restore a Coherent Narrative from an Array of Story Fragments (Lab)","path":"7_JavaScript Fundamentals Review/7_Restore a Coherent Narrative from an Array of Story Fragments (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":8,"title":"Build a Title Case Converter","type":"lab","folder":"8_Build a Title Case Converter (Lab)","path":"7_JavaScript Fundamentals Review/8_Build a Title Case Converter (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":9,"title":"Implement a Falsy Remover","type":"lab","folder":"9_Implement a Falsy Remover (Lab)","path":"7_JavaScript Fundamentals Review/9_Implement a Falsy Remover (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":10,"title":"Build an Inventory Management Program","type":"lab","folder":"10_Build an Inventory Management Program (Lab)","path":"7_JavaScript Fundamentals Review/10_Build an Inventory Management Program (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":11,"title":"Implement a Unique Sorted Union","type":"lab","folder":"11_Implement a Unique Sorted Union (Lab)","path":"7_JavaScript Fundamentals Review/11_Implement a Unique Sorted Union (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":12,"title":"Build a Password Generator App","type":"lab","folder":"12_Build a Password Generator App (Lab)","path":"7_JavaScript Fundamentals Review/12_Build a Password Generator App (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":13,"title":"Design a Sum All Numbers Algorithm","type":"lab","folder":"13_Design a Sum All Numbers Algorithm (Lab)","path":"7_JavaScript Fundamentals Review/13_Design a Sum All Numbers Algorithm (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":14,"title":"Implement a DNA Pair Generator","type":"lab","folder":"14_Implement a DNA Pair Generator (Lab)","path":"7_JavaScript Fundamentals Review/14_Implement a DNA Pair Generator (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":15,"title":"Implement an HTML Entity Converter","type":"lab","folder":"15_Implement an HTML Entity Converter (Lab)","path":"7_JavaScript Fundamentals Review/15_Implement an HTML Entity Converter (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":16,"title":"Build an Odd Fibonacci Sum Calculator","type":"lab","folder":"16_Build an Odd Fibonacci Sum Calculator (Lab)","path":"7_JavaScript Fundamentals Review/16_Build an Odd Fibonacci Sum Calculator (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":17,"title":"Implement an Element Skipper","type":"lab","folder":"17_Implement an Element Skipper (Lab)","path":"7_JavaScript Fundamentals Review/17_Implement an Element Skipper (Lab)"},
    {"module":"7_JavaScript Fundamentals Review","order":18,"title":"Build a Playlist Remix Engine","type":"lab","folder":"18_Build a Playlist Remix Engine (Lab)","path":"7_JavaScript Fundamentals Review/18_Build a Playlist Remix Engine (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":1,"title":"Build a Library Manager","type":"workshop","folder":"1_Build a Library Manager (Workshop)","path":"8_Higher Order Functions and Callbacks/1_Build a Library Manager (Workshop)"},
    {"module":"8_Higher Order Functions and Callbacks","order":2,"title":"Build a Book Organizer","type":"lab","folder":"2_Build a Book Organizer (Lab)","path":"8_Higher Order Functions and Callbacks/2_Build a Book Organizer (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":3,"title":"Implement a Sorted Index Finder","type":"lab","folder":"3_Implement a Sorted Index Finder (Lab)","path":"8_Higher Order Functions and Callbacks/3_Implement a Sorted Index Finder (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":4,"title":"Build a Symmetric Difference Function","type":"lab","folder":"4_Build a Symmetric Difference Function (Lab)","path":"8_Higher Order Functions and Callbacks/4_Build a Symmetric Difference Function (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":5,"title":"Implement a Value Remover Function","type":"lab","folder":"5_Implement a Value Remover Function (Lab)","path":"8_Higher Order Functions and Callbacks/5_Implement a Value Remover Function (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":6,"title":"Implement a Matching Object Filter","type":"lab","folder":"6_Implement a Matching Object Filter (Lab)","path":"8_Higher Order Functions and Callbacks/6_Implement a Matching Object Filter (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":7,"title":"Implement a Range-Based LCM Calculator","type":"lab","folder":"7_Implement a Range-Based LCM Calculator (Lab)","path":"8_Higher Order Functions and Callbacks/7_Implement a Range-Based LCM Calculator (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":8,"title":"Create a Deep Flattening Tool","type":"lab","folder":"8_Create a Deep Flattening Tool (Lab)","path":"8_Higher Order Functions and Callbacks/8_Create a Deep Flattening Tool (Lab)"},
    {"module":"8_Higher Order Functions and Callbacks","order":9,"title":"Build an All-True Property Validator","type":"lab","folder":"9_Build an All-True Property Validator (Lab)","path":"8_Higher Order Functions and Callbacks/9_Build an All-True Property Validator (Lab)"},
    {"module":"9_DOM Manipulation and Events","order":1,"title":"Build an Emoji Reactor","type":"workshop","folder":"1_Build an Emoji Reactor (Workshop)","path":"9_DOM Manipulation and Events/1_Build an Emoji Reactor (Workshop)"},
    {"module":"9_DOM Manipulation and Events","order":2,"title":"Build a Favorite Icon Toggler","type":"lab","folder":"2_Build a Favorite Icon Toggler (Lab)","path":"9_DOM Manipulation and Events/2_Build a Favorite Icon Toggler (Lab)"},
    {"module":"9_DOM Manipulation and Events","order":3,"title":"Build a Music Instrument Filter","type":"workshop","folder":"3_Build a Music Instrument Filter (Workshop)","path":"9_DOM Manipulation and Events/3_Build a Music Instrument Filter (Workshop)"},
    {"module":"9_DOM Manipulation and Events","order":4,"title":"Build a Real Time Counter","type":"lab","folder":"4_Build a Real Time Counter (Lab)","path":"9_DOM Manipulation and Events/4_Build a Real Time Counter (Lab)"},
    {"module":"9_DOM Manipulation and Events","order":5,"title":"Build a Lightbox Viewer","type":"lab","folder":"5_Build a Lightbox Viewer (Lab)","path":"9_DOM Manipulation and Events/5_Build a Lightbox Viewer (Lab)"},
    {"module":"9_DOM Manipulation and Events","order":6,"title":"Build a Rock, Paper, Scissors Game","type":"workshop","folder":"6_Build a Rock, Paper, Scissors Game (Workshop)","path":"9_DOM Manipulation and Events/6_Build a Rock, Paper, Scissors Game (Workshop)"},
    {"module":"9_DOM Manipulation and Events","order":7,"title":"Build a Set of Football Team Cards","type":"lab","folder":"7_Build a Set of Football Team Cards (Lab)","path":"9_DOM Manipulation and Events/7_Build a Set of Football Team Cards (Lab)"},
    {"module":"10_JavaScript and Accessibility","order":1,"title":"Build a Planets Tablist","type":"workshop","folder":"1_Build a Planets Tablist (Workshop)","path":"10_JavaScript and Accessibility/1_Build a Planets Tablist (Workshop)"},
    {"module":"10_JavaScript and Accessibility","order":2,"title":"Build a Theme Switcher","type":"lab","folder":"2_Build a Theme Switcher (Lab)","path":"10_JavaScript and Accessibility/2_Build a Theme Switcher (Lab)"},
    {"module":"11_Debugging","order":1,"title":"Build a Library Book Search","type":"workshop","folder":"1_Build a Library Book Search (Workshop)","path":"11_Debugging/1_Build a Library Book Search (Workshop)"},
    {"module":"11_Debugging","order":2,"title":"Debugging a Registration Form","type":"workshop","folder":"2_Debugging a Registration Form (Workshop)","path":"11_Debugging/2_Debugging a Registration Form (Workshop)"},
    {"module":"11_Debugging","order":3,"title":"Debug a Random Background Color Changer","type":"lab","folder":"3_Debug a Random Background Color Changer (Lab)","path":"11_Debugging/3_Debug a Random Background Color Changer (Lab)"},
    {"module":"12_Basic Regex","order":1,"title":"Build a Spam Filter","type":"workshop","folder":"1_Build a Spam Filter (Workshop)","path":"12_Basic Regex/1_Build a Spam Filter (Workshop)"},
    {"module":"12_Basic Regex","order":2,"title":"Build a Palindrome Checker","type":"lab","folder":"2_Build a Palindrome Checker (Lab)","path":"12_Basic Regex/2_Build a Palindrome Checker (Lab)"},
    {"module":"12_Basic Regex","order":3,"title":"Build a RegEx Sandbox","type":"lab","folder":"3_Build a RegEx Sandbox (Lab)","path":"12_Basic Regex/3_Build a RegEx Sandbox (Lab)"},
    {"module":"12_Basic Regex","order":4,"title":"Implement a Pig Latin Translator","type":"lab","folder":"4_Implement a Pig Latin Translator (Lab)","path":"12_Basic Regex/4_Implement a Pig Latin Translator (Lab)"},
    {"module":"12_Basic Regex","order":5,"title":"Build a Smart Word Replacement Function","type":"lab","folder":"5_Build a Smart Word Replacement Function (Lab)","path":"12_Basic Regex/5_Build a Smart Word Replacement Function (Lab)"},
    {"module":"12_Basic Regex","order":6,"title":"Build a Markdown to HTML Converter","type":"lab","folder":"6_Build a Markdown to HTML Converter (Lab)","path":"12_Basic Regex/6_Build a Markdown to HTML Converter (Lab)"},
    {"module":"13_Form Validation","order":1,"title":"Build an Envelope Budget App","type":"workshop","folder":"1_Build an Envelope Budget App (Workshop)","path":"13_Form Validation/1_Build an Envelope Budget App (Workshop)"},
    {"module":"13_Form Validation","order":2,"title":"Build a Customer Complaint Form","type":"lab","folder":"2_Build a Customer Complaint Form (Lab)","path":"13_Form Validation/2_Build a Customer Complaint Form (Lab)"},
    {"module":"14_Dates","order":1,"title":"Build a Date Conversion Program","type":"lab","folder":"1_Build a Date Conversion Program (Lab)","path":"14_Dates/1_Build a Date Conversion Program (Lab)"},
    {"module":"15_Audio and Video Events","order":1,"title":"Build a Music Player","type":"workshop","folder":"1_Build a Music Player (Workshop)","path":"15_Audio and Video Events/1_Build a Music Player (Workshop)"},
    {"module":"15_Audio and Video Events","order":2,"title":"Build a Drum Machine","type":"lab","folder":"2_Build a Drum Machine (Lab)","path":"15_Audio and Video Events/2_Build a Drum Machine (Lab)"},
    {"module":"16_Maps and Sets","order":1,"title":"Build a Plant Nursery Catalog","type":"workshop","folder":"1_Build a Plant Nursery Catalog (Workshop)","path":"16_Maps and Sets/1_Build a Plant Nursery Catalog (Workshop)"},
    {"module":"16_Maps and Sets","order":2,"title":"Build a Voting System","type":"lab","folder":"2_Build a Voting System (Lab)","path":"16_Maps and Sets/2_Build a Voting System (Lab)"},
    {"module":"17_localStorage and CRUD Operations","order":1,"title":"Build a Todo App using Local Storage","type":"workshop","folder":"1_Build a Todo App using Local Storage (Workshop)","path":"17_localStorage and CRUD Operations/1_Build a Todo App using Local Storage (Workshop)"},
    {"module":"18_Classes","order":1,"title":"Build a Shopping Cart","type":"workshop","folder":"1_Build a Shopping Cart (Workshop)","path":"18_Classes/1_Build a Shopping Cart (Workshop)"},
    {"module":"18_Classes","order":2,"title":"Build a Project Idea Board","type":"lab","folder":"2_Build a Project Idea Board (Lab)","path":"18_Classes/2_Build a Project Idea Board (Lab)"},
    {"module":"18_Classes","order":3,"title":"Build a Bank Account Management Program","type":"lab","folder":"3_Build a Bank Account Management Program (Lab)","path":"18_Classes/3_Build a Bank Account Management Program (Lab)"},
    {"module":"19_Recursion","order":1,"title":"Build a Countup","type":"workshop","folder":"1_Build a Countup (Workshop)","path":"19_Recursion/1_Build a Countup (Workshop)"},
    {"module":"19_Recursion","order":2,"title":"Build a Countdown","type":"lab","folder":"2_Build a Countdown (Lab)","path":"19_Recursion/2_Build a Countdown (Lab)"},
    {"module":"19_Recursion","order":3,"title":"Build a Range of Numbers Generator","type":"lab","folder":"3_Build a Range of Numbers Generator (Lab)","path":"19_Recursion/3_Build a Range of Numbers Generator (Lab)"},
    {"module":"19_Recursion","order":4,"title":"Build a Permutation Generator","type":"lab","folder":"4_Build a Permutation Generator (Lab)","path":"19_Recursion/4_Build a Permutation Generator (Lab)"},
    {"module":"20_Data Structures","order":1,"title":"Build a Linked List","type":"workshop","folder":"1_Build a Linked List (Workshop)","path":"20_Data Structures/1_Build a Linked List (Workshop)"},
    {"module":"20_Data Structures","order":2,"title":"Implement Linked List Operations","type":"lab","folder":"2_Implement Linked List Operations (Lab)","path":"20_Data Structures/2_Implement Linked List Operations (Lab)"},
    {"module":"20_Data Structures","order":3,"title":"Implement a Stack","type":"lab","folder":"3_Implement a Stack (Lab)","path":"20_Data Structures/3_Implement a Stack (Lab)"},
    {"module":"20_Data Structures","order":4,"title":"Implement a Queue","type":"lab","folder":"4_Implement a Queue (Lab)","path":"20_Data Structures/4_Implement a Queue (Lab)"},
    {"module":"21_Algorithms","order":1,"title":"Implement the Binary Search Algorithm","type":"workshop","folder":"1_Implement the Binary Search Algorithm (Workshop)","path":"21_Algorithms/1_Implement the Binary Search Algorithm (Workshop)"},
    {"module":"21_Algorithms","order":2,"title":"Implement the Merge Sort Algorithm","type":"workshop","folder":"2_Implement the Merge Sort Algorithm (Workshop)","path":"21_Algorithms/2_Implement the Merge Sort Algorithm (Workshop)"},
    {"module":"21_Algorithms","order":3,"title":"Implement the Selection Sort Algorithm","type":"lab","folder":"3_Implement the Selection Sort Algorithm (Lab)","path":"21_Algorithms/3_Implement the Selection Sort Algorithm (Lab)"},
    {"module":"21_Algorithms","order":4,"title":"Implement the Quicksort Algorithm","type":"lab","folder":"4_Implement the Quicksort Algorithm (Lab)","path":"21_Algorithms/4_Implement the Quicksort Algorithm (Lab)"},
    {"module":"21_Algorithms","order":5,"title":"Implement the Insertion Sort Algorithm","type":"lab","folder":"5_Implement the Insertion Sort Algorithm (Lab)","path":"21_Algorithms/5_Implement the Insertion Sort Algorithm (Lab)"},
    {"module":"22_Graphs and Trees","order":1,"title":"Implement the Shortest Path Algorithm","type":"workshop","folder":"1_Implement the Shortest Path Algorithm (Workshop)","path":"22_Graphs and Trees/1_Implement the Shortest Path Algorithm (Workshop)"},
    {"module":"22_Graphs and Trees","order":2,"title":"Build an Adjacency List to Matrix Converter","type":"lab","folder":"2_Build an Adjacency List to Matrix Converter (Lab)","path":"22_Graphs and Trees/2_Build an Adjacency List to Matrix Converter (Lab)"},
    {"module":"22_Graphs and Trees","order":3,"title":"Implement the Breadth-First Search Algorithm","type":"workshop","folder":"3_Implement the Breadth-First Search Algorithm (Workshop)","path":"22_Graphs and Trees/3_Implement the Breadth-First Search Algorithm (Workshop)"},
    {"module":"22_Graphs and Trees","order":4,"title":"Implement the Depth-First Search Algorithm","type":"lab","folder":"4_Implement the Depth-First Search Algorithm (Lab)","path":"22_Graphs and Trees/4_Implement the Depth-First Search Algorithm (Lab)"},
    {"module":"22_Graphs and Trees","order":5,"title":"Implement the N-Queens Algorithm","type":"lab","folder":"5_Implement the N-Queens Algorithm (Lab)","path":"22_Graphs and Trees/5_Implement the N-Queens Algorithm (Lab)"},
    {"module":"23_Dynamic Programming","order":1,"title":"Build an Nth Fibonacci Number Calculator","type":"lab","folder":"1_Build an Nth Fibonacci Number Calculator (Lab)","path":"23_Dynamic Programming/1_Build an Nth Fibonacci Number Calculator (Lab)"},
    {"module":"23_Dynamic Programming","order":2,"title":"Build a Prime Number Sum Calculator","type":"lab","folder":"2_Build a Prime Number Sum Calculator (Lab)","path":"23_Dynamic Programming/2_Build a Prime Number Sum Calculator (Lab)"},
    {"module":"24_Functional Programming","order":1,"title":"Build a Recipe Ingredient Converter","type":"workshop","folder":"1_Build a Recipe Ingredient Converter (Workshop)","path":"24_Functional Programming/1_Build a Recipe Ingredient Converter (Workshop)"},
    {"module":"24_Functional Programming","order":2,"title":"Build an Optional Arguments Sum Function","type":"lab","folder":"2_Build an Optional Arguments Sum Function (Lab)","path":"24_Functional Programming/2_Build an Optional Arguments Sum Function (Lab)"},
    {"module":"24_Functional Programming","order":3,"title":"Build a Sorting Visualizer","type":"lab","folder":"3_Build a Sorting Visualizer (Lab)","path":"24_Functional Programming/3_Build a Sorting Visualizer (Lab)"},
    {"module":"25_Asynchronous JavaScript","order":1,"title":"Build an fCC Forum Leaderboard","type":"lab","folder":"1_Build an fCC Forum Leaderboard (Lab)","path":"25_Asynchronous JavaScript/1_Build an fCC Forum Leaderboard (Lab)"},
    {"module":"25_Asynchronous JavaScript","order":2,"title":"Build a Weather App","type":"lab","folder":"2_Build a Weather App (Lab)","path":"25_Asynchronous JavaScript/2_Build a Weather App (Lab)"}
  ];

  const rawData =
    (Array.isArray(window.PROJECTS_DATA) && window.PROJECTS_DATA) ||
    (Array.isArray(window.JS_PROJECTS_DATA) && window.JS_PROJECTS_DATA) ||
    DISK_ITEMS;

  const container = document.getElementById("projects-container");
  const summary = document.getElementById("summary");
  const buttons = [...document.querySelectorAll(".tab-btn[data-filter]")];
  if (!container) return;

  let activeFilter = "all";

  const items = rawData.map((item) => ({
    title: item.title || item.name || item.folder || "",
    type: String(item.type || "project").toLowerCase(),
    module: item.module || (item.path ? String(item.path).split("/")[0] : "Outros"),
    path: item.path || item.folder || "",
    order: item.order ?? 0
  }));

  const render = () => {
    const filtered = activeFilter === "all"
      ? items
      : items.filter((p) => p.type === activeFilter);

    if (summary) {
      const wsCount = items.filter((p) => p.type === "workshop").length;
      const labCount = items.filter((p) => p.type === "lab").length;
      summary.textContent = `Total: ${items.length} | Workshops: ${wsCount} | Labs: ${labCount} | Visíveis: ${filtered.length}`;
    }

    const groups = new Map();
    for (const p of filtered) {
      if (!groups.has(p.module)) groups.set(p.module, []);
      groups.get(p.module).push(p);
    }

    container.innerHTML = "";
    for (const [mod, list] of groups.entries()) {
      const section = document.createElement("section");
      section.className = "module-section";

      const h2 = document.createElement("h2");
      h2.textContent = mod;
      section.appendChild(h2);

      const ul = document.createElement("ul");
      for (const p of list) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `./${encodeURI(p.path)}/index.html`;
        a.textContent = p.title;

        const badge = document.createElement("span");
        badge.className = `badge badge-${p.type}`;
        badge.textContent = p.type;

        li.append(a, " ", badge);
        ul.appendChild(li);
      }

      section.appendChild(ul);
      container.appendChild(section);
    }
  };

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      for (const b of buttons) b.classList.toggle("active", b === btn);
      render();
    });
  }

  render();
})();

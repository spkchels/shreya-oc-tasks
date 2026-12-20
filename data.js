/**
 * Default task list, grouped. Edit here to change the starting list.
 * "Reset everything" in the app rebuilds from this file.
 * Optional field s: small subtitle shown under the task name.
 * renames: old title -> new title, so saved notes and status follow a renamed task.
 */
window.TASKLIST = {
  groups: [
    { id: "wb", label: "Workbooks" },
    { id: "online", label: "Online homework" },
    { id: "challenge", label: "Challenge" },
    { id: "supp", label: "OCTTC supplementary tests" },
    { id: "read", label: "Reading and English" },
    { id: "mr", label: "Maths" },
    { id: "ts", label: "Thinking Skills" },
    { id: "write", label: "Writing" }
  ],

  tasks: [
    { g: "wb", t: "Vocabulary" },
    { g: "wb", t: "Writing" },
    { g: "wb", t: "Mathematics" },
    { g: "wb", t: "Thinking Skills" },
    { g: "wb", t: "Mathematical Reasoning" },
    { g: "wb", t: "English" },
    { g: "wb", t: "English Extension" },
    { g: "wb", t: "Novel Study" },
    { g: "wb", t: "OCTTC English" },
    { g: "wb", t: "OCTTC Mathematics" },
    { g: "wb", t: "OCTTC Thinking Skills" },

    { g: "online", t: "Supplementary Mathematics online test" },
    { g: "online", t: "Mathematics online test" },
    { g: "online", t: "Thinking Skills online test" },
    { g: "online", t: "Vocabulary online test" },
    { g: "online", t: "English Extension online test" },

    { g: "challenge", t: "Mathematics Challenge", s: "OCTTC Challenge test" },
    { g: "challenge", t: "Thinking Skills Challenge", s: "OCTTC Challenge test" },
    { g: "challenge", t: "Reading Challenge", s: "OCTTC Challenge test" },

    { g: "supp", t: "Reading online supplementary test", s: "OCTTC" },
    { g: "supp", t: "Mathematics online supplementary test", s: "OCTTC" },
    { g: "supp", t: "Thinking Skills online supplementary test", s: "OCTTC" },

    { g: "read", t: "English ChatGPT tests, then the OC test" },
    { g: "read", t: "Reading 310 (Pre-Uni)" },
    { g: "read", t: "Read descriptions" },

    { g: "mr", t: "Mathematics ChatGPT tests, then the OC test" },

    { g: "ts", t: "Thinking Skills ChatGPT tests, then the OC test" },

    { g: "write", t: "Writing practice (print Amma topic)" }
  ],

  /** Old title -> new title (bank titles are handled in app.js). */
  renames: {
    "Vocab wb": "Vocabulary",
    "Writing B": "Writing",
    "Math wb": "Mathematics",
    "TS wb": "Thinking Skills",
    "MR wb": "Mathematical Reasoning",
    "English wb": "English",
    "EE wb": "English Extension",
    "Novel study wb": "Novel Study",
    "OCTTC English wb": "OCTTC English",
    "OCTTC Math wb": "OCTTC Mathematics",
    "OCTTC Thinking Skills wb": "OCTTC Thinking Skills",
    "SM online test": "Supplementary Mathematics online test",
    "Math online test": "Mathematics online test",
    "TS online test": "Thinking Skills online test",
    "Vocab English online test": "Vocabulary online test",
    "EE online test": "English Extension online test",
    "OCTTC Challenge test: Math": "Mathematics Challenge",
    "OCTTC Challenge test: TS": "Thinking Skills Challenge",
    "OCTTC Challenge test: Reading": "Reading Challenge",
    "OCTTC reading online supplementary test": "Reading online supplementary test",
    "OCTTC math online supplementary test": "Mathematics online supplementary test",
    "OCTTC TS online supplementary test": "Thinking Skills online supplementary test",
    "Math ChatGPT tests, then the OC test": "Mathematics ChatGPT tests, then the OC test",
    "TS ChatGPT tests, then the OC test": "Thinking Skills ChatGPT tests, then the OC test"
  }
};

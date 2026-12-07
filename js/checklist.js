(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OssKit = Object.assign(root.OssKit || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var CHECKLIST = [
    {
      id: "readme",
      filename: "README",
      why: "This is the front door. It tells a visitor what the project is, who it is for, and how to install and run it. People leave when that answer is missing.",
    },
    {
      id: "license",
      filename: "LICENSE",
      why: "A public repository is not permission to use the code. Without a license, copyright stays with the author, and other people cannot legally use, change, or share the work.",
    },
    {
      id: "contributing",
      filename: "CONTRIBUTING",
      why: "This is the welcome note for collaborators. It says where to ask a question, how to propose a change, and what you want in a pull request.",
    },
    {
      id: "code-of-conduct",
      filename: "CODE_OF_CONDUCT",
      why: "This sets the expected behavior for the community and tells people how to report harmful behavior. It gives you a standard to point to when strangers show up.",
    },
    {
      id: "gitignore",
      filename: ".gitignore",
      why: "This lists files Git should not save, such as build output, editor settings, and secret keys. It keeps the history smaller and keeps passwords out of the repository.",
    },
  ];

  return { CHECKLIST: CHECKLIST };
});

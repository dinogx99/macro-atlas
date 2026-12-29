# <img src="assets/readme/icon.svg" width="36" alt="Macro Atlas icon"> Macro Atlas

Organize VBA and VBScript snippets by process and field. Select a saved macro to copy its code to the clipboard.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero.svg">
  <img src="assets/readme/hero.gif" width="100%" alt="A saved Greeting snippet is copied to the clipboard.">
</picture>

## From a greeting to a reusable step

1. Create a macro called **Greeting** and save this line.

   ~~~vb
   MsgBox "Hello"
   ~~~

2. Create a process named **Demo**. Add a field and assign **Greeting** to it.
3. Use the play action, then paste into a text editor to inspect the snippet.

**The play action copies text.** The browser never executes a macro.

## Start the workspace

Use Node.js 22.12+ and npm. Run the following from the project directory, then open the local URL printed by Vite.

~~~sh
npm install
npm run dev
~~~

For static hosting, run `npm run build` and serve `dist/` over HTTPS. Clipboard access requires localhost or HTTPS.

## Where snippets live

This React app stores macros and process definitions in browser local storage for the current origin. A different port or browser has its own library. Clearing site data removes the saved work. Keep backups and exclude credentials and private code.

[Static banner](assets/readme/hero.svg)

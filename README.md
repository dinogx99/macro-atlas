# Macro Atlas

A local React workspace for organizing VBA and VBScript snippets into reusable processes.

## Start locally

Use Node.js 22.12+ and npm. From this directory run

~~~sh
npm install
npm run dev
~~~

Open the local URL shown by Vite. Use **npm run build** to produce a static site in dist.

## Try a workflow

Create a macro called **Greeting** with the line `MsgBox "Hello"`. Save it, create a process called **Demo** and assign the macro to a field. The play action copies text to your clipboard. The browser does not execute scripts.

Snippets and process definitions live in this browser's local storage for the current origin. Clearing site data removes them. Keep separate backups and avoid storing credentials or private code. Clipboard access requires localhost or HTTPS.

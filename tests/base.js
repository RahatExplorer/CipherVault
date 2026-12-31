/* where the site runs. run.js starts its own server and sets BASE; a script started by hand uses port 4321 */
process.env.BASE??='http://localhost:4321';

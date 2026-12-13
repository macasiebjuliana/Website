// Safe version of your menu toggle. Add it to script.js (replace the old snippet).
// Your HTML has no #menu-icon yet, so the old code threw an error and stopped the
// rest of script.js (including the modal) from running.
let menuIcon = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navbar');

if (menuIcon && navbar) {
    menuIcon.onclick = () => {          // was "onlick" (typo)
        menuIcon.classList.toggle('bx-x'); // toggle ONE class; spaces aren't allowed
        navbar.classList.toggle('active');
    };
}
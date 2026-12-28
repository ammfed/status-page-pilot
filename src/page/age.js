// A page that nobody builds again cannot notice its age, so the reader's clock decides.
const DAY = 24 * 60 * 60 * 1000;
const note = document.querySelector(".old");
const readAt = Date.parse(note.querySelector("time").dateTime);

function showWhenOld() {
  note.hidden = Date.now() - readAt <= DAY;
}

showWhenOld();
// The page can stay open for days, such as on the screen of a meeting room.
setInterval(showWhenOld, 60_000);

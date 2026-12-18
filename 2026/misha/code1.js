const today = new Date();
const currentDay = today.getDate();

for (let i = 1; i <= 24; i++) {
    const el = document.getElementById(i);

    el.addEventListener("click", function() {
        if (i <= currentDay) {
            el.classList.toggle("open");
        } else {
            alert("This present is not ready yet!");
        }
    });
}
const days = [
    "Dushanba",
    "Seshanba",
    "Chorshanba",
    "Payshanba",
    "Juma",
    "Shanba"
];

const lessons = [
    { number: 1, time: "08:30 – 09:50" },
    { number: 2, time: "10:00 – 11:20" },
    { number: 3, time: "12:00 – 13:20" },
    { number: 4, time: "13:30 – 14:50" },
    { number: 5, time: "15:00 – 16:20" },
    { number: 6, time: "16:30 – 17:50" }
];

let scheduleData = {};
let editMode = false;
let currentDayIndex = 0;

const scheduleBody = document.getElementById("scheduleBody");
const mobileDayName = document.getElementById("mobileDayName");
const dayCounter = document.getElementById("dayCounter");
const mobileLessons = document.getElementById("mobileLessons");
const viewBtn = document.getElementById("viewBtn");
const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");
const modeText = document.getElementById("modeText");
const prevDay = document.getElementById("prevDay");
const nextDay = document.getElementById("nextDay");

function getKey(lessonNumber, dayIndex) {
    return `${lessonNumber}-${dayIndex}`;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function renderDesktopSchedule() {
    scheduleBody.innerHTML = "";

    lessons.forEach(lesson => {
        const row = document.createElement("tr");

        const lessonCell = document.createElement("td");
        lessonCell.innerHTML = `
            <div class="lesson-number">${lesson.number}-para</div>
            <div class="lesson-time">${lesson.time}</div>
        `;
        row.appendChild(lessonCell);

        days.forEach((day, dayIndex) => {
            const cell = document.createElement("td");
            const key = getKey(lesson.number, dayIndex);
            const value = scheduleData[key] || "";

            // Rang faqat ko‘rish rejimida beriladi
            if (!editMode && value.trim() !== "") {
                cell.classList.add("filled-cell");
            }

            if (editMode) {
                const textarea = document.createElement("textarea");
                textarea.className = "schedule-input";
                textarea.placeholder = "Fan nomi yoki ma'lumot...";
                textarea.value = value;

                textarea.addEventListener("input", function () {
                    scheduleData[key] = this.value;
                });

                cell.appendChild(textarea);
            } else {
                const content = document.createElement("div");
                content.className = "lesson-content";
                content.innerHTML = value
                    ? escapeHtml(value)
                    : "—";
                cell.appendChild(content);
            }

            row.appendChild(cell);
        });

        scheduleBody.appendChild(row);
    });
}

function renderMobileSchedule() {
    const day = days[currentDayIndex];

    mobileDayName.textContent = day.toUpperCase();
    dayCounter.textContent =
        `${currentDayIndex + 1} / ${days.length}`;

    mobileLessons.innerHTML = "";

    lessons.forEach(lesson => {
        const key = getKey(lesson.number, currentDayIndex);
        const value = scheduleData[key] || "";

        const card = document.createElement("div");
        card.className = "mobile-lesson-card";

        // Rang faqat ko‘rish rejimida beriladi
        if (!editMode && value.trim() !== "") {
            card.classList.add("filled-card");
        }

        const top = document.createElement("div");
        top.className = "mobile-lesson-top";

        top.innerHTML = `
            <div class="mobile-lesson-number">
                ${lesson.number}-para
            </div>
            <div class="mobile-lesson-time">
                ${lesson.time}
            </div>
        `;

        const content = document.createElement("div");
        content.className = "mobile-lesson-content";

        if (editMode) {
            const textarea = document.createElement("textarea");

            textarea.className = "schedule-input";
            textarea.placeholder =
                "Fan nomi yoki ma'lumot kiriting...";
            textarea.value = value;

            textarea.addEventListener("input", function () {
                scheduleData[key] = this.value;
            });

            content.appendChild(textarea);

        } else {

            if (value.trim() !== "") {
                content.innerHTML = escapeHtml(value);
            } else {
                content.textContent = "Dars kiritilmagan";
                content.classList.add("empty");
            }
        }

        card.appendChild(top);
        card.appendChild(content);

        mobileLessons.appendChild(card);
    });
}

function renderAll() {
    renderDesktopSchedule();
    renderMobileSchedule();
}

function loadScheduleFromFile() {

    fetch("darslar.txt?time=" + Date.now())
        .then(response => {

            if (!response.ok) {
                throw new Error("darslar.txt topilmadi");
            }

            return response.text();
        })
        .then(text => {

            scheduleData = {};

            const lines = text.split(/\r?\n/);

            lines.forEach(line => {

                line = line.trim();

                if (!line) return;

                const index = line.indexOf("=");

                if (index === -1) return;

                const key =
                    line.substring(0, index).trim();

                const value =
                    line.substring(index + 1);

                scheduleData[key] = value;
            });

            renderAll();
        })
        .catch(error => {

            console.log(error);

            scheduleData = {};

            renderAll();
        });
}

function setViewMode() {

    editMode = false;

    viewBtn.classList.add("active");
    editBtn.classList.remove("active");

    saveBtn.style.display = "none";

    modeText.textContent = "Ko‘rish rejimi";

    renderAll();
}

function setEditMode() {

    editMode = true;

    viewBtn.classList.remove("active");
    editBtn.classList.add("active");

    saveBtn.style.display = "inline-block";

    modeText.textContent =
        "Tahrirlash rejimi — ma'lumotlarni kiriting";

    renderAll();
}

function saveSchedule() {

    const data = Object.entries(scheduleData)
        .filter(([key, value]) => value.trim() !== "")
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");

    fetch("save.php", {
        method: "POST",
        headers: {
            "Content-Type":
                "application/x-www-form-urlencoded"
        },
        body: "data=" + encodeURIComponent(data)
    })
    .then(response => response.json())
    .then(result => {

        if (!result.success) {
            throw new Error(result.message);
        }

        editMode = false;

        viewBtn.classList.add("active");
        editBtn.classList.remove("active");

        saveBtn.style.display = "none";

        modeText.textContent =
            "Ma'lumotlar muvaffaqiyatli saqlandi ✓";

        renderAll();

    })
    .catch(error => {

        console.error(error);

        alert(
            "Saqlashda xatolik: " +
            error.message
        );
    });
}

prevDay.addEventListener("click", function () {

    currentDayIndex--;

    if (currentDayIndex < 0) {
        currentDayIndex = days.length - 1;
    }

    renderMobileSchedule();
});

nextDay.addEventListener("click", function () {

    currentDayIndex++;

    if (currentDayIndex >= days.length) {
        currentDayIndex = 0;
    }

    renderMobileSchedule();
});

viewBtn.addEventListener("click", setViewMode);
editBtn.addEventListener("click", setEditMode);
saveBtn.addEventListener("click", saveSchedule);

saveBtn.style.display = "none";

// Sayt ochilganda ma’lumotlarni darslar.txt dan oladi
loadScheduleFromFile();

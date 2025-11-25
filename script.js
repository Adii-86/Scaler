let currentDate = new Date();
let selectedDate = null;
let eventsObj = {}; // Store events: { "2023-10-25": [ {title, start, end} ] }

const monthYearEl = document.getElementById("monthYear");
const calendarGridEl = document.getElementById("calendarGrid");
const selectedDateDisplayEl = document.getElementById("selectedDateDisplay");
const eventListEl = document.getElementById("eventList");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// Modal Elements
const addEventBtn = document.getElementById("addEventBtn");
const eventModal = document.getElementById("eventModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const saveEventBtn = document.getElementById("saveEventBtn");
const eventTitleInput = document.getElementById("eventTitle");
const startTimeInput = document.getElementById("startTime");
const endTimeInput = document.getElementById("endTime");

// --- HELPER: Convert 24h time to 12h AM/PM ---
function convertTo12Hour(time24) {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":");
  let h = parseInt(hours);
  const m = minutes;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  h = h ? h : 12; // the hour '0' should be '12'
  return `${h}:${m} ${ampm}`;
}

// --- CALENDAR FUNCTIONS ---

function renderCalendar() {
  calendarGridEl.innerHTML = "";
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  monthYearEl.innerText = `${monthNames[month]} ${year}`;

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty slots before 1st day
  for (let i = 0; i < firstDayIndex; i++) {
    const emptyDiv = document.createElement("div");
    emptyDiv.classList.add("day", "empty");
    calendarGridEl.appendChild(emptyDiv);
  }

  // Actual days
  for (let i = 1; i <= daysInMonth; i++) {
    const dayDiv = document.createElement("div");
    dayDiv.classList.add("day");
    dayDiv.innerText = i;

    const dateKey = `${year}-${month}-${i}`;

    const today = new Date();
    if (
      i === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    ) {
      dayDiv.classList.add("current-day");
    }

    if (selectedDate === dateKey) {
      dayDiv.classList.add("selected");
    }

    if (eventsObj[dateKey] && eventsObj[dateKey].length > 0) {
      dayDiv.classList.add("has-event");
    }

    dayDiv.addEventListener("click", () => {
      selectedDate = dateKey;
      renderCalendar();
      renderEvents(dateKey);
    });

    calendarGridEl.appendChild(dayDiv);
  }
}

function renderEvents(dateKey) {
  if (!dateKey) {
    selectedDateDisplayEl.innerText = "Select a Date";
    eventListEl.innerHTML =
      '<div class="no-events">Click a date to view events</div>';
    return;
  }

  const [year, month, day] = dateKey.split("-");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  selectedDateDisplayEl.innerText = `${monthNames[month]} ${day}, ${year}`;

  eventListEl.innerHTML = "";
  const events = eventsObj[dateKey] || [];

  if (events.length === 0) {
    eventListEl.innerHTML =
      '<div class="no-events">No events for this day.</div>';
  } else {
    // Sort by start time
    events.sort((a, b) => a.start.localeCompare(b.start));

    events.forEach((event, index) => {
      const li = document.createElement("li");
      li.classList.add("event-item");

      // Convert times to 12h format
      const start12 = convertTo12Hour(event.start);
      const end12 = convertTo12Hour(event.end);

      li.innerHTML = `
            <div class="event-info">
                <span class="event-time">${start12} - ${end12}</span>
                <span class="event-title">${event.title}</span>
            </div>
            <button class="delete-event-btn" onclick="deleteEvent('${dateKey}', ${index})">
                &times;
            </button>
        `;
      eventListEl.appendChild(li);
    });
  }
}

// --- DELETE FUNCTION ---
function deleteEvent(dateKey, index) {
  if (confirm("Are you sure you want to delete this event?")) {
    eventsObj[dateKey].splice(index, 1);
    // Clean up key if empty array (optional, but keeps object small)
    if (eventsObj[dateKey].length === 0) {
      delete eventsObj[dateKey];
    }
    renderEvents(dateKey);
    renderCalendar(); // Update dots
  }
}

// --- NAVIGATION ---
prevBtn.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

nextBtn.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

// --- MODAL LOGIC ---
addEventBtn.addEventListener("click", () => {
  if (!selectedDate) {
    alert("Please select a date first!");
    return;
  }
  eventModal.style.display = "flex";
});

closeModalBtn.addEventListener("click", () => {
  eventModal.style.display = "none";
  clearInputs();
});

saveEventBtn.addEventListener("click", () => {
  const title = eventTitleInput.value;
  const start = startTimeInput.value;
  const end = endTimeInput.value;

  if (title && start && end) {
    if (!eventsObj[selectedDate]) {
      eventsObj[selectedDate] = [];
    }

    // Note: We save standard "HH:MM" time in the object to make sorting easy
    // We only convert to AM/PM when displaying
    eventsObj[selectedDate].push({ title, start, end });

    renderEvents(selectedDate);
    renderCalendar();

    eventModal.style.display = "none";
    clearInputs();
  } else {
    alert("Please fill in all fields");
  }
});

function clearInputs() {
  eventTitleInput.value = "";
  startTimeInput.value = "";
  endTimeInput.value = "";
}

// --- INIT ---
const initDate = new Date();
selectedDate = `${initDate.getFullYear()}-${initDate.getMonth()}-${initDate.getDate()}`;
renderCalendar();
renderEvents(selectedDate);

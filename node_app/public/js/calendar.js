// make sure the DOM is loaded before running the IIFE
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM ready");
  console.log("controls div:", document.querySelector(".controls"));
  console.log("all buttons:", document.querySelectorAll("button"));
  const btn = document.getElementById("next");
  console.log("next button:", btn);

  // This is an IIFE function - Immediately Invoked Function Expression.
  // This has to do with scoping. Everything in the IIFE is private and kept outside the global scope.
  (function () {
    console.log("IIFE started");
    const btn = document.getElementById("next");
    console.log("next button:", btn);

    const cal = document.getElementById("cal");
    if (!cal) return;

    const colors = ["#1bbe1b", "#a10f0f", "#df8c11", "#c5b73b", "#e0e0e0"];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let year, month;
    let yearMode = false;

    function load() {
      const saved = localStorage.getItem("calendar-colors");
      return saved ? JSON.parse(saved) : {};
    }

    function save(data) {
      localStorage.setItem("calendar-colors", JSON.stringify(data));
    }

    function render() {
      console.log("In render: year", year);
      const title = document.getElementById("title");
      title.textContent = new Date(year, month).toLocaleString(undefined, { month: "long", year: "numeric" });

      cal.innerHTML = "";
      dayNames.forEach(d => {
        const el = document.createElement("div");
        el.className = "day-name";
        el.textContent = d;
        cal.appendChild(el);
      });

      const first = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const daysInPrev = new Date(year, month, 0).getDate();
      const data = load();

      for (let i = 0; i < 42; i++) {
        const el = document.createElement("div");
        el.className = "day";
        let date, key, isOther = false;

        if (i < first) {
          date = daysInPrev - first + 1 + i;
          isOther = true;
        } else if (i >= first + daysInMonth) {
          date = i - first - daysInMonth + 1;
          isOther = true;
        } else {
          date = i - first + 1;
          key = `${year}-${month + 1}-${date}`;
        }

        el.textContent = date;
        if (isOther) {
          el.classList.add("other");
        } else {
          el.style.background = data[key] || "#e0e0e0";
          el.onclick = () => {
            const current = data[key] || "#e0e0e0";
            const next = colors[(colors.indexOf(current) + 1) % colors.length];
            data[key] = next;
            save(data);
            el.style.background = next;

            fetch("/tools/progress", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ day: key, color: next })
            });
          };
        }
        cal.appendChild(el);
      }
    }

    document.getElementById("prev").onclick = async () => {
			if (yearMode) {
				year--;
				await renderYear(year);
				return;
			}

      month--;
      if (month < 0) { month = 11; year--; }
      render();
    };

    document.getElementById("next").onclick = async () => {
			if (yearMode) {
				year++;
				await renderYear(year);
				return;
			}

      month++;
      console.log("month after ++", month, "year", year);

      if (month > 11) {
        month = 0;
        year++;
        console.log("crossing year →", year);

        const res = await fetch(`/tools/progress/year/${year}`, { credentials: "same-origin" });
        console.log("fetch status", res.status);

        if (res.ok) {
          const rows = await res.json();
          console.log("rows", rows);
          const data = load();
          for (const r of rows) data[r.day] = r.color;
          save(data);
        }
      }
      render();
    };

    document.getElementById("year-btn").addEventListener("click", async () => {
      yearMode = !yearMode;
      const btn = document.getElementById("year-btn");
      btn.textContent = yearMode ? "Month View" : "Year View";
      const yearView = document.getElementById("year-view");
      const monthView = document.getElementById("month-view"); // your existing calendar

      if (yearMode) {
        monthView.style.display = "none";
        yearView.style.display = "block";
        await renderYear(year);
      } else {
        yearView.style.display = "none";
        monthView.style.display = "block";
      }
    });

    const now = new Date();
    year = now.getFullYear();
    month = now.getMonth();
    render();
  })();
});

async function renderYear(year) {
  const res = await fetch(`/tools/progress/year/${year}`, {
    credentials: "same-origin"
  });

  if (!res.ok) {
    // optional: fall back or show a message
    console.error("year fetch failed", await res.text());
    return;
  }
  const colors = await res.json();
  console.log("year response:", colors);
  const colorMap = Object.fromEntries(colors.map(r => [r.day, r.color]));

  const yearView = document.getElementById("year-view");
  yearView.innerHTML = "";

  for (let row = 0; row < 3; row++) {
    const rowDiv = document.createElement("div");
    rowDiv.className = "year-row";

    for (let col = 0; col < 4; col++) {
      const month = row * 4 + col;
      rowDiv.appendChild(renderMonth(year, month, colorMap));
    }
    yearView.appendChild(rowDiv);
  }
}

function renderMonth(year, month, colorMap) {
  const div = document.createElement("div");
  div.className = "year-month";
  const name = new Date(year, month).toLocaleString("default", { month: "long" });
  div.innerHTML = `<h3>${name}</h3><div class="year-days"></div>`;
  const daysDiv = div.querySelector(".year-days");

  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0).getDate();
  const startPad = first.getDay(); // 0 = Sunday

  for (let i = 0; i < startPad; i++) {
    daysDiv.appendChild(document.createElement("div"));
  }
  for (let d = 1; d <= last; d++) {
    const dayEl = document.createElement("div");
    dayEl.className = "year-day";
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    dayEl.textContent = d;
    dayEl.style.background = colorMap[dateStr] || "#9ca3af";  // medium gray when missing
    daysDiv.appendChild(dayEl);
  }
  return div;
}
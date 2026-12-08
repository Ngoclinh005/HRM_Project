
// ================= NEXHRM - CA & LỊCH LÀM VIỆC =================

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    // ================= DANH SÁCH CA MẪU =================

    const shifts = {
        administrative: {
            name: "Hành chính",
            short: "HC",
            time: "08:00–17:00",
            color: "#07845e"
        },
        morning: {
            name: "Ca sáng",
            short: "S",
            time: "06:00–14:00",
            color: "#22a06b"
        },
        afternoon: {
            name: "Ca chiều",
            short: "C",
            time: "14:00–22:00",
            color: "#d99015"
        },
        night: {
            name: "Ca đêm",
            short: "Đ",
            time: "22:00–06:00",
            color: "#8054d9"
        },
        split: {
            name: "Ca gãy",
            short: "CG",
            time: "08:00–21:00",
            color: "#dc4148"
        }
    };

    // ================= TRẠNG THÁI LỊCH =================

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    let selectedDate = new Date(today);

    let currentView = "month";

    let selectedShift = null;

    let activeModal = null;

    let lastFocusedElement = null;

    // Dữ liệu phân ca thử nghiệm trong phiên hiện tại

    const assignments = new Map();

    const weekdays = [
        "THỨ 2",
        "THỨ 3",
        "THỨ 4",
        "THỨ 5",
        "THỨ 6",
        "THỨ 7",
        "CHỦ NHẬT"
    ];


    // ================= DANH SÁCH NHÂN VIÊN =================

    const employeeCheckboxes = Array.from(
        document.querySelectorAll(
            ".schedule-employee-checkbox"
        )
    );

    const employees = employeeCheckboxes.map(function (checkbox) {

        const row = checkbox.closest(
            ".schedule-employee-option"
        );

        return {
            id: checkbox.value,
            name: row.dataset.name,
            code: row.dataset.code,
            checkbox: checkbox
        };

    });

    function getSelectedEmployees() {

        return employees.filter(function (employee) {
            return employee.checkbox.checked;
        });

    }


    // ================= HÀM XỬ LÝ NGÀY THÁNG =================

    function dateKey(date) {

        return (
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0")
        );

    }

    function formatDate(date) {

        return date.toLocaleDateString("vi-VN");

    }

    function sameDate(a, b) {

        return dateKey(a) === dateKey(b);

    }

    function addDays(date, number) {

        const result = new Date(date);

        result.setDate(result.getDate() + number);

        return result;

    }

    function startOfWeek(date) {

        const offset = (date.getDay() + 6) % 7;

        return addDays(date, -offset);

    }

    function moveMonth(date, number) {

        const result = new Date(
            date.getFullYear(),
            date.getMonth() + number,
            1
        );

        const lastDay = new Date(
            result.getFullYear(),
            result.getMonth() + 1,
            0
        ).getDate();

        result.setDate(
            Math.min(date.getDate(), lastDay)
        );

        return result;

    }

    function parseDate(value) {

        if (!value) return null;

        const parts = value.split("-").map(Number);

        if (parts.length !== 3) return null;

        const date = new Date(
            parts[0],
            parts[1] - 1,
            parts[2]
        );

        return dateKey(date) === value ? date : null;

    }

    function getMonthDates(date) {

        const first = new Date(
            date.getFullYear(),
            date.getMonth(),
            1
        );

        const last = new Date(
            date.getFullYear(),
            date.getMonth() + 1,
            0
        );

        const offset = (first.getDay() + 6) % 7;

        const total = Math.ceil(
            (offset + last.getDate()) / 7
        ) * 7;

        const start = addDays(first, -offset);

        return Array.from(
            { length: total },
            (_, index) => addDays(start, index)
        );

    }


    // ================= HÀM TẠO PHẦN TỬ =================

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }

    function refreshIcons() {

        if (window.lucide) {
            window.lucide.createIcons();
        }

    }


    // ================= BỘ LỌC NHÂN VIÊN =================

    const filter = $("employeeScheduleFilter");

    const filterTrigger = $("scheduleFilterTrigger");

    const filterDropdown = $("scheduleFilterDropdown");

    const employeeSearch = $("scheduleEmployeeSearch");

    const selectAll = $("scheduleSelectAll");

    function openEmployeeFilter() {

        filterDropdown.hidden = false;

        filterTrigger.setAttribute(
            "aria-expanded", "true"
        );

        employeeSearch.focus();

    }

    function closeEmployeeFilter() {

        filterDropdown.hidden = true;

        filterTrigger.setAttribute(
            "aria-expanded", "false"
        );

    }

    filterTrigger.addEventListener("click", function () {

        if (filterDropdown.hidden) {
            openEmployeeFilter();
        } else {
            closeEmployeeFilter();
        }

    });

    document.addEventListener("click", function (event) {

        if (!filter.contains(event.target)) {
            closeEmployeeFilter();
        }

    });


    // ================= TÌM KIẾM NHÂN VIÊN =================

    function normalizeText(text) {

        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");

    }

    employeeSearch.addEventListener("input", function () {

        const keyword = normalizeText(
            employeeSearch.value.trim()
        );

        employees.forEach(function (employee) {

            const row = employee.checkbox.closest(
                ".schedule-employee-option"
            );

            const content = normalizeText(
                employee.name + " " + employee.code
            );

            row.hidden = !content.includes(keyword);

        });

    });


    // ================= CẬP NHẬT BỘ LỌC =================

    function updateEmployeeFilter() {

        const selected = getSelectedEmployees();

        const count = selected.length;

        selectAll.checked =
            employees.length > 0 &&
            count === employees.length;

        selectAll.indeterminate =
            count > 0 &&
            count < employees.length;

        selectAll.disabled = employees.length === 0;

        $("clearScheduleEmployees").disabled = count === 0;

        $("scheduleSelectedCount").textContent =
            count + " nhân viên";

        $("scheduleEmployeeTotal").textContent = count;

        if (count === 0) {

            $("scheduleFilterLabel").textContent =
                "Chưa chọn nhân viên";

        } else if (count === employees.length) {

            $("scheduleFilterLabel").textContent =
                "Tất cả nhân viên";

        } else if (count === 1) {

            $("scheduleFilterLabel").textContent =
                selected[0].name;

        } else {

            $("scheduleFilterLabel").textContent =
                "Đã chọn " + count + " nhân viên";

        }

        renderMainCalendar();

    }

    selectAll.addEventListener("change", function () {

        employeeCheckboxes.forEach(function (checkbox) {
            checkbox.checked = selectAll.checked;
        });

        updateEmployeeFilter();

    });

    employeeCheckboxes.forEach(function (checkbox) {

        checkbox.addEventListener(
            "change",
            updateEmployeeFilter
        );

    });

    $("clearScheduleEmployees").addEventListener(
        "click",
        function () {

            employeeCheckboxes.forEach(function (checkbox) {
                checkbox.checked = false;
            });

            updateEmployeeFilter();

        }
    );


    // ================= LỊCH NHỎ =================

    function renderMiniCalendar() {

        $("miniCalendarTitle").textContent =
            "Tháng " +
            (selectedDate.getMonth() + 1) +
            "/" +
            selectedDate.getFullYear();

        const container = $("miniCalendarDays");

        container.replaceChildren();

        getMonthDates(selectedDate).forEach(function (date) {

            const button = createElement(
                "button",
                "mini-calendar-day",
                date.getDate()
            );

            button.type = "button";

            button.title = formatDate(date);

            if (date.getMonth() !== selectedDate.getMonth()) {
                button.classList.add("other-month");
            }

            if (sameDate(date, today)) {
                button.classList.add("today");
            }

            if (sameDate(date, selectedDate)) {
                button.classList.add("selected");
            }

            button.addEventListener("click", function () {

                selectedDate = new Date(date);

                renderCalendars();

            });

            container.appendChild(button);

        });

    }

    $("miniPrevMonth").addEventListener("click", function () {

        selectedDate = moveMonth(selectedDate, -1);

        renderCalendars();

    });

    $("miniNextMonth").addEventListener("click", function () {

        selectedDate = moveMonth(selectedDate, 1);

        renderCalendars();

    });


    // ================= KHOẢNG THỜI GIAN HIỂN THỊ =================

    function getVisibleDates() {

        if (currentView === "day") {
            return [new Date(selectedDate)];
        }

        if (
            currentView === "week" ||
            currentView === "two-weeks"
        ) {

            const start = startOfWeek(selectedDate);

            const count = currentView === "week" ? 7 : 14;

            return Array.from(
                { length: count },
                (_, index) => addDays(start, index)
            );

        }

        return getMonthDates(selectedDate);

    }

    function updateCalendarTitle(dates) {

        let title;

        let range;

        if (currentView === "month") {

            title =
                "Tháng " +
                (selectedDate.getMonth() + 1) +
                " năm " +
                selectedDate.getFullYear();

            const first = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                1
            );

            const last = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth() + 1,
                0
            );

            range =
                formatDate(first) +
                " – " +
                formatDate(last);

        } else if (currentView === "day") {

            title = formatDate(selectedDate);

            range = title;

        } else {

            range =
                formatDate(dates[0]) +
                " – " +
                formatDate(dates[dates.length - 1]);

            title = range;

        }

        $("mainCalendarTitle").textContent = title;

        $("scheduleDateRange").textContent = range;

    }


    // ================= DỮ LIỆU PHÂN CA THỬ =================

    function assignmentKey(employeeId, date) {

        return employeeId + "|" + dateKey(date);

    }

    function getAssignment(employeeId, date) {

        return assignments.get(
            assignmentKey(employeeId, date)
        );

    }

    function setAssignment(employeeId, date, shift) {

        const key = assignmentKey(employeeId, date);

        if (shift === "delete") {

            assignments.delete(key);

        } else if (shifts[shift]) {

            assignments.set(key, shift);

        }

    }


    // ================= LỊCH CHÍNH =================

    function renderMainCalendar() {

        const dates = getVisibleDates();

        const container = $("mainCalendarDays");

        const header = $("mainCalendarWeekdays");

        const selectedEmployees = getSelectedEmployees();

        container.replaceChildren();

        header.replaceChildren();

        const dayView = currentView === "day";

        container.classList.toggle("day-view", dayView);

        header.classList.toggle("day-view", dayView);

        updateCalendarTitle(dates);

        const headers = dayView
            ? ["LỊCH LÀM VIỆC TRONG NGÀY"]
            : weekdays;

        headers.forEach(function (name) {

            header.appendChild(
                createElement("span", "", name)
            );

        });

        dates.forEach(function (date) {

            const button = createElement(
                "button",
                "main-calendar-day"
            );

            button.type = "button";

            button.title = formatDate(date);

            if (
                currentView === "month" &&
                date.getMonth() !== selectedDate.getMonth()
            ) {
                button.classList.add("other-month");
            }

            if (sameDate(date, today)) {
                button.classList.add("today");
            }

            if (sameDate(date, selectedDate)) {
                button.classList.add("selected");
            }

            if (
                date.getDay() === 0 ||
                date.getDay() === 6
            ) {
                button.classList.add("weekend");
            }

            const number = createElement(
                "span",
                "calendar-day-number",
                date.getDate()
            );

            button.appendChild(number);

            const shiftList = createElement(
                "span",
                "calendar-day-shifts"
            );

            selectedEmployees.forEach(function (employee) {

                const shiftKey = getAssignment(
                    employee.id,
                    date
                );

                if (!shiftKey || !shifts[shiftKey]) return;

                const shift = shifts[shiftKey];

                const item = createElement(
                    "span",
                    "calendar-shift-item " + shiftKey,
                    employee.name + " · " + shift.short
                );

                item.title =
                    employee.name + " - " +
                    shift.name + " - " +
                    shift.time;

                shiftList.appendChild(item);

            });

            button.appendChild(shiftList);

            button.addEventListener("click", function () {

                if (selectedShift) {

                    if (!selectedEmployees.length) {

                        alert(
                            "Vui lòng chọn nhân viên trước khi phân ca."
                        );

                        return;

                    }

                    if (selectedEmployees.length > 1) {

                        const confirmed = confirm(
                            "Áp dụng cho " +
                            selectedEmployees.length +
                            " nhân viên vào ngày " +
                            formatDate(date) +
                            "?"
                        );

                        if (!confirmed) return;

                    }

                    selectedEmployees.forEach(
                        function (employee) {

                            setAssignment(
                                employee.id,
                                date,
                                selectedShift
                            );

                        }
                    );

                    updateSaveStatus();

                }

                selectedDate = new Date(date);

                renderCalendars();

            });

            container.appendChild(button);

        });

    }

    function renderCalendars() {

        renderMiniCalendar();

        renderMainCalendar();

    }


    // ================= ĐIỀU HƯỚNG LỊCH =================

    function navigateCalendar(direction) {

        if (currentView === "month") {

            selectedDate = moveMonth(
                selectedDate,
                direction
            );

        } else {

            const step =
                currentView === "day" ? 1 :
                currentView === "week" ? 7 : 14;

            selectedDate = addDays(
                selectedDate,
                step * direction
            );

        }

        renderCalendars();

    }

    $("calendarPrevious").addEventListener("click", function () {

        navigateCalendar(-1);

    });

    $("calendarNext").addEventListener("click", function () {

        navigateCalendar(1);

    });

    $("calendarToday").addEventListener("click", function () {

        selectedDate = new Date(today);

        renderCalendars();

    });


    // ================= CHẾ ĐỘ XEM =================

    const viewButtons = document.querySelectorAll(
        ".calendar-view-button"
    );

    viewButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            currentView = button.dataset.view;

            viewButtons.forEach(function (item) {

                item.classList.toggle(
                    "active",
                    item === button
                );

            });

            renderCalendars();

        });

    });


    // ================= XẾP CA NHANH =================

    const quickShiftButtons = document.querySelectorAll(
        ".quick-shift-button"
    );

    quickShiftButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const shift = button.dataset.shift;

            selectedShift =
                selectedShift === shift ? null : shift;

            quickShiftButtons.forEach(function (item) {

                item.classList.toggle(
                    "active",
                    item.dataset.shift === selectedShift
                );

            });

            const notice = $("scheduleNotice").querySelector("p");

            if (!selectedShift) {

                notice.textContent =
                    "Chọn một ca ở thanh Xếp nhanh, sau đó bấm vào ngày trên lịch để thử phân ca.";

            } else if (selectedShift === "delete") {

                notice.textContent =
                    "Đang chọn Xóa ca. Bấm vào ngày cần xóa ca của các nhân viên đã chọn.";

            } else {

                notice.textContent =
                    "Đang chọn " +
                    shifts[selectedShift].name +
                    " (" +
                    shifts[selectedShift].time +
                    "). Bấm vào ngày cần phân ca.";

            }

        });

    });

    function updateSaveStatus() {

        $("scheduleSaveStatus").textContent =
            "Dữ liệu thử · Chưa lưu vào hệ thống";

    }


    // ================= POPUP DÙNG CHUNG =================

    function openModal(id) {

        lastFocusedElement = document.activeElement;

        activeModal = $(id);

        activeModal.hidden = false;

        document.body.classList.add(
            "schedule-modal-open"
        );

        const closeButton = activeModal.querySelector(
            ".schedule-modal-close"
        );

        if (closeButton) {
            closeButton.focus();
        }

    }

    function closeModal() {

        if (!activeModal) return;

        activeModal.hidden = true;

        activeModal = null;

        document.body.classList.remove(
            "schedule-modal-open"
        );

        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }

    }

    document.querySelectorAll(
        "[data-close-modal]"
    ).forEach(function (button) {

        button.addEventListener("click", closeModal);

    });

    document.querySelectorAll(
        ".schedule-modal-overlay"
    ).forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                closeModal();
            }

        });

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            if (activeModal) {

                closeModal();

            } else if (!filterDropdown.hidden) {

                closeEmployeeFilter();

                filterTrigger.focus();

            }

        }

        if (event.key === "Tab" && activeModal) {

            const elements = Array.from(
                activeModal.querySelectorAll(
                    "button, input, select, textarea, a[href]"
                )
            ).filter(function (element) {

                return !element.disabled &&
                    element.getClientRects().length > 0;

            });

            if (!elements.length) return;

            const first = elements[0];

            const last = elements[elements.length - 1];

            if (
                event.shiftKey &&
                document.activeElement === first
            ) {

                event.preventDefault();

                last.focus();

            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {

                event.preventDefault();

                first.focus();

            }

        }

    });


    // ================= LƯỚI PHÂN CA =================

    function renderAssignmentGrid() {

        const head = $("assignmentTableHead");

        const body = $("assignmentTableBody");

        const start = parseDate(
            $("assignmentStartDate").value
        );

        const end = parseDate(
            $("assignmentEndDate").value
        );

        head.replaceChildren();

        body.replaceChildren();

        if (!start || !end || start > end) {

            const row = body.insertRow();

            row.insertCell().textContent =
                "Khoảng thời gian không hợp lệ.";

            return;

        }

        const dates = [];

        let date = new Date(start);

        while (date <= end && dates.length < 31) {

            dates.push(new Date(date));

            date = addDays(date, 1);

        }

        if (date <= end) {

            const row = body.insertRow();

            row.insertCell().textContent =
                "Vui lòng chọn tối đa 31 ngày.";

            return;

        }

        const headerRow = createElement("tr");

        headerRow.appendChild(
            createElement("th", "", "Nhân viên")
        );

        dates.forEach(function (date) {

            headerRow.appendChild(
                createElement(
                    "th",
                    "",
                    date.getDate() + "/" +
                    (date.getMonth() + 1)
                )
            );

        });

        head.appendChild(headerRow);

        const selected = getSelectedEmployees();

        if (!selected.length) {

            const row = body.insertRow();

            const cell = row.insertCell();

            cell.colSpan = dates.length + 1;

            cell.textContent =
                "Chưa chọn nhân viên để phân ca.";

            return;

        }

        selected.forEach(function (employee) {

            const row = body.insertRow();

            const employeeCell = row.insertCell();

            employeeCell.appendChild(
                createElement(
                    "strong",
                    "assignment-employee-name",
                    employee.name
                )
            );

            employeeCell.appendChild(
                createElement(
                    "span",
                    "assignment-employee-code",
                    employee.code
                )
            );

            dates.forEach(function (date) {

                const cell = row.insertCell();

                const shiftKey = getAssignment(
                    employee.id,
                    date
                );

                const button = createElement(
                    "button",
                    "assignment-cell",
                    shiftKey ? shifts[shiftKey].short : "+"
                );

                button.type = "button";

                button.setAttribute(
                    "aria-label",
                    employee.name + " - " + formatDate(date)
                );

                if (shiftKey) {

                    button.style.backgroundColor =
                        shifts[shiftKey].color + "18";

                    button.style.color =
                        shifts[shiftKey].color;

                    button.style.borderColor =
                        shifts[shiftKey].color;

                    button.title =
                        shifts[shiftKey].name +
                        " - " +
                        shifts[shiftKey].time;

                }

                button.addEventListener("click", function () {

                    const shift = $("assignmentShift").value;

                    if (!shift) {

                        alert("Vui lòng chọn ca làm việc.");

                        return;

                    }

                    setAssignment(
                        employee.id,
                        date,
                        shift
                    );

                    updateSaveStatus();

                    renderAssignmentGrid();

                    renderMainCalendar();

                });

                cell.appendChild(button);

            });

        });

    }

    $("openAssignmentGrid").addEventListener("click", function () {

        const start = startOfWeek(selectedDate);

        $("assignmentStartDate").value = dateKey(start);

        $("assignmentEndDate").value =
            dateKey(addDays(start, 6));

        renderAssignmentGrid();

        openModal("assignmentGridModal");

    });

    $("assignmentStartDate").addEventListener(
        "change",
        renderAssignmentGrid
    );

    $("assignmentEndDate").addEventListener(
        "change",
        renderAssignmentGrid
    );

    $("saveAssignmentGrid").disabled = true;

    $("saveAssignmentGrid").title =
        "Chưa kết nối cơ sở dữ liệu";


    // ================= CA & NGÀY NGHỈ =================

    function renderShiftSettings() {

        const container = $("shiftSettingsList");

        container.replaceChildren();

        Object.entries(shifts).forEach(function ([key, shift]) {

            const item = createElement(
                "div",
                "shift-settings-item"
            );

            const dot = createElement(
                "span",
                "legend-dot " + key
            );

            item.appendChild(dot);

            const name = createElement(
                "strong",
                "",
                shift.name
            );

            name.style.flex = "1";

            item.appendChild(name);

            item.appendChild(
                createElement("span", "", shift.time)
            );

            container.appendChild(item);

        });

    }

    $("openShiftSettings").addEventListener("click", function () {

        renderShiftSettings();

        openModal("shiftSettingsModal");

    });

    const settingsTabs = document.querySelectorAll(
        ".shift-settings-tab"
    );

    settingsTabs.forEach(function (button) {

        button.addEventListener("click", function () {

            const tab = button.dataset.settingsTab;

            settingsTabs.forEach(function (item) {

                item.classList.toggle(
                    "active",
                    item === button
                );

            });

            $("settingsTabShifts").hidden =
                tab !== "shifts";

            $("settingsTabHolidays").hidden =
                tab !== "holidays";

        });

    });


    // ================= MẪU LỊCH =================

    $("openScheduleTemplates").addEventListener(
        "click",
        function () {

            openModal("scheduleTemplatesModal");

        }
    );


    // ================= KHỞI TẠO TRANG =================

    updateEmployeeFilter();

    renderMiniCalendar();

    renderShiftSettings();

    refreshIcons();

});

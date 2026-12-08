
// ================= NEXHRM - BẢNG CÔNG =================

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    const today = new Date();

    let currentMonth = today.getMonth();

    let currentYear = today.getFullYear();

    let activeTab = "monthly";

    let activeModal = null;

    let lastFocusedElement = null;


    // ================= KHAI BÁO PHẦN TỬ =================

    const tabs = document.querySelectorAll(".timesheet-tab");

    const monthlyRows = Array.from(
        document.querySelectorAll(".timesheet-monthly-row")
    );

    const dailyRows = Array.from(
        document.querySelectorAll(".timesheet-daily-row")
    );

    const weekdays = [
        "CN", "T2", "T3", "T4", "T5", "T6", "T7"
    ];


    // ================= TÌM KIẾM TIẾNG VIỆT =================

    function normalizeText(text) {

        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .trim();

    }


    // ================= ĐỊNH DẠNG NGÀY =================

    function formatDate(year, month, day) {

        return year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

    }


    // ================= CẬP NHẬT KỲ CÔNG =================

    function updatePeriod() {

        const label =
            "Tháng " +
            String(currentMonth + 1).padStart(2, "0") +
            "/" + currentYear;

        $("timesheetMonthLabel").textContent = label;

        const isCurrentMonth =
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear();

        $("currentMonthBadge").hidden = !isCurrentMonth;

        document.querySelectorAll(
            ".timesheet-selected-period"
        ).forEach(function (input) {

            input.value = label;

        });

        renderDailyTimesheet();

        filterMonthlyEmployees();

        filterDailyEmployees();

    }


    // ================= CHUYỂN THÁNG =================

    function changeMonth(amount) {

        const date = new Date(
            currentYear,
            currentMonth + amount,
            1
        );

        currentMonth = date.getMonth();

        currentYear = date.getFullYear();

        updatePeriod();

    }

    $("previousMonth").addEventListener("click", function () {

        changeMonth(-1);

    });

    $("nextMonth").addEventListener("click", function () {

        changeMonth(1);

    });


    // ================= CHUYỂN TAB =================

    function switchTab(tab) {

        activeTab = tab;

        tabs.forEach(function (button) {

            const active = button.dataset.tab === tab;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        $("monthlyTimesheetContent").hidden =
            tab !== "monthly";

        $("dailyTimesheetContent").hidden =
            tab !== "daily";

    }

    tabs.forEach(function (button) {

        button.addEventListener("click", function () {

            switchTab(button.dataset.tab);

        });

    });


    // ================= TẠO LƯỚI NGÀY CÔNG =================

    function renderDailyTimesheet() {

        const header = $("dailyTimesheetHeader");

        const totalHeader = header.querySelector(
            ".sticky-total"
        );

        // Xóa các cột ngày của tháng cũ

        header.querySelectorAll(
            ".timesheet-day-header"
        ).forEach(function (element) {

            element.remove();

        });

        dailyRows.forEach(function (row) {

            row.querySelectorAll(
                ".timesheet-day-cell"
            ).forEach(function (cell) {

                cell.remove();

            });

        });


        // Tự động tính số ngày trong tháng

        const daysInMonth = new Date(
            currentYear,
            currentMonth + 1,
            0
        ).getDate();


        // Tạo tiêu đề từng ngày

        const headerFragment =
            document.createDocumentFragment();

        for (let day = 1; day <= daysInMonth; day++) {

            const date = new Date(
                currentYear,
                currentMonth,
                day
            );

            const weekday = date.getDay();

            const isWeekend =
                weekday === 0 || weekday === 6;

            const isToday =
                currentYear === today.getFullYear() &&
                currentMonth === today.getMonth() &&
                day === today.getDate();

            const th = document.createElement("th");

            th.className = "timesheet-day-header";

            th.scope = "col";

            if (isWeekend) {

                th.classList.add("weekend");

            }

            if (isToday) {

                th.classList.add("today");

            }

            const weekdaySpan =
                document.createElement("span");

            weekdaySpan.className = "day-weekday";

            weekdaySpan.textContent = weekdays[weekday];

            const daySpan =
                document.createElement("span");

            daySpan.className = "day-number";

            daySpan.textContent = day;

            th.append(weekdaySpan, daySpan);

            headerFragment.appendChild(th);

        }

        header.insertBefore(
            headerFragment,
            totalHeader
        );


        // Tạo các ô công cho từng nhân viên

        dailyRows.forEach(function (row) {

            const totalCell = row.querySelector(
                ".sticky-total"
            );

            const fragment =
                document.createDocumentFragment();

            for (let day = 1; day <= daysInMonth; day++) {

                const date = new Date(
                    currentYear,
                    currentMonth,
                    day
                );

                const weekday = date.getDay();

                const isWeekend =
                    weekday === 0 || weekday === 6;

                const isToday =
                    currentYear === today.getFullYear() &&
                    currentMonth === today.getMonth() &&
                    day === today.getDate();

                const cell = document.createElement("td");

                cell.className = "timesheet-day-cell";

                if (isWeekend) {

                    cell.classList.add("weekend");

                }

                if (isToday) {

                    cell.classList.add("today");

                }

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "timesheet-cell-button";

                button.textContent = "—";

                button.dataset.employeeId =
                    row.dataset.id;

                button.dataset.employeeName =
                    row.dataset.name;

                button.dataset.date = formatDate(
                    currentYear,
                    currentMonth,
                    day
                );

                button.title =
                    row.dataset.name + " - " +
                    day + "/" +
                    (currentMonth + 1) + "/" +
                    currentYear;

                button.setAttribute(
                    "aria-label",
                    "Xem công " + button.title
                );

                cell.appendChild(button);

                fragment.appendChild(cell);

            }

            row.insertBefore(fragment, totalCell);

        });

    }


    // ================= LỌC BẢNG CÔNG THÁNG =================

    function filterMonthlyEmployees() {

        const keyword = normalizeText(
            $("monthlySearchInput").value
        );

        const department =
            $("monthlyDepartmentFilter").value;

        const confirm =
            $("monthlyConfirmFilter").value;

        const situation =
            $("monthlySituationFilter").value;

        let count = 0;

        monthlyRows.forEach(function (row) {

            const content = normalizeText(
                row.dataset.name + " " +
                row.dataset.code
            );

            const matchesSearch =
                content.includes(keyword);

            const matchesDepartment =
                !department ||
                row.dataset.department === department;

            const matchesConfirm =
                !confirm ||
                row.dataset.confirm === confirm;

            // Chưa có dữ liệu công thực tế

            const matchesSituation = !situation;

            const visible =
                matchesSearch &&
                matchesDepartment &&
                matchesConfirm &&
                matchesSituation;

            row.hidden = !visible;

            if (visible) count++;

        });

        $("monthlyResultCount").textContent =
            count + " nhân viên phù hợp";

        $("monthlyVisibleCount").textContent =
            "Hiển thị " + count +
            " / " + monthlyRows.length +
            " nhân viên";

        $("monthlyNoResults").hidden =
            count > 0 || monthlyRows.length === 0;

    }


    // ================= LỌC BẢNG CÔNG NGÀY =================

    function filterDailyEmployees() {

        const keyword = normalizeText(
            $("dailySearchInput").value
        );

        const department =
            $("dailyDepartmentFilter").value;

        const position =
            $("dailyPositionFilter").value;

        let count = 0;

        dailyRows.forEach(function (row) {

            const content = normalizeText(
                row.dataset.name + " " +
                row.dataset.code
            );

            const matchesSearch =
                content.includes(keyword);

            const matchesDepartment =
                !department ||
                row.dataset.department === department;

            const matchesPosition =
                !position ||
                row.dataset.position === position;

            const visible =
                matchesSearch &&
                matchesDepartment &&
                matchesPosition;

            row.hidden = !visible;

            if (visible) count++;

        });

        $("dailyResultCount").textContent =
            count + " nhân viên phù hợp";

        $("dailyVisibleCount").textContent =
            "Hiển thị " + count +
            " / " + dailyRows.length +
            " nhân viên";

        $("dailyNoResults").hidden = count > 0;

    }


    // ================= SỰ KIỆN TÌM KIẾM =================

    $("monthlySearchInput").addEventListener(
        "input",
        filterMonthlyEmployees
    );

    $("dailySearchInput").addEventListener(
        "input",
        filterDailyEmployees
    );

    [
        "monthlyDepartmentFilter",
        "monthlyConfirmFilter",
        "monthlySituationFilter"

    ].forEach(function (id) {

        $(id).addEventListener(
            "change",
            filterMonthlyEmployees
        );

    });

    [
        "dailyDepartmentFilter",
        "dailyPositionFilter"

    ].forEach(function (id) {

        $(id).addEventListener(
            "change",
            filterDailyEmployees
        );

    });


    // ================= DROPDOWN XUẤT DỮ LIỆU =================

    const exportButton = $("timesheetExportButton");

    const exportMenu = $("timesheetExportMenu");

    function closeExportMenu() {

        exportMenu.hidden = true;

        exportButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

    exportButton.addEventListener("click", function () {

        exportMenu.hidden = !exportMenu.hidden;

        exportButton.setAttribute(
            "aria-expanded",
            String(!exportMenu.hidden)
        );

    });

    document.addEventListener("click", function (event) {

        if (!event.target.closest(
            ".timesheet-export-wrapper"
        )) {

            closeExportMenu();

        }

    });


    // ================= MỞ POPUP =================

    function openModal(id) {

        const modal = $(id);

        if (!modal) return;

        lastFocusedElement = document.activeElement;

        activeModal = modal;

        modal.hidden = false;

        document.body.classList.add(
            "timesheet-modal-open"
        );

        const firstInput = modal.querySelector(
            "input:not([hidden]):not([readonly]):not([type='hidden']), select, textarea"
        );

        if (
            firstInput &&
            firstInput.getClientRects().length
        ) {

            firstInput.focus();

        } else {

            modal.querySelector(
                ".timesheet-modal-close"
            )?.focus();

        }

    }


    // ================= ĐÓNG POPUP =================

    function closeModal() {

        if (!activeModal) return;

        activeModal.hidden = true;

        activeModal = null;

        document.body.classList.remove(
            "timesheet-modal-open"
        );

        lastFocusedElement?.focus();

    }

    document.querySelectorAll(
        ".timesheet-modal-overlay [data-close-modal]"
    ).forEach(function (button) {

        button.addEventListener("click", closeModal);

    });

    document.querySelectorAll(
        ".timesheet-modal-overlay"
    ).forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {

                closeModal();

            }

        });

    });


    // ================= HỖ TRỢ BÀN PHÍM =================

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            if (activeModal) {

                closeModal();

            } else if (!exportMenu.hidden) {

                closeExportMenu();

                exportButton.focus();

            }

            return;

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


    // ================= POPUP TỔNG HỢP CÔNG =================

    $("openGenerateTimesheet").addEventListener(
        "click",
        function () {

            openModal("generateTimesheetModal");

        }
    );


    // ================= POPUP CHỐT KỲ =================

    $("openLockTimesheet").addEventListener(
        "click",
        function () {

            openModal("lockTimesheetModal");

        }
    );


    // ================= POPUP XÁC NHẬN CÔNG =================

    $("openConfirmTimesheet").addEventListener(
        "click",
        function () {

            openModal("confirmTimesheetModal");

        }
    );


    // ================= POPUP NHẬP CÔNG =================

    const importFile = $("timesheetImportFile");

    const importFileName = $("timesheetImportFileName");

    $("openImportTimesheet").addEventListener(
        "click",
        function () {

            importFile.value = "";

            importFileName.textContent = "";

            openModal("importTimesheetModal");

        }
    );


    // ================= KIỂM TRA FILE NHẬP =================

    importFile.addEventListener("change", function () {

        const file = this.files[0];

        importFileName.style.color = "#07845e";

        if (!file) {

            importFileName.textContent = "";

            return;

        }

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!["xlsx", "csv"].includes(extension)) {

            importFileName.style.color = "#dc2626";

            importFileName.textContent =
                "Chỉ hỗ trợ file Excel (.xlsx) hoặc CSV (.csv).";

            this.value = "";

            return;

        }

        const maxSize = 10 * 1024 * 1024;

        if (file.size > maxSize) {

            importFileName.style.color = "#dc2626";

            importFileName.textContent =
                "File không được vượt quá 10 MB.";

            this.value = "";

            return;

        }

        importFileName.textContent =
            "Đã chọn: " + file.name +
            " (" +
            (file.size / 1024 / 1024).toFixed(2) +
            " MB)";

    });


    // ================= CHI TIẾT BẢNG CÔNG =================

    document.querySelectorAll(
        ".timesheet-detail-button"
    ).forEach(function (button) {

        button.addEventListener("click", function () {

            $("detailTimesheetEmployee").textContent =
                button.dataset.employeeName;

            openModal("detailTimesheetModal");

        });

    });


    // ================= HIỆU CHỈNH CÔNG TỪNG NGÀY =================

    $("dailyTimesheetBody").addEventListener(
        "click",
        function (event) {

            const button = event.target.closest(
                ".timesheet-cell-button"
            );

            if (!button) return;

            $("editTimesheetForm").reset();

            $("editTimesheetEmployeeId").value =
                button.dataset.employeeId;

            $("editTimesheetEmployee").value =
                button.dataset.employeeName;

            $("editTimesheetDate").value =
                button.dataset.date;

            openModal("editTimesheetModal");

        }
    );


    // ================= TẠM KHÓA LƯU DỮ LIỆU =================

    [
        "importTimesheetForm",
        "editTimesheetForm"

    ].forEach(function (id) {

        $(id).addEventListener("submit", function (event) {

            event.preventDefault();

        });

    });


    // ================= KHỞI TẠO =================

    switchTab("monthly");

    updatePeriod();

    if (window.lucide) {

        window.lucide.createIcons();

    }

});

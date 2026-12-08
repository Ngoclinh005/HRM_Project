
// ================= NEXHRM - QUẢN LÝ ĐƠN TỪ =================

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    let activeTab = "all";
    let activeModal = null;
    let lastFocusedElement = null;


    // ================= KHAI BÁO PHẦN TỬ =================

    const tabs = document.querySelectorAll(".request-tab");

    const statCards = document.querySelectorAll(
        ".request-stat-card"
    );

    const typeFilter = $("requestTypeFilter");
    const departmentFilter = $("requestDepartmentFilter");
    const statusFilter = $("requestStatusFilter");
    const dateFilter = $("requestDateFilter");
    const searchInput = $("requestSearchInput");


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

        $("requestListContent").hidden =
            !["all", "pending", "mine"].includes(tab);

        $("requestHolidayContent").hidden =
            tab !== "holidays";

        $("requestBalanceContent").hidden =
            tab !== "balance";

        resetFilters();

        const titles = {
            all: "Danh sách đơn từ",
            pending: "Đơn chờ tôi duyệt",
            mine: "Đơn của tôi"
        };

        if (titles[tab]) {

            $("requestListTitle").textContent =
                titles[tab];

        }

        updateEmptyState();

    }

    tabs.forEach(function (button) {

        button.addEventListener("click", function () {

            switchTab(button.dataset.tab);

        });

    });


    // ================= ĐẶT LẠI BỘ LỌC =================

    function resetFilters() {

        typeFilter.value = "";
        departmentFilter.value = "";
        statusFilter.value = "";
        dateFilter.value = "";
        searchInput.value = "";

        updateStatCards();

    }


    // ================= THẺ THỐNG KÊ =================

    function updateStatCards() {

        const status = statusFilter.value || "all";

        statCards.forEach(function (card) {

            const active = card.dataset.status === status;

            card.classList.toggle("active", active);

            card.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    statCards.forEach(function (card) {

        card.addEventListener("click", function () {

            switchTab("all");

            statusFilter.value =
                card.dataset.status === "all"
                    ? ""
                    : card.dataset.status;

            updateStatCards();

            updateEmptyState();

        });

    });


    // ================= TRẠNG THÁI DANH SÁCH =================

    function updateEmptyState() {

        const hasFilter = Boolean(
            typeFilter.value ||
            departmentFilter.value ||
            statusFilter.value ||
            dateFilter.value ||
            searchInput.value.trim()
        );

        const title = $("requestEmptyTitle");

        const description = $("requestEmptyDescription");

        const createButton = $("createFirstRequest");

        if (hasFilter) {

            title.textContent =
                "Không tìm thấy đơn từ phù hợp";

            description.textContent =
                "Hãy thử thay đổi từ khóa hoặc bộ lọc.";

            createButton.hidden = true;

        } else if (activeTab === "pending") {

            title.textContent =
                "Không có đơn chờ duyệt";

            description.textContent =
                "Các đơn cần xét duyệt sẽ hiển thị tại đây.";

            createButton.hidden = true;

        } else if (activeTab === "mine") {

            title.textContent =
                "Bạn chưa gửi đơn nào";

            description.textContent =
                "Tạo đơn mới để gửi yêu cầu xét duyệt.";

            createButton.hidden = false;

        } else {

            title.textContent =
                "Chưa có đơn từ nào";

            description.textContent =
                "Các đơn từ của nhân viên sẽ được hiển thị tại đây.";

            createButton.hidden = false;

        }

        $("requestResultCount").textContent =
            "0 kết quả phù hợp";

        $("requestVisibleCount").textContent =
            "Hiển thị 0 đơn từ";

    }


    // ================= SỰ KIỆN BỘ LỌC =================

    [
        typeFilter,
        departmentFilter,
        statusFilter,
        dateFilter

    ].forEach(function (element) {

        element.addEventListener("change", function () {

            updateStatCards();

            updateEmptyState();

        });

    });

    searchInput.addEventListener(
        "input",
        updateEmptyState
    );


    // ================= MỞ POPUP =================

    function openModal(id) {

        const modal = $(id);

        if (!modal) return;

        lastFocusedElement = document.activeElement;

        activeModal = modal;

        modal.hidden = false;

        document.body.classList.add(
            "request-modal-open"
        );

        const firstInput = modal.querySelector(
            "input:not([hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])"
        );

        if (
            firstInput &&
            firstInput.getClientRects().length
        ) {

            firstInput.focus();

        } else {

            modal.querySelector(
                ".request-modal-close"
            )?.focus();

        }

    }


    // ================= ĐÓNG POPUP =================

    function closeModal() {

        if (!activeModal) return;

        activeModal.hidden = true;

        activeModal = null;

        document.body.classList.remove(
            "request-modal-open"
        );

        lastFocusedElement?.focus();

    }

    document.querySelectorAll(
        ".request-modal-overlay [data-close-modal]"
    ).forEach(function (button) {

        button.addEventListener("click", closeModal);

    });

    document.querySelectorAll(
        ".request-modal-overlay"
    ).forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {

                closeModal();

            }

        });

    });


    // ================= HỖ TRỢ BÀN PHÍM =================

    document.addEventListener("keydown", function (event) {

        if (!activeModal) return;

        if (event.key === "Escape") {

            closeModal();

        }

        if (event.key === "Tab") {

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


    // ================= FORM GỬI ĐƠN =================

    const requestForm = $("requestForm");

    const requestType = $("requestType");

    const attendanceType = $("requestAttendanceType");

    const lateType = $("requestLateType");

    const startDate = $("requestStartDate");

    const endDate = $("requestEndDate");


    // ================= ẨN HIỆN TRƯỜNG NHẬP =================

    function toggleGroup(id, visible, required = false) {

        const group = $(id);

        group.hidden = !visible;

        group.querySelectorAll(
            "input, select, textarea"
        ).forEach(function (element) {

            element.disabled = !visible;

            element.required = visible && required;

        });

    }


    // ================= THAY ĐỔI LOẠI ĐƠN =================

    function updateRequestType() {

        const type = requestType.value;

        const groups = [

            "requestLeaveGroup",

            "requestAttendanceGroup",

            "requestLateGroup",

            "requestStartTimeGroup",

            "requestEndTimeGroup",

            "requestLocationGroup",

            "requestCurrentShiftGroup",

            "requestNewShiftGroup"

        ];

        groups.forEach(function (id) {

            toggleGroup(id, false);

        });


        // Nghỉ phép hoặc nghỉ không lương

        if (type === "leave" || type === "unpaid") {

            toggleGroup(
                "requestLeaveGroup",
                true,
                true
            );

        }


        // Bổ sung chấm công

        else if (type === "attendance") {

            toggleGroup(
                "requestAttendanceGroup",
                true,
                true
            );

            const value = attendanceType.value;

            $("requestStartTimeLabel").textContent =
                "Giờ vào cần bổ sung";

            $("requestEndTimeLabel").textContent =
                "Giờ ra cần bổ sung";

            toggleGroup(
                "requestStartTimeGroup",
                value === "check-in" || value === "both",
                true
            );

            toggleGroup(
                "requestEndTimeGroup",
                value === "check-out" || value === "both",
                true
            );

        }


        // Đi muộn hoặc về sớm

        else if (type === "late") {

            toggleGroup(
                "requestLateGroup",
                true,
                true
            );

            if (lateType.value === "late") {

                $("requestStartTimeLabel").textContent =
                    "Giờ vào dự kiến";

                toggleGroup(
                    "requestStartTimeGroup",
                    true,
                    true
                );

            } else {

                $("requestEndTimeLabel").textContent =
                    "Giờ ra dự kiến";

                toggleGroup(
                    "requestEndTimeGroup",
                    true,
                    true
                );

            }

        }


        // Công tác hoặc làm việc từ xa

        else if (type === "business" || type === "remote") {

            toggleGroup(
                "requestLocationGroup",
                true,
                true
            );

        }


        // Tăng ca

        else if (type === "overtime") {

            $("requestStartTimeLabel").textContent =
                "Giờ bắt đầu tăng ca";

            $("requestEndTimeLabel").textContent =
                "Giờ kết thúc tăng ca";

            toggleGroup(
                "requestStartTimeGroup",
                true,
                true
            );

            toggleGroup(
                "requestEndTimeGroup",
                true,
                true
            );

        }


        // Đổi ca

        else if (type === "shift") {

            toggleGroup(
                "requestCurrentShiftGroup",
                true,
                true
            );

            toggleGroup(
                "requestNewShiftGroup",
                true,
                true
            );

        }

        validateShifts();

    }

    requestType.addEventListener(
        "change",
        updateRequestType
    );

    attendanceType.addEventListener(
        "change",
        updateRequestType
    );

    lateType.addEventListener(
        "change",
        updateRequestType
    );


    // ================= KIỂM TRA NGÀY THÁNG =================

    function validateDates(start, end) {

        end.min = start.value;

        if (
            start.value &&
            end.value &&
            end.value < start.value
        ) {

            end.setCustomValidity(
                "Ngày kết thúc không được trước ngày bắt đầu."
            );

        } else {

            end.setCustomValidity("");

        }

    }

    startDate.addEventListener("change", function () {

        validateDates(startDate, endDate);

        endDate.reportValidity();

    });

    endDate.addEventListener("change", function () {

        validateDates(startDate, endDate);

        endDate.reportValidity();

    });


    // ================= KIỂM TRA ĐỔI CA =================

    function validateShifts() {

        const currentShift = $("requestCurrentShift");

        const newShift = $("requestNewShift");

        if (
            requestType.value === "shift" &&
            currentShift.value &&
            currentShift.value === newShift.value
        ) {

            newShift.setCustomValidity(
                "Ca muốn đổi phải khác ca hiện tại."
            );

        } else {

            newShift.setCustomValidity("");

        }

    }

    $("requestCurrentShift").addEventListener(
        "change",
        validateShifts
    );

    $("requestNewShift").addEventListener(
        "change",
        function () {

            validateShifts();

            this.reportValidity();

        }
    );


    // ================= FILE ĐÍNH KÈM =================

    const attachment = $("requestAttachment");

    const fileName = $("requestFileName");

    attachment.addEventListener("change", function () {

        const file = this.files[0];

        fileName.style.color = "#07845e";

        if (!file) {

            fileName.textContent = "";

            return;

        }

        const maxSize = 10 * 1024 * 1024;

        const allowedExtensions = [
            "jpg", "jpeg", "png", "webp",
            "gif", "pdf", "doc", "docx", "xlsx"
        ];

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!allowedExtensions.includes(extension)) {

            fileName.style.color = "#dc2626";

            fileName.textContent =
                "Định dạng file không được hỗ trợ.";

            this.value = "";

            return;

        }

        if (file.size > maxSize) {

            fileName.style.color = "#dc2626";

            fileName.textContent =
                "File không được vượt quá 10 MB.";

            this.value = "";

            return;

        }

        const size = (file.size / 1024 / 1024)
            .toFixed(2);

        fileName.textContent =
            "Đã chọn: " + file.name +
            " (" + size + " MB)";

    });


    // ================= MỞ FORM GỬI ĐƠN =================

    function openRequestForm() {

        requestForm.reset();

        fileName.textContent = "";

        updateRequestType();

        validateDates(startDate, endDate);

        openModal("requestModal");

    }

    $("openRequestModal").addEventListener(
        "click",
        openRequestForm
    );

    $("createFirstRequest").addEventListener(
        "click",
        openRequestForm
    );


    // ================= LỊCH NGHỈ CÔNG TY =================

    const holidayStart = $("holidayStartDate");

    const holidayEnd = $("holidayEndDate");

    holidayStart.addEventListener("change", function () {

        validateDates(holidayStart, holidayEnd);

        holidayEnd.reportValidity();

    });

    holidayEnd.addEventListener("change", function () {

        validateDates(holidayStart, holidayEnd);

        holidayEnd.reportValidity();

    });

    $("openHolidayModal").addEventListener(
        "click",
        function () {

            $("holidayForm").reset();

            validateDates(holidayStart, holidayEnd);

            openModal("holidayModal");

        }
    );


    // ================= THIẾT LẬP NGÀY PHÉP =================

    $("openLeavePolicyModal").addEventListener(
        "click",
        function () {

            openModal("leavePolicyModal");

        }
    );


    // ================= TẠM KHÓA GỬI DỮ LIỆU =================

    const demoForms = [

        "requestForm",

        "holidayForm",

        "leavePolicyForm"

    ];

    demoForms.forEach(function (id) {

        const form = $(id);

        form.addEventListener("submit", function (event) {

            event.preventDefault();

        });

    });


    // ================= KHỞI TẠO =================

    switchTab("all");

    updateRequestType();

    validateDates(startDate, endDate);

    if (window.lucide) {

        window.lucide.createIcons();

    }

});

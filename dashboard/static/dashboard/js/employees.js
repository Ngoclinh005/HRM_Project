
// ================= NEXHRM - EMPLOYEES =================

document.addEventListener("DOMContentLoaded", function () {

    // ================= KHAI BÁO PHẦN TỬ =================

    const modal = document.getElementById("employeeModal");
    const form = document.getElementById("addEmployeeForm");

    const openButton = document.getElementById("openEmployeeModal");
    const closeButton = document.getElementById("closeEmployeeModal");
    const cancelButton = document.getElementById("cancelEmployeeModal");

    const modalTitle = document.getElementById("employeeModalTitle");
    const saveButton = document.getElementById("saveEmployeeButton");
    const saveText = document.getElementById("saveEmployeeText");

    const profileAvatar = document.getElementById("employeeProfileAvatar");
    const profileName = document.getElementById("employeeProfileName");
    const profileDescription = document.getElementById("employeeProfileDescription");
    const profileJoinDate = document.getElementById("profileJoinDate");

    const tabs = document.querySelectorAll(".employee-tab");
    const tabPanels = document.querySelectorAll(".employee-tab-panel");

    let lastFocusedElement = null;
    let initialFormState = "";
    let isSubmitting = false;


    // ================= THÔNG BÁO =================

    function notify(message, type = "info") {

        if (typeof showToast === "function") {
            showToast(message, type);
        } else {
            alert(message);
        }

    }


    // ================= ĐỊNH DẠNG NGÀY =================

    function formatDate(value) {

        if (!value) {
            return "Chưa cập nhật";
        }

        const parts = value.split("-");

        if (parts.length !== 3) {
            return value;
        }

        return `${parts[2]}/${parts[1]}/${parts[0]}`;

    }


    // ================= LẤY CHỮ CÁI TÊN =================

    function getInitials(name) {

        const words = name.trim().split(/\s+/).filter(Boolean);

        if (!words.length) {
            return "";
        }

        if (words.length === 1) {
            return words[0].charAt(0).toUpperCase();
        }

        return (
            words[0].charAt(0) +
            words[words.length - 1].charAt(0)
        ).toUpperCase();

    }


    // ================= CẬP NHẬT HỒ SƠ TÓM TẮT =================

    function updateProfile() {

        const name = document.getElementById("employeeName").value.trim();
        const code = document.getElementById("employeeCode").value.trim();
        const position = document.getElementById("employeePosition").value.trim();
        const startDate = document.getElementById("employeeStartDate").value;

        profileName.textContent = name || "Nhân viên mới";

        profileDescription.textContent =
            [code, position].filter(Boolean).join(" · ")
            || "Thông tin hồ sơ nhân sự";

        profileJoinDate.textContent = formatDate(startDate);

        if (name) {

            profileAvatar.textContent = getInitials(name);

        } else {

            profileAvatar.innerHTML =
                '<i data-lucide="user-round"></i>';

            if (window.lucide) {
                lucide.createIcons();
            }

        }

    }


    // ================= CHUYỂN TAB =================

    function switchTab(tabName) {

        tabs.forEach(function (tab) {

            const active = tab.dataset.tab === tabName;

            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));

        });

        tabPanels.forEach(function (panel) {

            panel.hidden = panel.id !== "tab-" + tabName;

        });

        // Chỉ cho phép lưu ở tab thông tin
        saveButton.disabled = tabName !== "information";

    }

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {

            switchTab(tab.dataset.tab);

        });

    });


    // ================= KIỂM TRA FORM THAY ĐỔI =================

    function getFormState() {

        return JSON.stringify(
            Array.from(new FormData(form).entries())
        );

    }


    // ================= MỞ POPUP =================

    function openModal() {

        lastFocusedElement = document.activeElement;

        modal.hidden = false;

        document.body.classList.add("modal-open");

        switchTab("information");

        updateProfile();

        initialFormState = getFormState();

        document.getElementById("employeeName").focus();

    }


    // ================= ĐÓNG POPUP =================

    function closeModal() {

        if (isSubmitting) return;

        if (getFormState() !== initialFormState) {

            const confirmed = confirm(
                "Thông tin chưa được lưu. Bạn có muốn đóng hồ sơ không?"
            );

            if (!confirmed) return;

        }

        modal.hidden = true;

        document.body.classList.remove("modal-open");

        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }

    }


    // ================= THÊM NHÂN VIÊN =================

    function addEmployee() {

        form.reset();

        document.getElementById("employeeId").value = "";

        document.getElementById("employeeCode").readOnly = false;

        document.getElementById("employeeStatus").value = "active";

        document.getElementById("employeeRemoteWork").checked = false;

        modalTitle.textContent = "Thêm nhân viên";

        saveText.textContent = "Lưu hồ sơ";

        isSubmitting = false;

        openModal();

    }


    // ================= CHỈNH SỬA NHÂN VIÊN =================

    window.editEmployee = function (button) {

        form.reset();

        const data = button.dataset;

        document.getElementById("employeeId").value =
            data.id || "";

        document.getElementById("employeeCode").value =
            data.code || "";

        document.getElementById("employeeName").value =
            data.name || "";

        document.getElementById("employeeEmail").value =
            data.email || "";

        document.getElementById("employeePhone").value =
            data.phone || "";

        document.getElementById("employeeGender").value =
            data.gender || "";

        document.getElementById("employeeAddress").value =
            data.address || "";

        document.getElementById("employeeDob").value =
            data.dob || "";

        document.getElementById("employeeDepartment").value =
            data.department || "";

        document.getElementById("employeePosition").value =
            data.position || "";

        document.getElementById("employeeStatus").value =
            data.status || "active";

        document.getElementById("employeeStartDate").value =
            data.startDate || "";

        document.getElementById("employeeRemoteWork").checked =
            data.remote === "true";

        // Không cho sửa mã nhân viên khi chỉnh sửa
        document.getElementById("employeeCode").readOnly = true;

        modalTitle.textContent = "Chỉnh sửa nhân viên";

        saveText.textContent = "Cập nhật hồ sơ";

        isSubmitting = false;

        openModal();

    };


    // ================= SỰ KIỆN POPUP =================

    openButton.addEventListener("click", addEmployee);

    closeButton.addEventListener("click", closeModal);

    cancelButton.addEventListener("click", closeModal);


    // Đóng khi bấm bên ngoài popup

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {
            closeModal();
        }

    });


    // Đóng khi nhấn ESC

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && !modal.hidden) {

            closeModal();

        }

    });


    // Giữ focus bên trong popup khi sử dụng bàn phím

    modal.addEventListener("keydown", function (event) {

        if (event.key !== "Tab") return;

        const focusable = Array.from(
            modal.querySelectorAll(
                'button, input, select, textarea, a[href]'
            )
        ).filter(function (element) {

            return !element.disabled &&
                   element.getClientRects().length > 0;

        });

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {

            event.preventDefault();
            last.focus();

        } else if (!event.shiftKey && document.activeElement === last) {

            event.preventDefault();
            first.focus();

        }

    });


    // ================= CẬP NHẬT PROFILE KHI NHẬP =================

    [
        "employeeName",
        "employeeCode",
        "employeePosition",
        "employeeStartDate"

    ].forEach(function (id) {

        const element = document.getElementById(id);

        element.addEventListener("input", updateProfile);

        element.addEventListener("change", updateProfile);

    });


    // ================= KIỂM TRA TRƯỚC KHI LƯU =================

    form.addEventListener("submit", function (event) {

        if (isSubmitting) {

            event.preventDefault();
            return;

        }

        const nameInput = document.getElementById("employeeName");

        const dobInput = document.getElementById("employeeDob");

        const name = nameInput.value.trim();

        if (!name) {

            event.preventDefault();

            notify(
                "Vui lòng nhập họ và tên nhân viên.",
                "error"
            );

            nameInput.focus();

            return;

        }

        // Kiểm tra ngày sinh không nằm trong tương lai

        const today = new Date();

        const todayString =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        if (dobInput.value && dobInput.value > todayString) {

            event.preventDefault();

            notify(
                "Ngày sinh không được lớn hơn ngày hiện tại.",
                "error"
            );

            dobInput.focus();

            return;

        }

        nameInput.value = name;

        // Ngăn người dùng bấm lưu nhiều lần

        isSubmitting = true;

        saveButton.disabled = true;

        saveText.textContent = "Đang lưu...";

    });


    // ================= CHỌN NHIỀU NHÂN VIÊN =================

    const selectAll = document.getElementById("selectAllEmployees");

    const employeeCheckboxes = Array.from(
        document.querySelectorAll(".employee-checkbox")
    );

    const selectionToolbar = document.getElementById("selectionToolbar");

    const selectedCount = document.getElementById("selectedCount");

    const clearSelection = document.getElementById("clearSelection");


    function updateSelection() {

        const checked = employeeCheckboxes.filter(function (checkbox) {

            return checkbox.checked;

        });

        selectedCount.textContent = checked.length;

        selectionToolbar.hidden = checked.length === 0;

        employeeCheckboxes.forEach(function (checkbox) {

            const row = checkbox.closest("tr");

            if (row) {

                row.classList.toggle(
                    "selected",
                    checkbox.checked
                );

            }

        });

        if (selectAll) {

            selectAll.checked =
                employeeCheckboxes.length > 0 &&
                checked.length === employeeCheckboxes.length;

            selectAll.indeterminate =
                checked.length > 0 &&
                checked.length < employeeCheckboxes.length;

            selectAll.disabled =
                employeeCheckboxes.length === 0;

        }

    }


    // Chọn tất cả

    if (selectAll) {

        selectAll.addEventListener("change", function () {

            employeeCheckboxes.forEach(function (checkbox) {

                checkbox.checked = selectAll.checked;

            });

            updateSelection();

        });

    }


    // Chọn từng nhân viên

    employeeCheckboxes.forEach(function (checkbox) {

        checkbox.addEventListener("change", updateSelection);

    });


    // Bỏ chọn tất cả

    clearSelection.addEventListener("click", function () {

        employeeCheckboxes.forEach(function (checkbox) {

            checkbox.checked = false;

        });

        updateSelection();

    });

    updateSelection();


    // ================= BỘ LỌC NHÂN VIÊN =================

    const filterForm = document.getElementById("employeeFilterForm");

    if (filterForm) {

        filterForm.querySelectorAll("select").forEach(function (select) {

            select.addEventListener("change", function () {

                filterForm.requestSubmit();

            });

        });

    }


    // ================= NHẬP CSV / EXCEL =================

    const importFile = document.getElementById("employee-import-file");

    const importForm = document.getElementById("employee-import-form");


    if (importFile && importForm) {

        importFile.addEventListener("change", function () {

            const file = importFile.files[0];

            if (!file) return;

            const fileName = file.name.toLowerCase();

            const validFile =
                fileName.endsWith(".csv") ||
                fileName.endsWith(".xlsx");


            // Kiểm tra định dạng file

            if (!validFile) {

                notify(
                    "Vui lòng chọn file CSV hoặc Excel (.xlsx).",
                    "error"
                );

                importFile.value = "";

                return;

            }


            // Giới hạn dung lượng 10 MB

            const maxSize = 10 * 1024 * 1024;

            if (file.size > maxSize) {

                notify(
                    "Dung lượng file không được vượt quá 10 MB.",
                    "error"
                );

                importFile.value = "";

                return;

            }


            // Xác nhận trước khi nhập

            const confirmed = confirm(

                "Bạn có muốn nhập dữ liệu từ file:\n\n" +

                file.name +

                "\n\nDữ liệu nhân viên hiện có có thể được cập nhật."

            );

            if (!confirmed) {

                importFile.value = "";

                return;

            }

            notify(
                "Đang xử lý dữ liệu nhân viên...",
                "info"
            );

            importForm.requestSubmit();

        });

    }


    // ================= KHỞI TẠO ICON =================

    if (window.lucide) {

        lucide.createIcons({
            attrs: {
                "stroke-width": 1.8
            }
        });

    }

});

// ================= TÌM KIẾM TỰ ĐỘNG =================

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById(
        "employeeSearchInput"
    );

    const filterForm = document.getElementById(
        "employeeFilterForm"
    );

    let searchTimer;

    if (searchInput && filterForm) {

        searchInput.addEventListener("input", function () {

            clearTimeout(searchTimer);

            searchTimer = setTimeout(function () {

                filterForm.requestSubmit();

            }, 800);

        });

        searchInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                clearTimeout(searchTimer);

                filterForm.requestSubmit();

            }

        });

    }

});

// ================= MULTI FILTER DROPDOWN =================

document.addEventListener("DOMContentLoaded", function () {

    const filterForm = document.getElementById("employeeFilterForm");

    const filters = document.querySelectorAll(".multi-filter");

    if (!filterForm || !filters.length) return;

    let activeFilter = null;
    let initialState = "";


    // ================= LẤY TRẠNG THÁI BỘ LỌC =================

    function getFilterState() {

        return JSON.stringify(
            Array.from(new FormData(filterForm).entries())
        );

    }


    // ================= CẬP NHẬT SỐ MỤC ĐÃ CHỌN =================

    function updateFilter(filter) {

        const checked = filter.querySelectorAll(
            'input[type="checkbox"]:checked'
        );

        const count = checked.length;

        const countBadge = filter.querySelector(
            ".filter-selected-count"
        );

        const selectionText = filter.querySelector(
            ".filter-selection-text"
        );

        const clearButton = filter.querySelector(
            ".filter-clear"
        );

        countBadge.textContent = count;

        countBadge.hidden = count === 0;

        selectionText.textContent = count > 0
            ? `Đã chọn ${count} mục`
            : "Chưa chọn mục nào";

        clearButton.disabled = count === 0;

        filter.classList.toggle(
            "has-selection",
            count > 0
        );

    }


    // ================= ĐÓNG DROPDOWN =================

    function closeFilter(filter, apply = true) {

        if (!filter) return false;

        const dropdown = filter.querySelector(
            ".filter-dropdown"
        );

        const trigger = filter.querySelector(
            ".filter-trigger"
        );

        dropdown.hidden = true;

        filter.classList.remove("open");

        trigger.setAttribute(
            "aria-expanded",
            "false"
        );

        activeFilter = null;

        // Áp dụng nếu lựa chọn đã thay đổi

        if (apply && getFilterState() !== initialState) {

            filterForm.requestSubmit();

            return true;

        }

        return false;

    }


    // ================= MỞ DROPDOWN =================

    function openFilter(filter) {

        const dropdown = filter.querySelector(
            ".filter-dropdown"
        );

        const trigger = filter.querySelector(
            ".filter-trigger"
        );

        initialState = getFilterState();

        dropdown.hidden = false;

        filter.classList.add("open");

        trigger.setAttribute(
            "aria-expanded",
            "true"
        );

        activeFilter = filter;

    }


    // ================= SỰ KIỆN TỪNG BỘ LỌC =================

    filters.forEach(function (filter) {

        const trigger = filter.querySelector(
            ".filter-trigger"
        );

        const clearButton = filter.querySelector(
            ".filter-clear"
        );

        const checkboxes = filter.querySelectorAll(
            'input[type="checkbox"]'
        );


        // Mở hoặc đóng dropdown

        trigger.addEventListener("click", function () {

            if (activeFilter === filter) {

                closeFilter(filter);

                return;

            }

            if (activeFilter) {

                const submitted = closeFilter(activeFilter);

                if (submitted) return;

            }

            openFilter(filter);

        });


        // Chọn nhiều checkbox

        checkboxes.forEach(function (checkbox) {

            checkbox.addEventListener("change", function () {

                updateFilter(filter);

            });

        });


        // Bỏ chọn tất cả trong bộ lọc hiện tại

        clearButton.addEventListener("click", function () {

            checkboxes.forEach(function (checkbox) {

                checkbox.checked = false;

            });

            updateFilter(filter);

        });


        // Khôi phục trạng thái sau khi tải trang

        updateFilter(filter);

    });


    // ================= ĐÓNG KHI BẤM RA NGOÀI =================

    document.addEventListener("click", function (event) {

        if (
            activeFilter &&
            !activeFilter.contains(event.target)
        ) {

            closeFilter(activeFilter);

        }

    });


    // ================= ĐÓNG KHI NHẤN ESC =================

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && activeFilter) {

            const trigger = activeFilter.querySelector(
                ".filter-trigger"
            );

            closeFilter(activeFilter);

            trigger.focus();

        }

    });

});
// ================= TỰ ĐỘNG ẨN THÔNG BÁO =================

function initEmployeeMessages() {

    const messages = document.querySelectorAll(".employee-message");

    messages.forEach(function (message) {

        function hideMessage() {

            message.style.transition = "opacity 0.4s ease";
            message.style.opacity = "0";

            setTimeout(function () {

                const container = message.parentElement;

                message.remove();

                if (container && container.children.length === 0) {
                    container.remove();
                }

            }, 400);
        }

        // Tự động ẩn thông báo thành công sau 5 giây
        if (message.classList.contains("success")) {
            setTimeout(hideMessage, 5000);
        }

        // Đóng khi bấm nút X
        const closeButton = message.querySelector(".message-close");

        if (closeButton) {
            closeButton.addEventListener("click", hideMessage);
        }

    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEmployeeMessages);
} else {
    initEmployeeMessages();
}
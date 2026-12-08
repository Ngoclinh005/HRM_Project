
// ================= NEXHRM - ĐIỂM DANH =================

document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    let activeStatus = "all";
    let activeModal = null;
    let lastFocusedElement = null;

    // ================= DANH SÁCH NHÂN VIÊN =================

    const employeeRows = Array.from(
        document.querySelectorAll(".attendance-employee-row")
    );

    const statCards = document.querySelectorAll(
        ".attendance-stat-card"
    );

    const filterButtons = document.querySelectorAll(
        ".attendance-filter-button"
    );

    const searchInput = $("attendanceSearchInput");

    if (!searchInput) return;


    // ================= TÌM KIẾM TIẾNG VIỆT =================

    function normalizeText(text) {

        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .trim();

    }


    // ================= LỌC DANH SÁCH =================

    function filterEmployees() {

        const keyword = normalizeText(searchInput.value);

        let visibleCount = 0;

        employeeRows.forEach(function (row) {

            const name = normalizeText(row.dataset.name);

            const code = normalizeText(row.dataset.code);

            const status = row.dataset.status;

            const matchesSearch =
                name.includes(keyword) ||
                code.includes(keyword);

            const matchesStatus =
                activeStatus === "all" ||
                status === activeStatus;

            const visible = matchesSearch && matchesStatus;

            row.hidden = !visible;

            if (visible) {
                visibleCount++;
            }

        });

        $("attendanceResultCount").textContent =
            visibleCount + " nhân viên phù hợp";

        $("attendanceVisibleCount").textContent =
            "Hiển thị " + visibleCount +
            " / " + employeeRows.length + " nhân viên";

        $("attendanceNoResults").hidden =
            visibleCount > 0 || employeeRows.length === 0;

    }


    // ================= ĐỒNG BỘ BỘ LỌC =================

    function setActiveStatus(status) {

        activeStatus = status;

        statCards.forEach(function (card) {

            const active = card.dataset.status === status;

            card.classList.toggle("active", active);

            card.setAttribute("aria-pressed", String(active));

        });

        filterButtons.forEach(function (button) {

            const active = button.dataset.filter === status;

            button.classList.toggle("active", active);

            button.setAttribute("aria-pressed", String(active));

        });

        filterEmployees();

    }


    // Bấm vào thẻ thống kê

    statCards.forEach(function (card) {

        card.addEventListener("click", function () {

            setActiveStatus(card.dataset.status);

        });

    });


    // Bấm vào nút lọc

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            setActiveStatus(button.dataset.filter);

        });

    });


    // Tìm kiếm tự động khi nhập

    searchInput.addEventListener("input", filterEmployees);


    // ================= LÀM MỚI TRANG =================

    $("refreshAttendance").addEventListener(
        "click",
        function () {

            window.location.reload();

        }
    );


    // ================= MỞ POPUP =================

    function openModal(id) {

        const modal = $(id);

        if (!modal) return;

        lastFocusedElement = document.activeElement;

        activeModal = modal;

        modal.hidden = false;

        document.body.classList.add(
            "attendance-modal-open"
        );

        const firstInput = modal.querySelector(
            "input:not([type='hidden']), select, textarea"
        );

        const closeButton = modal.querySelector(
            ".attendance-modal-close"
        );

        if (firstInput && firstInput.getClientRects().length) {

            firstInput.focus();

        } else if (closeButton) {

            closeButton.focus();

        }

    }


    // ================= ĐÓNG POPUP =================

    function closeModal() {

        if (!activeModal) return;

        activeModal.hidden = true;

        activeModal = null;

        document.body.classList.remove(
            "attendance-modal-open"
        );

        if (lastFocusedElement) {

            lastFocusedElement.focus();

        }

    }


    // Đóng bằng nút X hoặc nút Đóng

    document.querySelectorAll(
        "[data-close-modal]"
    ).forEach(function (button) {

        button.addEventListener("click", closeModal);

    });


    // Đóng khi bấm bên ngoài popup

    document.querySelectorAll(
        ".attendance-modal-overlay"
    ).forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {

                closeModal();

            }

        });

    });


    // Đóng bằng phím ESC

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && activeModal) {

            closeModal();

        }

        // Giữ focus bàn phím bên trong popup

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


    // ================= CHẤM CÔNG HỘ =================

    const manualForm = $("manualAttendanceForm");

    const manualType = $("manualType");

    const manualEmployee = $("manualEmployee");

    const checkInGroup = $("manualCheckInGroup");

    const checkOutGroup = $("manualCheckOutGroup");

    const checkInInput = $("manualCheckIn");

    const checkOutInput = $("manualCheckOut");


    // Thay đổi loại chấm công

    function updateManualType() {

        const type = manualType.value;

        const showCheckIn =
            type === "check-in" || type === "both";

        const showCheckOut =
            type === "check-out" || type === "both";

        checkInGroup.hidden = !showCheckIn;

        checkOutGroup.hidden = !showCheckOut;

        checkInInput.required = showCheckIn;

        checkOutInput.required = showCheckOut;

        checkInInput.disabled = !showCheckIn;

        checkOutInput.disabled = !showCheckOut;

    }

    manualType.addEventListener(
        "change",
        updateManualType
    );


    // Mở popup chấm công hộ

    function openManualAttendance(employeeId = "") {

        manualForm.reset();

        manualEmployee.value = employeeId;

        updateManualType();

        syncManualEmployee();

        closeManualDropdown();

        openModal("manualAttendanceModal");

        manualTrigger.focus();

    }

    // Nút chấm công hộ phía trên

    $("openManualAttendance").addEventListener(
        "click",
        function () {

            openManualAttendance();

        }
    );


    // Nút chấm hộ của từng nhân viên

    document.querySelectorAll(
        ".attendance-manual-button"
    ).forEach(function (button) {

        button.addEventListener("click", function () {

            openManualAttendance(
                button.dataset.employeeId
            );

        });

    });


    // ================= MÃ QR TẠI CỬA =================

    $("openAttendanceQR").addEventListener(
        "click",
        function () {

            openModal("attendanceQRModal");

        }
    );

    // ================= DROPDOWN TÌM NHÂN VIÊN =================

    const manualPicker = $("manualEmployeePicker");

    const manualTrigger = $("manualEmployeeTrigger");

    const manualDropdown = $("manualEmployeeDropdown");

    const manualSearch = $("manualEmployeeSearch");

    const manualLabel = $("manualEmployeeLabel");

    const manualOptions = Array.from(
        document.querySelectorAll(".manual-employee-option")
    );


    // Đồng bộ nhân viên đang được chọn

    function syncManualEmployee() {

        const selected = manualOptions.find(function (option) {

            return option.dataset.id === manualEmployee.value;

        });

        manualLabel.textContent = selected
            ? selected.dataset.name + " - " + selected.dataset.code
            : "Chọn nhân viên";

        manualOptions.forEach(function (option) {

            option.classList.toggle(
                "selected",
                option === selected
            );

        });

    }


    // Đóng dropdown

    function closeManualDropdown() {

        manualDropdown.hidden = true;

        manualTrigger.setAttribute("aria-expanded", "false");

    }


    // Tìm kiếm nhân viên

    function filterManualEmployees() {

        const keyword = normalizeText(manualSearch.value);

        let count = 0;

        manualOptions.forEach(function (option) {

            const content = normalizeText(
                option.dataset.name + " " + option.dataset.code
            );

            const visible = content.includes(keyword);

            option.hidden = !visible;

            if (visible) count++;

        });

        $("manualEmployeeEmpty").hidden = count > 0;

    }


    // Mở dropdown

    manualTrigger.addEventListener("click", function () {

        if (!manualDropdown.hidden) {

            closeManualDropdown();

            return;

        }

        manualSearch.value = "";

        filterManualEmployees();

        manualDropdown.hidden = false;

        manualTrigger.setAttribute("aria-expanded", "true");

        manualSearch.focus();

    });


    // Tìm kiếm khi nhập

    manualSearch.addEventListener(
        "input",
        filterManualEmployees
    );


    // Chọn nhân viên

    manualOptions.forEach(function (option) {

        option.addEventListener("click", function () {

            manualEmployee.value = option.dataset.id;

            syncManualEmployee();

            closeManualDropdown();

            manualTrigger.focus();

        });

    });


    // Đóng khi bấm ra ngoài

    document.addEventListener("click", function (event) {

        if (!manualPicker.contains(event.target)) {

            closeManualDropdown();

        }

    });


    // Đóng dropdown bằng ESC

    manualPicker.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && !manualDropdown.hidden) {

            event.stopPropagation();

            closeManualDropdown();

            manualTrigger.focus();

        }

    });


    // ================= THIẾT LẬP VỊ TRÍ =================

    $("openAttendanceLocation").addEventListener(
        "click",
        function () {

            openModal("attendanceLocationModal");

            initAttendanceMap();

        }
    );

    // ================= BẢN ĐỒ GPS =================

    let attendanceMap = null;
    let attendanceMarker = null;
    let attendanceCircle = null;

    const latitudeInput = $("locationLatitude");
    const longitudeInput = $("locationLongitude");
    const radiusInput = $("locationRadius");


    // Lấy bán kính hợp lệ

    function getMapRadius() {

        const radius = Number(radiusInput.value);

        return Number.isFinite(radius) && radius > 0
            ? radius
            : 100;

    }


    // Cập nhật vị trí trên bản đồ

    function updateAttendanceMap(lat, lng, moveMap = true) {

        if (!attendanceMap) return;

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            return;
        }

        const position = [lat, lng];

        latitudeInput.value = lat.toFixed(6);
        longitudeInput.value = lng.toFixed(6);

        if (!attendanceMarker) {

            attendanceMarker = L.marker(position, {
                draggable: true
            }).addTo(attendanceMap);

            attendanceMarker.on("dragend", function () {

                const point = attendanceMarker.getLatLng();

                updateAttendanceMap(
                    point.lat,
                    point.lng,
                    false
                );

            });

        } else {

            attendanceMarker.setLatLng(position);

        }

        const radius = getMapRadius();

        if (!attendanceCircle) {

            attendanceCircle = L.circle(position, {

                radius: radius,
                color: "#3478f6",
                fillColor: "#3478f6",
                fillOpacity: 0.15,
                weight: 2,
                dashArray: "6 4"

            }).addTo(attendanceMap);

        } else {

            attendanceCircle.setLatLng(position);
            attendanceCircle.setRadius(radius);

        }

        $("mapRadiusLabel").textContent =
            radius + " mét";

        if (moveMap) {

            attendanceMap.fitBounds(
                attendanceCircle.getBounds(),
                {
                    padding: [30, 30],
                    maxZoom: 18
                }
            );

        }

    }


    // Khởi tạo bản đồ

    function initAttendanceMap() {

        if (typeof L === "undefined") {

            $("attendanceMap").textContent =
                "Không tải được thư viện bản đồ.";

            return;

        }

        if (!attendanceMap) {

            // Vị trí hiển thị mặc định: Việt Nam

            attendanceMap = L.map("attendanceMap")
                .setView([16.0471, 108.2068], 6);

            L.tileLayer(
                "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    maxZoom: 19,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }
            ).addTo(attendanceMap);

            // Chọn vị trí bằng cách bấm trên bản đồ

            attendanceMap.on("click", function (event) {

                updateAttendanceMap(
                    event.latlng.lat,
                    event.latlng.lng,
                    false
                );

            });

        }

        setTimeout(function () {

            attendanceMap.invalidateSize();

            syncMapFromInputs();

        }, 200);

    }


    // Đồng bộ tọa độ nhập thủ công

    function syncMapFromInputs() {

        if (
            latitudeInput.value.trim() === "" ||
            longitudeInput.value.trim() === ""
        ) {
            return;
        }

        const lat = Number(latitudeInput.value);
        const lng = Number(longitudeInput.value);

        updateAttendanceMap(lat, lng);

    }

    latitudeInput.addEventListener(
        "change",
        syncMapFromInputs
    );

    longitudeInput.addEventListener(
        "change",
        syncMapFromInputs
    );


    // Thay đổi bán kính trực tiếp

    radiusInput.addEventListener("input", function () {

        const radius = getMapRadius();

        $("mapRadiusLabel").textContent =
            radius + " mét";

        if (attendanceCircle) {

            attendanceCircle.setRadius(radius);

        }

    });

    radiusInput.addEventListener("change", function () {

        if (attendanceMap && attendanceCircle) {

            attendanceMap.fitBounds(
                attendanceCircle.getBounds(),
                {
                    padding: [30, 30],
                    maxZoom: 18
                }
            );

        }

    });


    // ================= LẤY TỌA ĐỘ GPS =================

    const locationButton = $("getCurrentLocation");

    const locationFeedback = $("locationFeedback");

    function showLocationFeedback(message, type = "") {

        locationFeedback.className =
            "attendance-location-feedback " + type;

        locationFeedback.textContent = message;

    }

    locationButton.addEventListener("click", function () {

        // Kiểm tra trình duyệt có hỗ trợ GPS không

        if (!navigator.geolocation) {

            showLocationFeedback(
                "Trình duyệt không hỗ trợ định vị GPS.",
                "error"
            );

            return;

        }

        // Kiểm tra môi trường bảo mật

        if (!window.isSecureContext) {

            showLocationFeedback(
                "Cần sử dụng HTTPS hoặc localhost để lấy vị trí.",
                "error"
            );

            return;

        }

        locationButton.disabled = true;

        showLocationFeedback(
            "Đang xác định vị trí hiện tại..."
        );


        navigator.geolocation.getCurrentPosition(

            // Lấy vị trí thành công

            function (position) {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;

                const accuracy =
                    position.coords.accuracy;

                $("locationLatitude").value =
                    latitude.toFixed(6);

                $("locationLongitude").value =
                    longitude.toFixed(6);
                updateAttendanceMap(latitude, longitude);

                showLocationFeedback(
                    "Đã lấy tọa độ. Độ chính xác ước tính: " +
                    Math.round(accuracy) + " mét.",
                    "success"
                );

                locationButton.disabled = false;

            },


            // Lấy vị trí thất bại

            function (error) {

                let message;

                switch (error.code) {

                    case 1:

                        message =
                            "Bạn chưa cấp quyền truy cập vị trí.";

                        break;

                    case 2:

                        message =
                            "Không thể xác định vị trí thiết bị.";

                        break;

                    case 3:

                        message =
                            "Quá thời gian lấy vị trí. Vui lòng thử lại.";

                        break;

                    default:

                        message =
                            "Đã xảy ra lỗi khi lấy vị trí.";

                }

                showLocationFeedback(message, "error");

                locationButton.disabled = false;

            },


            // Cấu hình định vị

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }

        );

    });


    // ================= QUY ĐỊNH CHẤM CÔNG =================

    $("openAttendancePolicy").addEventListener(
        "click",
        function () {

            openModal("attendancePolicyModal");

        }
    );


    // ================= GỬI NHẮC CHẤM CÔNG =================

    $("openAttendanceReminder").addEventListener(
        "click",
        function () {

            openModal("attendanceReminderModal");

        }
    );


    // ================= TẠM KHÓA LƯU DỮ LIỆU =================

    const demoForms = [

        "manualAttendanceForm",

        "attendanceLocationForm",

        "attendancePolicyForm",

        "attendanceReminderForm"

    ];

    demoForms.forEach(function (id) {

        const form = $(id);

        if (form) {

            form.addEventListener("submit", function (event) {

                event.preventDefault();

            });

        }

    });


    // ================= KHỞI TẠO TRANG =================

    setActiveStatus("all");

    updateManualType();

    if (window.lucide) {

        window.lucide.createIcons();

    }

});

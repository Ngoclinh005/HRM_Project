
// ================= NEXHRM - BASE JS =================

document.addEventListener("DOMContentLoaded", function () {

    // ================= HIỂN THỊ NGÀY THÁNG =================

    const dateElement = document.getElementById("currentDate");

    function updateCurrentDate() {
        if (!dateElement) return;

        const today = new Date();

        const options = {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        };

        dateElement.textContent = today.toLocaleDateString(
            "vi-VN",
            options
        );
    }

    updateCurrentDate();

    setInterval(updateCurrentDate, 60000);


    // ================= THU GỌN SIDEBAR =================

    const sidebarToggle = document.getElementById("sidebarToggle");

    function updateSidebarState(collapsed) {
        document.body.classList.toggle(
            "sidebar-collapsed",
            collapsed
        );

        if (sidebarToggle) {
            sidebarToggle.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );
        }
    }

    try {
        const savedState = localStorage.getItem(
            "nexhrm_sidebar_collapsed"
        );

        updateSidebarState(savedState === "true");
    } catch (error) {
        updateSidebarState(false);
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", function () {

            const collapsed = !document.body.classList.contains(
                "sidebar-collapsed"
            );

            updateSidebarState(collapsed);

            try {
                localStorage.setItem(
                    "nexhrm_sidebar_collapsed",
                    String(collapsed)
                );
            } catch (error) {
                console.warn("Không thể lưu trạng thái sidebar.");
            }
        });
    }


    // ================= NÚT LÀM MỚI =================

    const refreshButton = document.getElementById("refreshButton");

    if (refreshButton) {
        refreshButton.addEventListener("click", function () {
            window.location.reload();
        });
    }


    // ================= DROPDOWN =================

    const notificationButton = document.getElementById(
        "notificationButton"
    );

    const notificationDropdown = document.getElementById(
        "notificationDropdown"
    );

    const profileButton = document.getElementById(
        "profileButton"
    );

    const profileDropdown = document.getElementById(
        "profileDropdown"
    );

    function closeDropdown(button, dropdown) {
        if (dropdown) {
            dropdown.hidden = true;
        }

        if (button) {
            button.setAttribute("aria-expanded", "false");
        }
    }

    function toggleDropdown(button, dropdown) {
        if (!button || !dropdown) return;

        const isOpening = dropdown.hidden;

        dropdown.hidden = !isOpening;

        button.setAttribute(
            "aria-expanded",
            String(isOpening)
        );
    }

    function closeAllDropdowns() {
        closeDropdown(
            notificationButton,
            notificationDropdown
        );

        closeDropdown(
            profileButton,
            profileDropdown
        );
    }


    // ================= THÔNG BÁO =================

    if (notificationButton && notificationDropdown) {

        notificationButton.addEventListener("click", function (event) {

            event.stopPropagation();

            closeDropdown(profileButton, profileDropdown);

            toggleDropdown(
                notificationButton,
                notificationDropdown
            );
        });
    }


    // ================= TÀI KHOẢN =================

    if (profileButton && profileDropdown) {

        profileButton.addEventListener("click", function (event) {

            event.stopPropagation();

            closeDropdown(
                notificationButton,
                notificationDropdown
            );

            toggleDropdown(
                profileButton,
                profileDropdown
            );
        });
    }


    // ================= ĐÓNG DROPDOWN =================

    document.addEventListener("click", function (event) {

        if (
            notificationDropdown &&
            !notificationDropdown.contains(event.target) &&
            !notificationButton?.contains(event.target)
        ) {
            closeDropdown(
                notificationButton,
                notificationDropdown
            );
        }

        if (
            profileDropdown &&
            !profileDropdown.contains(event.target) &&
            !profileButton?.contains(event.target)
        ) {
            closeDropdown(
                profileButton,
                profileDropdown
            );
        }
    });


    // Đóng dropdown khi nhấn ESC

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeAllDropdowns();
        }
    });


    // ================= CHỨC NĂNG ĐANG PHÁT TRIỂN =================

    document.querySelectorAll("[data-pending]").forEach(function (item) {

        item.addEventListener("click", function (event) {

            event.preventDefault();

            const featureName = item.textContent.trim();

            closeAllDropdowns();

            showToast(
                featureName + " đang được phát triển.",
                "warning"
            );
        });
    });

});


// ================= THÔNG BÁO TOAST DÙNG CHUNG =================

function showToast(message, type = "info", duration = 3500) {

    const container = document.getElementById("toastContainer");

    if (!container) return;

    const toast = document.createElement("div");

    const validTypes = [
        "info",
        "success",
        "error",
        "warning"
    ];

    if (!validTypes.includes(type)) {
        type = "info";
    }

    toast.className = "toast " + type;

    const icons = {
        info: "ℹ",
        success: "✓",
        error: "✕",
        warning: "⚠"
    };

    const icon = document.createElement("span");

    icon.textContent = icons[type];
    icon.style.fontSize = "18px";

    const content = document.createElement("span");

    content.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(content);

    container.appendChild(toast);

    setTimeout(function () {

        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.3s ease";

        setTimeout(function () {
            toast.remove();
        }, 300);

    }, duration);
}
// ================= LUCIDE ICONS =================

document.addEventListener("DOMContentLoaded", function () {
    if (window.lucide) {
        lucide.createIcons({
            attrs: {
                "stroke-width": 1.8
            }
        });
    }
});
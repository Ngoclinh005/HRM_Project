
// ================= NEXHRM DASHBOARD =================

document.addEventListener("DOMContentLoaded", function () {

    const getLocationButton = document.getElementById("getLocationButton");
    const gpsMessage = document.getElementById("gpsMessage");

    // Lưu vị trí tạm thời
    let currentLocation = null;


    // ================= HIỂN THỊ TRẠNG THÁI GPS =================

    function updateGpsMessage(message, status = "") {

        if (!gpsMessage) return;

        gpsMessage.className = "attendance-gps-message";

        if (status) {
            gpsMessage.classList.add(status);
        }

        gpsMessage.textContent = message;
    }


    // ================= LẤY VỊ TRÍ GPS =================

    function getCurrentLocation() {

        currentLocation = null;

        // Kiểm tra môi trường bảo mật
        if (!window.isSecureContext) {

            updateGpsMessage(
                "Định vị GPS yêu cầu HTTPS hoặc localhost.",
                "error"
            );

            return;
        }

        // Kiểm tra trình duyệt
        if (!navigator.geolocation) {

            updateGpsMessage(
                "Trình duyệt không hỗ trợ định vị GPS.",
                "error"
            );

            return;
        }

        // Trạng thái đang xử lý
        updateGpsMessage(
            "Đang xác định vị trí thiết bị...",
            "loading"
        );

        getLocationButton.disabled = true;

        navigator.geolocation.getCurrentPosition(

            // ================= THÀNH CÔNG =================

            function (position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                const accuracy = position.coords.accuracy;

                currentLocation = {
                    latitude: latitude,
                    longitude: longitude,
                    accuracy: accuracy
                };

                updateGpsMessage(
                    "Đã xác định vị trí. Sai số ước tính: " +
                    Math.round(accuracy) + " mét.",
                    "success"
                );

                getLocationButton.disabled = false;

                if (typeof showToast === "function") {

                    showToast(
                        "Đã lấy vị trí thiết bị thành công.",
                        "success"
                    );
                }
            },


            // ================= XỬ LÝ LỖI =================

            function (error) {

                let message = "";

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
                            "Quá thời gian xác định vị trí. Vui lòng thử lại.";

                        break;

                    default:

                        message =
                            "Đã xảy ra lỗi khi lấy vị trí.";
                }

                updateGpsMessage(message, "error");

                getLocationButton.disabled = false;

                if (typeof showToast === "function") {
                    showToast(message, "error");
                }
            },


            // ================= CẤU HÌNH GPS =================

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    }


    // ================= SỰ KIỆN NÚT LẤY VỊ TRÍ =================

    if (getLocationButton && gpsMessage) {

        getLocationButton.addEventListener(
            "click",
            getCurrentLocation
        );
    }

});

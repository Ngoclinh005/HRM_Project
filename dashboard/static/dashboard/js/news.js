
// ================= NEXHRM - BẢN TIN NỘI BỘ =================

document.addEventListener("DOMContentLoaded", function () {

    // ================= KHAI BÁO PHẦN TỬ =================

    const modal = document.getElementById("newsModal");
    const form = document.getElementById("newsForm");

    const openButton = document.getElementById("openNewsModal");
    const closeButton = document.getElementById("closeNewsModal");
    const cancelButton = document.getElementById("cancelNewsModal");
    const firstNewsButton = document.getElementById("createFirstNews");

    const titleInput = document.getElementById("newsTitle");
    const categoryInput = document.getElementById("newsCategory");
    const contentInput = document.getElementById("newsContent");

    const attachmentInput = document.getElementById("newsAttachment");
    const fileName = document.getElementById("newsFileName");

    const publishButton = document.getElementById("publishNewsButton");

    const searchInput = document.getElementById("newsSearchInput");
    const categoryFilter = document.getElementById("newsCategoryFilter");
    const sortFilter = document.getElementById("newsSortFilter");

    const emptyState = document.getElementById("newsEmptyState");

    if (!modal || !form) return;

    let lastFocusedElement = null;
    let initialFormState = "";


    // ================= THÔNG BÁO =================

    function notify(message, type = "info") {

        if (typeof showToast === "function") {
            showToast(message, type);
        } else {
            alert(message);
        }

    }


    // ================= KIỂM TRA THAY ĐỔI FORM =================

    function getFormState() {

        return JSON.stringify(
            Array.from(new FormData(form).entries()).map(
                function ([key, value]) {

                    return [
                        key,
                        value instanceof File
                            ? value.name
                            : value
                    ];

                }
            )
        );

    }


    // ================= MỞ POPUP =================

    function openModal() {

        lastFocusedElement = document.activeElement;

        form.reset();

        fileName.textContent = "";

        initialFormState = getFormState();

        modal.hidden = false;

        document.body.classList.add("news-modal-open");

        titleInput.focus();

    }


    // ================= ĐÓNG POPUP =================

    function closeModal() {

        if (getFormState() !== initialFormState) {

            const confirmed = confirm(
                "Nội dung chưa được lưu. Bạn có muốn đóng bản tin không?"
            );

            if (!confirmed) return;

        }

        modal.hidden = true;

        document.body.classList.remove("news-modal-open");

        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }

    }


    // ================= SỰ KIỆN POPUP =================

    openButton.addEventListener("click", openModal);

    firstNewsButton.addEventListener("click", openModal);

    closeButton.addEventListener("click", closeModal);

    cancelButton.addEventListener("click", closeModal);


    // Đóng khi bấm bên ngoài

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


    // ================= FILE ĐÍNH KÈM =================

    attachmentInput.addEventListener("change", function () {

        const file = attachmentInput.files[0];

        if (!file) {

            fileName.textContent = "";
            return;

        }

        const allowedExtensions = [
            "jpg",
            "jpeg",
            "png",
            "webp",
            "gif",
            "pdf",
            "doc",
            "docx",
            "xlsx"
        ];

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        // Kiểm tra định dạng

        if (!allowedExtensions.includes(extension)) {

            notify(
                "Định dạng file không được hỗ trợ.",
                "error"
            );

            attachmentInput.value = "";
            fileName.textContent = "";

            return;

        }


        // Giới hạn dung lượng 10 MB

        const maxSize = 10 * 1024 * 1024;

        if (file.size > maxSize) {

            notify(
                "Dung lượng file không được vượt quá 10 MB.",
                "error"
            );

            attachmentInput.value = "";
            fileName.textContent = "";

            return;

        }


        // Hiển thị tên và dung lượng file

        const size = (file.size / 1024).toFixed(1);

        fileName.textContent =
            "Đã chọn: " + file.name + " (" + size + " KB)";

    });


    // ================= TÌM KIẾM VÀ BỘ LỌC =================

    function updateEmptyState() {

        const keyword = searchInput.value.trim();

        const category = categoryFilter.value;

        const heading = emptyState.querySelector("h3");
        const description = emptyState.querySelector("p");

        if (keyword || category) {

            heading.textContent =
                "Không tìm thấy bản tin phù hợp";

            description.textContent =
                "Hãy thử thay đổi từ khóa hoặc danh mục.";

            firstNewsButton.hidden = true;

        } else {

            heading.textContent =
                "Chưa có bản tin nào";

            description.textContent =
                "Các thông báo, tin tức và sự kiện nội bộ sẽ được hiển thị tại đây.";

            firstNewsButton.hidden = false;

        }

    }

    searchInput.addEventListener("input", updateEmptyState);

    categoryFilter.addEventListener("change", updateEmptyState);

    sortFilter.addEventListener("change", updateEmptyState);


    // ================= ĐĂNG BẢN TIN =================

    // Chưa kết nối backend nên tạm khóa chức năng đăng

    publishButton.disabled = true;

    publishButton.title =
        "Chức năng đăng bản tin sẽ được kết nối sau.";

    form.addEventListener("submit", function (event) {

        event.preventDefault();

    });


    // ================= KHỞI TẠO ICON =================

    if (window.lucide) {

        lucide.createIcons({
            attrs: {
                "stroke-width": 1.8
            }
        });

    }

});

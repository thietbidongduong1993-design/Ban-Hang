/* =========================================================
   THONG TIN CONG TY - CHI DOC DU LIEU VAO HTML CO SAN
   GIU NGUYEN CAU TRUC HTML, BIEU TUONG, NHAN VA CSS.

   IndexedDB:
   DB      : THONG_TIN_CONG_TY_DB
   Version : 1
   Store   : thongTinCongTy
   Record  : congTy

   data-show:
   name,address,phone,taxCode,legalRepresentative,businessAccount,personalAccount
   hoac all
   ========================================================= */
(function () {
  "use strict";

  const DB_NAME = "THONG_TIN_CONG_TY_DB";
  const DB_VERSION = 2;
  const STORE_NAME = "thongTinCongTy";
  const COMPANY_ID = "congTy";

  // Tên hiển thị -> đúng tên trường đang lưu trong IndexedDB.
  const FIELD_MAP = {
    name: "tenCongTy",
    address: "diaChi",
    phone: "dienThoai",
    taxCode: "maSoThue",
    businessAccount: "taiKhoanDoanhNghiep",
    personalAccount: "taiKhoanCaNhan",
    legalRepresentative: "daiDienPhapLuat"
  };

  function moDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Không mở được IndexedDB."));
    });
  }

  async function layThongTinCongTy() {
    const db = await moDatabase();

    try {
      return await new Promise((resolve, reject) => {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          resolve(null);
          return;
        }

        const tx = db.transaction(STORE_NAME, "readonly");
        const request = tx.objectStore(STORE_NAME).get(COMPANY_ID);

        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error("Không đọc được dữ liệu công ty."));
      });
    } finally {
      db.close();
    }
  }

  function layTruongDuocChon(container) {
    const setting = (container.getAttribute("data-show") || "all").trim();

    if (!setting || setting.toLowerCase() === "all") {
      return Object.keys(FIELD_MAP);
    }

    return setting
      .split(",")
      .map(key => key.trim())
      .filter(key => Object.prototype.hasOwnProperty.call(FIELD_MAP, key));
  }

  function hienThiVaoHTMLCoSan(container, data) {
    const selected = layTruongDuocChon(container);

    // Chỉ cập nhật span có data-company-field.
    // Không xóa, không tạo lại h1/p, không thay đổi cấu trúc HTML.
    const fieldElements = container.querySelectorAll("[data-company-field]");

    fieldElements.forEach(element => {
      const fieldName = element.getAttribute("data-company-field");
      const dbField = FIELD_MAP[fieldName];

      if (!dbField) return;

      const line = element.closest("p, h1, h2, h3") || element;
      const isSelected = selected.includes(fieldName);
      const value = data && data[dbField] != null
        ? String(data[dbField])
        : "";

      if (!isSelected || !value.trim()) {
        line.hidden = true;
        return;
      }

      line.hidden = false;
      element.textContent = value;
    });
  }

  async function hienThiThongTinCongTy() {
    const containers = document.querySelectorAll(".company[data-show]");
    if (!containers.length) return;

    const data = await layThongTinCongTy();
    containers.forEach(container => hienThiVaoHTMLCoSan(container, data));
  }

  // Giữ tên hàm toàn cục để các trang có thể gọi lại sau khi lưu.
  window.layThongTinCongTy = layThongTinCongTy;
  window.hienThiThongTinCongTy = hienThiThongTinCongTy;

  function khoiDong() {
    hienThiThongTinCongTy().catch(error => {
      console.error("Lỗi hiển thị thông tin công ty:", error);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiDong, { once: true });
  } else {
    khoiDong();
  }
})();

/* =========================================
   QUẢN LÝ ẢNH TRÊN TỪNG THIẾT BỊ
   Chỉ quản lý: logo.png và con-dau.png
   ========================================= */

(function () {
  "use strict";

  const DB_NAME = "QUAN_LY_ANH_DB";
  const DB_VERSION = 1;
  const STORE_NAME = "hinhAnh";

  const DANH_SACH_ANH = ["logo.png", "con-dau.png"];

  let db = null;

  // Mở IndexedDB
  function moDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        const database = event.target.result;

        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = function () {
        db = request.result;
        resolve(db);
      };

      request.onerror = function () {
        reject(request.error);
      };
    });
  }

  // Lưu ảnh mới, thay thế ảnh cũ cùng tên
  function luuAnh(tenAnh, fileAnh) {
    return new Promise((resolve, reject) => {
      if (!DANH_SACH_ANH.includes(tenAnh)) {
        reject(new Error("Tên ảnh không hợp lệ"));
        return;
      }

      if (!(fileAnh instanceof Blob)) {
        reject(new Error("Dữ liệu ảnh không hợp lệ"));
        return;
      }

      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);

      store.put(
        {
          ten: tenAnh,
          duLieu: fileAnh,
          ngayCapNhat: new Date().toISOString(),
        },
        tenAnh,
      );

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  // Xóa ảnh theo tên khỏi IndexedDB
  function xoaAnh(tenAnh) {
    return new Promise((resolve, reject) => {
      if (!DANH_SACH_ANH.includes(tenAnh)) {
        reject(new Error("Tên ảnh không hợp lệ"));
        return;
      }

      if (!db) {
        reject(new Error("Cơ sở dữ liệu chưa sẵn sàng"));
        return;
      }

      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(tenAnh);

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  // Đọc ảnh từ IndexedDB
  function docAnh(tenAnh) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const request = tx.objectStore(STORE_NAME).get(tenAnh);

      request.onsuccess = function () {
        resolve(request.result || null);
      };

      request.onerror = function () {
        reject(request.error);
      };
    });
  }

  // Hiển thị ảnh trên trang HTML
  async function hienThiAnh() {
    const cacAnh = document.querySelectorAll("img[data-company-image]");

    for (const img of cacAnh) {
      const tenAnh = img.dataset.companyImage;

      if (!DANH_SACH_ANH.includes(tenAnh)) continue;

      try {
        const duLieu = await docAnh(tenAnh);

        if (!duLieu || !duLieu.duLieu) {
          if (img.dataset.urlAnhCu) {
            URL.revokeObjectURL(img.dataset.urlAnhCu);
            delete img.dataset.urlAnhCu;
          }
          img.removeAttribute("src");
          console.warn("Chưa có ảnh trong IndexedDB:", tenAnh);
          continue;
        }

        if (img.dataset.urlAnhCu) {
          URL.revokeObjectURL(img.dataset.urlAnhCu);
        }

        const url = URL.createObjectURL(duLieu.duLieu);

        img.src = url;
        img.dataset.urlAnhCu = url;
        img.style.display = "";
      } catch (error) {
        console.error("Lỗi hiển thị ảnh:", error);
      }
    }
  }

  // Khởi tạo cơ sở dữ liệu
  async function khoiTao() {
    try {
      await moDatabase();
      await hienThiAnh();
      console.log("Đã kết nối IndexedDB quản lý ảnh");
    } catch (error) {
      console.error("Lỗi khởi tạo quản lý ảnh:", error);
    }
  }

  // Cung cấp hàm cho các trang HTML và taianh.js
  window.QuanLyAnh = {
    danhSach: DANH_SACH_ANH,
    luuAnh: luuAnh,
    xoaAnh: xoaAnh,
    docAnh: docAnh,
    hienThiAnh: hienThiAnh,
    khoiTao: khoiTao,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiTao);
  } else {
    khoiTao();
  }
})();

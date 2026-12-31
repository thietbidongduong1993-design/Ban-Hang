/* =====================================================
   QUẢN LÝ TẢI VÀ THAY THẾ ẢNH TRONG INDEXEDDB
   ===================================================== */

function khoiTaoTaiAnh() {
  const btn = document.getElementById("btnTaiAnh");

  if (!btn) {
    console.error("Không tìm thấy nút TẢI ẢNH");
    return;
  }

  // Tránh khởi tạo sự kiện nhiều lần
  if (btn.dataset.daKhoiTao === "true") return;
  btn.dataset.daKhoiTao = "true";

  /* =========================================
       TẠO KHUNG TẢI ẢNH
       ========================================= */

  const khung = document.createElement("div");
  khung.id = "khungTaiAnh";

  khung.style.cssText = `
        display: none;
        width: 100%;
        max-width: 900px;
        margin: 15px auto;
        padding: 15px;
        border: 1px solid #ccc;
        border-radius: 10px;
        background: #f8f9fa;
        box-sizing: border-box;
    `;

  khung.innerHTML = `
        <h3 style="text-align:center;color:#176b3a;">
            📷 THAY THẾ HÌNH ẢNH
        </h3>

        <label>Chọn ảnh cần thay:</label>

        <select id="chonTenAnh" style="
            width:100%;
            padding:11px;
            margin:8px 0 15px;
            box-sizing:border-box;
        ">
            <option value="">-- Chọn ảnh --</option>
            <option value="logo.png">Logo công ty (logo.png)</option>
            <option value="con-dau.png">Con dấu (con-dau.png)</option>
        </select>

        <label>Chọn ảnh mới từ thiết bị:</label>

        <input
            type="file"
            id="chonFileAnh"
            accept="image/*"
            style="width:100%;margin:10px 0;"
        >

        <div id="vungXemAnh" style="
            display:none;
            text-align:center;
            margin:12px 0;
        ">
            <img id="anhXemTruoc" alt="Ảnh xem trước" style="
                max-width:100%;
                max-height:220px;
                object-fit:contain;
                border:1px solid #ddd;
                border-radius:8px;
            ">
        </div>

        <div class="nhom-nut-luu-xoa-anh">
            <button type="button" id="btnLuuAnh" class="btn-luu-anh">
                💾 LƯU ẢNH MỚI
            </button>
            <button type="button" id="btnXoaAnh" class="btn-xoa-anh">
                🗑️ XÓA ẢNH
            </button>
        </div>

        <p style="
            font-size:13px;
            color:#555;
            line-height:1.5;
            margin-bottom:0;
        ">
            Ảnh mới sẽ thay thế ảnh cũ trong IndexedDB
            trên thiết bị đang sử dụng.
        </p>
    `;

  // Đặt khung bên dưới hai nút
  const nhomNut = document.querySelector(".nhom-nut-chinh");

  if (nhomNut) {
    nhomNut.insertAdjacentElement("afterend", khung);
  } else {
    btn.insertAdjacentElement("afterend", khung);
  }

  /* =========================================
       MỞ / ĐÓNG KHUNG TẢI ẢNH
       ========================================= */

  btn.addEventListener("click", function () {
    khung.style.display = khung.style.display === "none" ? "block" : "none";
  });

  /* =========================================
       LẤY CÁC PHẦN TỬ TRONG KHUNG
       ========================================= */

  const chonTenAnh = khung.querySelector("#chonTenAnh");
  const chonFileAnh = khung.querySelector("#chonFileAnh");
  const anhXemTruoc = khung.querySelector("#anhXemTruoc");
  const vungXemAnh = khung.querySelector("#vungXemAnh");
  const btnLuuAnh = khung.querySelector("#btnLuuAnh");
  const btnXoaAnh = khung.querySelector("#btnXoaAnh");

  let fileDuocChon = null;
  let urlTam = null;

  /* =========================================
       CHỌN ẢNH VÀ XEM TRƯỚC
       ========================================= */

  chonFileAnh.addEventListener("change", function () {
    fileDuocChon = this.files[0] || null;

    if (urlTam) {
      URL.revokeObjectURL(urlTam);
      urlTam = null;
    }

    if (!fileDuocChon) {
      vungXemAnh.style.display = "none";
      anhXemTruoc.removeAttribute("src");
      return;
    }

    if (!fileDuocChon.type.startsWith("image/")) {
      alert("Vui lòng chọn một file hình ảnh!");

      this.value = "";
      fileDuocChon = null;
      vungXemAnh.style.display = "none";
      return;
    }

    urlTam = URL.createObjectURL(fileDuocChon);

    anhXemTruoc.src = urlTam;
    vungXemAnh.style.display = "block";
  });

  /* =========================================
       LƯU ẢNH MỚI VÀO INDEXEDDB
       ========================================= */

  btnLuuAnh.addEventListener("click", async function () {
    const tenAnh = chonTenAnh.value;

    if (!tenAnh) {
      alert("Vui lòng chọn tên ảnh cần thay!");
      return;
    }

    if (!fileDuocChon) {
      alert("Vui lòng chọn ảnh mới từ thiết bị!");
      return;
    }

    if (!window.QuanLyAnh || typeof window.QuanLyAnh.luuAnh !== "function") {
      alert("Chưa kết nối được hàm lưu ảnh trong Anh.js!");
      console.error("Không tìm thấy QuanLyAnh.luuAnh");
      return;
    }

    btnLuuAnh.disabled = true;
    btnLuuAnh.textContent = "ĐANG LƯU...";

    try {
      // Lưu và ghi đè ảnh cũ
      await window.QuanLyAnh.luuAnh(tenAnh, fileDuocChon);

      // Hiển thị ảnh mới trên trang
      if (typeof window.QuanLyAnh.hienThiAnh === "function") {
        await window.QuanLyAnh.hienThiAnh();
      }

      alert("Đã thay thế ảnh thành công: " + tenAnh);

      // Xóa dữ liệu chọn ảnh tạm
      chonFileAnh.value = "";
      fileDuocChon = null;

      vungXemAnh.style.display = "none";
      anhXemTruoc.removeAttribute("src");

      if (urlTam) {
        URL.revokeObjectURL(urlTam);
        urlTam = null;
      }
    } catch (error) {
      console.error("Lỗi lưu ảnh:", error);
      alert("Không lưu được ảnh: " + error.message);
    } finally {
      btnLuuAnh.disabled = false;
      btnLuuAnh.textContent = "💾 LƯU ẢNH MỚI";
    }
  });

  /* =========================================
       XÓA ẢNH ĐANG CHỌN KHỎI INDEXEDDB
       ========================================= */

  btnXoaAnh.addEventListener("click", async function () {
    const tenAnh = chonTenAnh.value;

    if (!tenAnh) {
      alert("Vui lòng chọn tên ảnh cần xóa!");
      return;
    }

    if (!window.QuanLyAnh || typeof window.QuanLyAnh.xoaAnh !== "function") {
      alert("Chưa kết nối được hàm xóa ảnh trong Anh.js!");
      console.error("Không tìm thấy QuanLyAnh.xoaAnh");
      return;
    }

    const dongY = confirm(
      'Bạn có chắc chắn muốn xóa ảnh "' + tenAnh + '" khỏi IndexedDB?'
    );
    if (!dongY) return;

    btnXoaAnh.disabled = true;
    btnXoaAnh.textContent = "ĐANG XÓA...";

    try {
      await window.QuanLyAnh.xoaAnh(tenAnh);
      await window.QuanLyAnh.hienThiAnh();

      alert("Đã xóa ảnh khỏi IndexedDB: " + tenAnh);

      chonFileAnh.value = "";
      fileDuocChon = null;
      vungXemAnh.style.display = "none";
      anhXemTruoc.removeAttribute("src");

      if (urlTam) {
        URL.revokeObjectURL(urlTam);
        urlTam = null;
      }
    } catch (error) {
      console.error("Lỗi xóa ảnh:", error);
      alert("Không xóa được ảnh: " + error.message);
    } finally {
      btnXoaAnh.disabled = false;
      btnXoaAnh.textContent = "🗑️ XÓA ẢNH";
    }
  });
}

/* =========================================
   KHỞI TẠO SAU KHI HTML SẴN SÀNG
   ========================================= */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", khoiTaoTaiAnh);
} else {
  khoiTaoTaiAnh();
}

// =====================================================
// QUẢN LÝ THÔNG TIN CÔNG TY - INDEXEDDB
// DÙNG CHUNG CHO TOÀN BỘ CÁC TRANG
// =====================================================

(() => {
  "use strict";

  const DB_NAME = "THONG_TIN_CONG_TY_DB";
  const DB_VERSION = 2;
  const STORE_NAME = "thongTinCongTy";
  const ID_CONG_TY = "congTy";

  // ---------------------------------------------------
  // DINH DANG CHU KHI NHAP
  // ---------------------------------------------------

  // Ten cong ty: viet HOA toan bo.
  function dinhDangTenCongTy(value) {
    return String(value || "").toLocaleUpperCase("vi-VN");
  }

  // Cac truong chu: viet hoa chu cai dau moi tu,
  // cac chu cai con lai viet thuong; giu nguyen khoang trang.
  function dinhDangChuDauTu(value) {
    return String(value || "")
      .toLocaleLowerCase("vi-VN")
      .replace(
        /(^|[\s\-/,().]+)(\p{L})/gu,
        (match, dau, chu) => dau + chu.toLocaleUpperCase("vi-VN"),
      );
  }

  function dinhDangDuLieuCongTy(data) {
    return {
      ...data,
      tenCongTy: dinhDangTenCongTy(data.tenCongTy),
      diaChi: dinhDangChuDauTu(data.diaChi),
      maSoThue: String(data.maSoThue || "").trim(),
      dienThoai: String(data.dienThoai || "").trim(),
      taiKhoanDoanhNghiep: dinhDangChuDauTu(data.taiKhoanDoanhNghiep),
      taiKhoanCaNhan: dinhDangChuDauTu(data.taiKhoanCaNhan),
      daiDienPhapLuat: dinhDangTenCongTy(data.daiDienPhapLuat),
    };
  }

  // ---------------------------------------------------
  // 1. KHỞI TẠO INDEXEDDB
  // ---------------------------------------------------

  function moDBThongTinCongTy() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, {
            keyPath: "id",
          });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // ---------------------------------------------------
  // 2. ĐỌC THÔNG TIN ĐÃ LƯU ĐỂ NẠP LẠI VÀO FORM
  // ---------------------------------------------------

  async function docThongTinCongTy() {
    const db = await moDBThongTinCongTy();

    try {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        throw new Error("Database chưa có object store: " + STORE_NAME);
      }

      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const request = tx.objectStore(STORE_NAME).get(ID_CONG_TY);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }

  // ---------------------------------------------------
  // 3. GHI ĐÈ DỮ LIỆU CŨ VÀ LƯU DỮ LIỆU MỚI
  // ---------------------------------------------------

  async function luuThongTinCongTy(data) {
    const db = await moDBThongTinCongTy();

    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);

        // Xóa bản ghi cũ rồi ghi bản ghi mới trong CÙNG một transaction.
        // Nếu lưu lỗi, transaction bị hủy và dữ liệu cũ vẫn được giữ nguyên.
        store.delete(ID_CONG_TY);

        store.put({
          id: ID_CONG_TY,
          tenCongTy: data.tenCongTy,
          diaChi: data.diaChi,
          maSoThue: data.maSoThue,
          dienThoai: data.dienThoai,
          taiKhoanDoanhNghiep: data.taiKhoanDoanhNghiep,
          taiKhoanCaNhan: data.taiKhoanCaNhan,
          daiDienPhapLuat: data.daiDienPhapLuat,
          ngayCapNhat: new Date().toISOString(),
        });

        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }

  // ---------------------------------------------------
  // 3. TẠO GIAO DIỆN NHẬP THÔNG TIN
  // ---------------------------------------------------

  function taoGiaoDienThongTin() {
    if (document.getElementById("khungThongTinCongTy")) return;

    // CSS
    const style = document.createElement("style");

    style.textContent = `
      #khungThongTinCongTy {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 15px;
        background: rgba(0,0,0,0.55);
      }

      #khungThongTinCongTy .form-cong-ty {
        width: 100%;
        max-width: 550px;
        max-height: 90vh;
        overflow-y: auto;
        background: white;
        color: #222;
        padding: 22px;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.25);
      }

      #khungThongTinCongTy .form-title {
        text-align: center;
        font-size: 20px;
        font-weight: bold;
        color: #087f75;
        margin-bottom: 20px;
      }
#khungThongTinCongTy .form-group {
    margin-bottom: 13px;
}

#khungThongTinCongTy .form-row {
    display: flex;
    gap: 10px;
    width: 100%;
}

#khungThongTinCongTy .form-row .form-group {
    width: 50%;
    min-width: 0;
}

#khungThongTinCongTy .form-row input {
    width: 100%;
    min-width: 0;
}

@media(max-width: 480px) {
    #khungThongTinCongTy .form-row {
        gap: 8px;
    }
}
  

      #khungThongTinCongTy label {
        display: block;
        font-weight: bold;
        font-size: 14px;
        margin-bottom: 6px;
      }

      #khungThongTinCongTy input {
        box-sizing: border-box;
        width: 100%;
        min-height: 42px;
        padding: 10px;
        border: 1px solid #ccc;
        border-radius: 6px;
        font-size: 15px;
        background: #fff;
        color: #222;
      }

      #khungThongTinCongTy input:focus {
        outline: none;
        border-color: #11998e;
        box-shadow: 0 0 0 2px rgba(17,153,142,0.12);
      }

      #khungThongTinCongTy .btn-luu-cong-ty {
        width: 100%;
        min-height: 46px;
        margin-top: 10px;
        border: none;
        border-radius: 7px;
        background: #11998e;
        color: white;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
      }

      #khungThongTinCongTy .btn-luu-cong-ty:disabled {
        opacity: 0.6;
        cursor: wait;
      }

      @media(max-width:480px) {
        #khungThongTinCongTy .form-cong-ty {
          padding: 16px;
        }
      }
    `;

    document.head.appendChild(style);

    // HTML
    const khung = document.createElement("div");
    khung.id = "khungThongTinCongTy";

    khung.innerHTML = `
      <div class="form-cong-ty">

        <div class="form-title">
          THÔNG TIN CÔNG TY
        </div>

        <div class="form-group">
          <label for="ctyTen">Tên công ty</label>
          <input id="ctyTen" type="text"
            placeholder="Nhập tên công ty">
        </div>

        <div class="form-group">
          <label for="ctyDiaChi">Địa chỉ</label>
          <input id="ctyDiaChi" type="text"
            placeholder="Nhập địa chỉ công ty">
        </div>

    <div class="form-row">

    <div class="form-group">
        <label for="ctyMaSoThue">Mã số thuế</label>
        <input id="ctyMaSoThue" type="text"
          inputmode="numeric"
          placeholder="Mã số thuế">
    </div>

    <div class="form-group">
        <label for="ctyDienThoai">Điện thoại</label>
        <input id="ctyDienThoai" type="text"
          inputmode="tel"
          placeholder="Số điện thoại">
    </div>

</div>

        <div class="form-group">
          <label for="ctyTaiKhoanDN">Tài khoản doanh nghiệp</label>
          <input id="ctyTaiKhoanDN" type="text"
            placeholder="Nhập số tài khoản và ngân hàng">
        </div>

        <div class="form-group">
          <label for="ctyTaiKhoanCN">Tài khoản cá nhân</label>
          <input id="ctyTaiKhoanCN" type="text"
            placeholder="Nhập số tài khoản và ngân hàng">
        </div>

        <div class="form-group">
          <label for="ctyDaiDienPhapLuat">Đại Diện Pháp Luật</label>
          <input id="ctyDaiDienPhapLuat" type="text"
            placeholder="Nhập họ tên người đại diện pháp luật">
        </div>

        <button type="button"
          id="btnLuuThongTinCongTy"
          class="btn-luu-cong-ty">
          LƯU THÔNG TIN
        </button>

      </div>
    `;

    document.body.appendChild(khung);

    // Chi chuan hoa chu khi bam LUU, khong can thiep luc dang go/nhap giong noi.

    // Bấm ra ngoài bảng để đóng
    khung.addEventListener("click", function (e) {
      if (e.target === khung) {
        khung.style.display = "none";
      }
    });

    // Nhấn ESC để đóng
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        khung.style.display = "none";
      }
    });

    // Gắn sự kiện lưu
    document
      .getElementById("btnLuuThongTinCongTy")
      .addEventListener("click", xuLyLuuThongTin);
  }

  // ---------------------------------------------------
  // 4. MỞ FORM VÀ NẠP LẠI THÔNG TIN ĐÃ LƯU
  // Mỗi lần mở form sẽ đọc bản ghi hiện có trong IndexedDB.
  // ---------------------------------------------------

  window.moCaiDatCongTy = async function () {
    taoGiaoDienThongTin();

    const khung = document.getElementById("khungThongTinCongTy");
    const cacTruong = {
      tenCongTy: "ctyTen",
      diaChi: "ctyDiaChi",
      maSoThue: "ctyMaSoThue",
      dienThoai: "ctyDienThoai",
      taiKhoanDoanhNghiep: "ctyTaiKhoanDN",
      taiKhoanCaNhan: "ctyTaiKhoanCN",
      daiDienPhapLuat: "ctyDaiDienPhapLuat",
    };

    // Xóa dữ liệu đang hiển thị trước khi nạp bản ghi mới nhất.
    Object.values(cacTruong).forEach((id) => {
      document.getElementById(id).value = "";
    });

    // Hiện form ngay, sau đó tải dữ liệu đã lưu.
    khung.style.display = "flex";

    try {
      const data = await docThongTinCongTy();

      // Chỉ điền các trường có trong bản ghi; nếu chưa từng lưu thì để trống.
      if (data) {
        Object.entries(cacTruong).forEach(([tenTruong, id]) => {
          document.getElementById(id).value = data[tenTruong] || "";
        });
      }
    } catch (error) {
      console.error("Lỗi tải thông tin công ty vào form:", error);
      alert("Không tải được thông tin đã lưu. Vui lòng kiểm tra IndexedDB.");
    }
  };

  // ---------------------------------------------------
  // 6. XỬ LÝ NÚT LƯU
  // ---------------------------------------------------

  async function xuLyLuuThongTin() {
    const nutLuu = document.getElementById("btnLuuThongTinCongTy");

    const data = dinhDangDuLieuCongTy({
      tenCongTy: document.getElementById("ctyTen").value.trim(),
      diaChi: document.getElementById("ctyDiaChi").value.trim(),
      maSoThue: document.getElementById("ctyMaSoThue").value.trim(),
      dienThoai: document.getElementById("ctyDienThoai").value.trim(),
      taiKhoanDoanhNghiep: document
        .getElementById("ctyTaiKhoanDN")
        .value.trim(),
      taiKhoanCaNhan: document.getElementById("ctyTaiKhoanCN").value.trim(),
      daiDienPhapLuat: document
        .getElementById("ctyDaiDienPhapLuat")
        .value.trim(),
    });

    if (!data.tenCongTy) {
      alert("Vui lòng nhập tên công ty.");
      document.getElementById("ctyTen").focus();
      return;
    }

    nutLuu.disabled = true;
    nutLuu.textContent = "ĐANG LƯU...";

    try {
      await luuThongTinCongTy(data);

      // Làm rỗng toàn bộ INPUT sau khi lưu
      document.getElementById("ctyTen").value = "";
      document.getElementById("ctyDiaChi").value = "";
      document.getElementById("ctyMaSoThue").value = "";
      document.getElementById("ctyDienThoai").value = "";
      document.getElementById("ctyTaiKhoanDN").value = "";
      document.getElementById("ctyTaiKhoanCN").value = "";
      document.getElementById("ctyDaiDienPhapLuat").value = "";

      // Ẩn bảng sau khi lưu
      document.getElementById("khungThongTinCongTy").style.display = "none";

      // Gọi hàm hiển thị do thongtin.js quản lý.
      // Cty.js không tự khai báo lại hàm này để tránh xung đột.
      if (typeof window.hienThiThongTinCongTy === "function") {
        await window.hienThiThongTinCongTy();
      }

      alert("Đã lưu thông tin công ty thành công!");
    } catch (error) {
      console.error("Lỗi lưu thông tin:", error);
      alert("Không lưu được thông tin công ty. Vui lòng thử lại.");
    } finally {
      nutLuu.disabled = false;
      nutLuu.textContent = "LƯU THÔNG TIN";
    }
  }

  // ---------------------------------------------------
  // Cty.js chỉ quản lý nhập và lưu thông tin.
  // Việc đọc/hiển thị trên các trang do thongtin.js đảm nhiệm.
  // ---------------------------------------------------
})();

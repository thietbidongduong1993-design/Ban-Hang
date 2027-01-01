// =====================================================
// THANHTOAN.JS - NHẬN DỮ LIỆU TỪ TRANG BÁO GIÁ
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
  const vungPhieu = document.getElementById("vungThanhToan");
  if (!vungPhieu) return;

  const phieu = vungPhieu.querySelector(".phieu");
  const tbody = phieu.querySelector('[data-role="danhSachHang"]');
  const oTamUng = document.getElementById("tienTamUng");
  const btnPDF = document.getElementById("btnXuatPDF");

  // Hai ngày độc lập: mặc định là ngày hiện tại, người dùng được tự chọn lại.
  const cacOChonNgay = [
    document.getElementById("ngayBaoGia"),
    document.getElementById("ngayHopDong"),
  ].filter(Boolean);

  function ngayHienTaiISO() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function dinhDangNgayVN(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    const [nam, thang, ngay] = iso.split("-");
    return ngay + "/" + thang + "/" + nam;
  }

  cacOChonNgay.forEach(function (o) {
    if (!o.value) o.value = ngayHienTaiISO();
  });

  // Chuyển ô chọn ngày thành chữ DD/MM/YYYY trong lúc in/xuất PDF,
  // sau đó khôi phục nguyên ô nhập để người dùng tiếp tục chỉnh sửa.
  function chuyenNgaySangChu() {
    cacOChonNgay.forEach(function (o) {
      if (o.dataset.printText === "1") return;
      const span = document.createElement("span");
      span.className = "ngay-in-pdf";
      span.textContent = dinhDangNgayVN(o.value);
      span.style.font = "inherit";
      o.dataset.printText = "1";
      o.hidden = true;
      o.insertAdjacentElement("afterend", span);
    });
  }

  function khoiPhucOChonNgay() {
    cacOChonNgay.forEach(function (o) {
      if (o.dataset.printText !== "1") return;
      const span = o.nextElementSibling;
      if (span && span.classList.contains("ngay-in-pdf")) span.remove();
      o.hidden = false;
      delete o.dataset.printText;
    });
  }

  window.addEventListener("beforeprint", chuyenNgaySangChu);
  window.addEventListener("afterprint", khoiPhucOChonNgay);



  function ganText(field, value) {
    const el = phieu.querySelector('[data-field="' + field + '"]');
    if (el) el.textContent = value == null ? "" : value;
  }

  function laySo(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    return Number(String(value || "").replace(/[^\d-]/g, "")) || 0;
  }

  function dinhDangTien(value) {
    return Math.round(Number(value) || 0).toLocaleString("vi-VN") + " đ";
  }

  // Ngày lập được nạp mặc định; người dùng có thể nhấn vào dòng ngày trong HTML để sửa thủ công.
  // Nội dung người dùng nhập sẽ được giữ nguyên khi in và xuất PDF.
  function layNgay() {
    const d = new Date();

    return (
      "Ngày(Date) " +
      String(d.getDate()).padStart(2, "0") +
      " Tháng(Month) " +
      String(d.getMonth() + 1).padStart(2, "0") +
      " Năm(Year) " +
      d.getFullYear()
    );
  }

  function taoDongHang(hang, index) {
    const tr = document.createElement("tr");
    const ten = hang.TenHang ?? hang.tenHang ?? "";
    const dvt = hang.DonViTinh ?? hang.dvt ?? "";
    const soLuong = Number(hang.SoLuong ?? hang.soLuong ?? 0) || 0;
    const donGia = laySo(hang.DonGia ?? hang.donGia ?? 0);
    const thanhTien = Math.round(donGia * soLuong);
    const giaTri = [
      index + 1,
      ten,
      dvt,
      soLuong,
      dinhDangTien(donGia),
      dinhDangTien(thanhTien),
    ];

    giaTri.forEach(function (value) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    return tr;
  }

  function capNhatConLai() {
    const tongThanhToan = laySo(
      phieu.querySelector('[data-field="tongThanhToan"]')?.dataset.raw || 0,
    );
    const tamUngText = oTamUng.value.trim();
    const tamUng = laySo(tamUngText);
    const conLai = tongThanhToan - tamUng;
    ganText("tienConLai", dinhDangTien(conLai));
  }

  function dinhDangOtamUng() {
    const so = laySo(oTamUng.value);
    oTamUng.value =
      oTamUng.value.trim() === "" ? "" : so.toLocaleString("vi-VN");
    capNhatConLai();
  }

  function napDuLieu() {
    let data = null;
    try {
      const raw = sessionStorage.getItem("duLieuThanhToan");
      if (raw) data = JSON.parse(raw);
    } catch (error) {
      console.error("Không đọc được dữ liệu thanh toán:", error);
    }

    if (!data) {
      ganText("ngayLap", layNgay());
      return;
    }

    ganText(
      "tenCongTy",
      data.tenCongTy || "CÔNG TY CỔ PHẦN THIẾT BỊ XÂY DỰNG ĐÔNG DƯƠNG",
    );
    ganText(
      "tenCongTyEN",
      data.tenCongTyEN ||
        "Dong Duong Construction Equipment Joint Stock Company",
    );
    ganText(
      "diaChiCongTy",
      data.diaChiCongTy || "ĐỊA CHỈ : 145 Tây Thạnh, Phường Tây Thạnh, TP.HCM",
    );
    ganText(
      "dienThoaiCongTy",
      data.dienThoaiCongTy || "ĐIỆN THOẠI : 0986.007.646 (Hà Thị Thủy)",
    );
    ganText("soDonHang", data.soDonHang || "");
    ganText("ngayLap", layNgay());
    ganText("khachHang", data.khachHang || "");
    ganText("diaChi", data.diaChi || "");
    ganText("dienThoai", data.dienThoai || "");

    const tongTienHang = laySo(data.tongTienHang);
    const tienVAT = laySo(data.tienVAT);
    // VAT được truyền vào là số tiền trực tiếp, không tính theo phần trăm.
    const tongThanhToan = tongTienHang + tienVAT;

    ganText("tongTienHang", dinhDangTien(tongTienHang));
    ganText("tienVAT", dinhDangTien(tienVAT));
    const elTong = phieu.querySelector('[data-field="tongThanhToan"]');
    if (elTong) {
      elTong.dataset.raw = String(tongThanhToan);
      elTong.textContent = dinhDangTien(tongThanhToan);
    }

    tbody.innerHTML = "";
    (Array.isArray(data.danhSachHang) ? data.danhSachHang : []).forEach(
      function (hang, index) {
        tbody.appendChild(taoDongHang(hang, index));
      },
    );

    // Ô tạm ứng luôn để trống khi mở phiếu.
    oTamUng.value = "";
    capNhatConLai();
  }

  oTamUng.addEventListener("input", dinhDangOtamUng);

  if (btnPDF) {
    btnPDF.addEventListener("click", xuatPDF);
  }

  async function xuatPDF() {
    if (typeof window.html2pdf !== "function") {
      alert("Chưa tải được thư viện html2pdf.");
      return;
    }
    if (!window.PDFChung || typeof window.PDFChung.xuat !== "function") {
      alert("Chưa tải được PDFChung.js. Vui lòng kiểm tra đường dẫn.");
      return;
    }
    try {
      btnPDF.disabled = true;
      btnPDF.textContent = "ĐANG TẠO PDF...";

      const soDon = (
        phieu.querySelector('[data-field="soDonHang"]')?.textContent ||
        "ThanhToan"
      ).replace(/[\\/:*?"<>|]/g, "_");

      chuyenNgaySangChu();

      // Chỉ điều chỉnh font tạm thời khi xuất PDF:
      // Từ tiêu đề đến số tài khoản giảm 1px; riêng nhãn "Tạm Ứng"
      // tăng 2px so với kích thước CSS hiện tại.
      const fontGoc = [];
      const cacPhanTu = phieu.querySelectorAll(
        ".tieu-de, .tieu-de *, .thong-tin-khach, .thong-tin-khach *, " +
        ".bang-hang, .bang-hang *, .tong-ket, .tong-ket *, " +
        ".thong-tin-chuyen-khoan, .thong-tin-chuyen-khoan *, " +
        ".company h1, .company [data-field='tenCongTy'], " +
        ".cot-phai-dau-phieu .ten-en, .cot-phai-dau-phieu .ten-en *"
      );

      cacPhanTu.forEach(function (el) {
        const fontSo = parseFloat(window.getComputedStyle(el).fontSize);
        if (Number.isNaN(fontSo)) return;

        fontGoc.push({
          el: el,
          value: el.style.getPropertyValue("font-size"),
          priority: el.style.getPropertyPriority("font-size"),
        });

        const laNhanTamUng = el.matches(".tam-ung label");
        const laKhoiCongTy =
          el.matches(".company h1, .company [data-field='tenCongTy']");
        const laMauSo05 =
          el.matches(".cot-phai-dau-phieu .ten-en, .cot-phai-dau-phieu .ten-en *");
        const thuocBangHang = !!el.closest(".bang-hang");
        const thuocSoTienPhaiThu = !!el.closest(".con-lai");
        const thuocTongKet = !!el.closest(".tong-ket");

        // Tên công ty và toàn bộ 3 dòng Mẫu số 05: tăng 2px khi xuất PDF.
        // Các mức điều chỉnh PDF đã thiết lập cho những phần khác được giữ nguyên.
        let fontMoi;
        if (laNhanTamUng) {
          fontMoi = fontSo + 2;
        } else if (laKhoiCongTy || laMauSo05) {
          fontMoi = fontSo + 2;
        } else if (thuocBangHang || thuocSoTienPhaiThu) {
          fontMoi = fontSo + 1;
        } else if (thuocTongKet) {
          fontMoi = fontSo + 1;
        } else {
          fontMoi = fontSo - 1;
        }

        el.style.setProperty("font-size", fontMoi + "px", "important");
      });

      try {
      await window.PDFChung.xuat({
        element: phieu,
        options: {
          margin: [8, 8, 8, 8],
          filename: "Phieu_Thanh_Toan_" + soDon + ".pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            scrollY: 0,
            windowWidth: Math.max(
              document.documentElement.clientWidth,
              phieu.scrollWidth,
            ),
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
          },
          pagebreak: { mode: ["css", "legacy"] },
        },
        mode: "auto",
      });
      } finally {
        // Khôi phục chính xác font chữ ban đầu sau khi tạo PDF.
        fontGoc.forEach(function (item) {
          if (item.value) {
            item.el.style.setProperty("font-size", item.value, item.priority);
          } else {
            item.el.style.removeProperty("font-size");
          }
        });

        khoiPhucOChonNgay();
      }

      if (window.parent !== window) {
        window.parent.postMessage(
          { type: "thanhToanDaXuat" },
          window.location.origin,
        );
      }
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      alert("Không thể xuất PDF: " + (error.message || error));
    } finally {
      btnPDF.disabled = false;
      btnPDF.textContent = "XUẤT PDF";
    }
  }

  napDuLieu();
});

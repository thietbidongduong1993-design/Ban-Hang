/* =====================================================
   PHIẾU XUẤT KHO - JAVASCRIPT
   Giữ kết nối dữ liệu từ Báo giá và IndexedDB
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const vungPhieu = document.getElementById("vungTaoPhieu");
  if (!vungPhieu) {
    console.error("Không tìm thấy vùng tạo phiếu.");
    return;
  }
  const phieu = vungPhieu.querySelector(".phieu");
  const tbody = phieu && phieu.querySelector('[data-role="danhSachHang"]');
  if (!phieu || !tbody) {
    console.error("Thiếu nội dung phiếu hoặc bảng hàng hóa.");
    return;
  }

  khoiTaoSoPhieuXuatKho();

  function phieuGanText(field, value) {
    const el = phieu.querySelector('[data-field="' + field + '"]');
    if (el) el.textContent = value || "";
  }

  // Dòng chữ mẫu biểu thay cho tên công ty tiếng Anh.
  phieuGanText(
    "tenCongTyEN",
    "Mẫu số 02 - VT (Ban hành theo Thông tư 200/2014/TT-BTC ngày 22/12/2014 của Bộ Tài chính)",
  );

  // Nạp thông tin công ty từ IndexedDB qua thongtin.js.
  (async function napThongTinCongTy() {
    try {
      if (typeof window.layThongTinCongTy !== "function")
        throw new Error(
          "Không tìm thấy hàm layThongTinCongTy() trong thongtin.js.",
        );
      const data = await window.layThongTinCongTy();
      if (!data) {
        console.warn("Chưa có thông tin công ty trong IndexedDB.");
        return;
      }
      const tenCongTy = String(data.tenCongTy || "").trim();
      const diaChi = String(data.diaChi || "").trim();
      const dienThoai = String(data.dienThoai || "").trim();
      const maSoThue = String(
        data.maSoThue || data.taxCode || data.maSoThueCongTy || "",
      ).trim();
      phieuGanText("tenCongTy", tenCongTy);
      phieuGanText(
        "diaChiCongTy",
        !diaChi
          ? ""
          : /^địa chỉ\s*:/i.test(diaChi)
            ? diaChi
            : "ĐỊA CHỈ : " + diaChi,
      );
      phieuGanText(
        "dienThoaiCongTy",
        !dienThoai
          ? ""
          : /^điện thoại\s*:/i.test(dienThoai)
            ? dienThoai
            : "ĐIỆN THOẠI : " + dienThoai,
      );
      phieuGanText(
        "maSoThueCongTy",
        !maSoThue
          ? ""
          : /^mã số thuế\s*:/i.test(maSoThue)
            ? maSoThue
            : "MÃ SỐ THUẾ : " + maSoThue,
      );
    } catch (loi) {
      console.error("Không lấy được thông tin công ty:", loi);
    }
  })();

  function layNgayLapPhieu() {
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

  // LẤY NGÀY TỪ BÁO GIÁ
  function dinhDangNgayBaoGia(ngay) {
    if (!ngay) return layNgayLapPhieu();

    const parts = ngay.split("-");
    if (parts.length !== 3) return layNgayLapPhieu();

    const [ngaySo, thangSo, namSo] = parts;

    return (
      "Ngày(Date) " +
      ngaySo +
      " Tháng(Month) " +
      thangSo +
      " Năm(Year) " +
      namSo
    );
  }

  const ngayTuBaoGia = sessionStorage.getItem("ngayLapPhieuXuatKho");

  phieuGanText("ngayLap", dinhDangNgayBaoGia(ngayTuBaoGia));
  phieuGanText("quyenSo", "10");
  phieuGanText("soPhieu", "00045");
  phieuGanText(
    "khachHang",
    sessionStorage.getItem("khachHangPhieuXuatKho") || "",
  );
  phieuGanText("diaChi", sessionStorage.getItem("diaChiPhieuXuatKho") || "");
  phieuGanText(
    "dienThoai",
    sessionStorage.getItem("dienThoaiPhieuXuatKho") || "",
  );

  function docBaSo(n, docDayDu) {
    const chuSo = [
      "không",
      "một",
      "hai",
      "ba",
      "bốn",
      "năm",
      "sáu",
      "bảy",
      "tám",
      "chín",
    ];
    const tram = Math.floor(n / 100),
      chuc = Math.floor((n % 100) / 10),
      donVi = n % 10;
    const kq = [];
    if (tram > 0) kq.push(chuSo[tram] + " trăm");
    else if (docDayDu) kq.push("không trăm");
    if (chuc === 0) {
      if (donVi > 0 && (tram > 0 || docDayDu)) kq.push("lẻ");
    } else if (chuc === 1) kq.push("mười");
    else kq.push(chuSo[chuc] + " mươi");
    if (donVi > 0) {
      let ten = chuSo[donVi];
      if (chuc >= 2 && donVi === 1) ten = "mốt";
      if (chuc >= 2 && donVi === 4) ten = "tư";
      if (chuc >= 1 && donVi === 5) ten = "lăm";
      kq.push(ten);
    }
    return kq.join(" ");
  }

  function phieuDocSoThanhChu(giaTri) {
    const chuoi = String(giaTri ?? "").trim();
    if (!chuoi) return "";
    const so = Number(chuoi.replace(/,/g, ""));
    if (!Number.isSafeInteger(so) || so < 0) return chuoi;
    if (so === 0) return "không";
    const donViNhom = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ"];
    let conLai = so,
      cacNhom = [],
      viTri = 0;
    while (conLai > 0) {
      const nhom = conLai % 1000;
      if (nhom > 0) cacNhom.push({ giaTri: nhom, viTri });
      conLai = Math.floor(conLai / 1000);
      viTri++;
    }
    if (viTri > donViNhom.length) return chuoi;
    cacNhom.reverse();
    return cacNhom
      .map(
        (nhom, index) =>
          docBaSo(nhom.giaTri, index > 0) +
          (donViNhom[nhom.viTri] ? " " + donViNhom[nhom.viTri] : ""),
      )
      .join(" ");
  }

  function phieuTaoDong(tenHang, dvt, soLuong) {
    const tr = document.createElement("tr");
    const values = [
      tenHang || "",
      dvt || "",
      soLuong || "",
      soLuong || "",
      phieuDocSoThanhChu(soLuong),
    ];
    values.forEach((value, index) => {
      const td = document.createElement("td");
      td.textContent = value;
      if (index === 0) td.className = "ten-hang";
      if (index === 4) td.className = "bang-chu";
      tr.appendChild(td);
    });
    return tr;
  }

  tbody.innerHTML = "";
  window.napHangHoaTuBangBaoGia = function (danhSachHang) {
    if (!Array.isArray(danhSachHang)) {
      console.error("Dữ liệu hàng hóa không hợp lệ.");
      return;
    }
    tbody.innerHTML = "";
    danhSachHang.forEach((hang) => {
      const tenHang = String(hang.tenHang || "").trim();
      const dvt = String(hang.dvt || "").trim();
      const soLuong = String(hang.soLuong ?? "").trim();
      if (tenHang) tbody.appendChild(phieuTaoDong(tenHang, dvt, soLuong));
    });
    console.log("Đã nhận", tbody.rows.length, "dòng hàng hóa.");
  };

  const btnPDF = document.getElementById("btnXuatPDF");
  if (btnPDF) btnPDF.addEventListener("click", taiPhieuXuatKho);

  const duLieu = sessionStorage.getItem("duLieuPhieuXuatKho");
  if (duLieu) {
    try {
      window.napHangHoaTuBangBaoGia(JSON.parse(duLieu));
      sessionStorage.removeItem("duLieuPhieuXuatKho");
      if (tbody.rows.length > 0) setTimeout(taiPhieuXuatKho, 700);
      else alert("Không có hàng hóa hợp lệ để xuất kho.");
    } catch (loi) {
      console.error("Lỗi nhận dữ liệu:", loi);
      alert("Dữ liệu phiếu xuất kho không hợp lệ.");
    }
  }
  console.log("Đã khởi tạo phiếu xuất kho.");
});

function khoiTaoSoPhieuXuatKho() {
  const oSoPhieu = document.getElementById("soPhieuXuatKho");
  if (!oSoPhieu) return;
  try {
    const soDaLuu = localStorage.getItem("soPhieuXuatKho");
    if (soDaLuu) oSoPhieu.value = soDaLuu;
  } catch (loi) {
    console.error("Không đọc được số phiếu đã lưu:", loi);
  }
}

async function taiPhieuXuatKho() {
  const phieu = document.getElementById("vungTaoPhieu");
  if (!phieu) {
    alert("Không tìm thấy phiếu xuất kho.");
    return;
  }
  if (typeof window.html2pdf !== "function") {
    alert("Chưa tải được thư viện html2pdf.");
    return;
  }
  const btn = document.getElementById("btnXuatPDF");
  const oSoPhieu = document.getElementById("soPhieuXuatKho");
  const soPhieu = oSoPhieu ? oSoPhieu.value.trim() : "00045";
  if (!soPhieu) {
    alert("Vui lòng nhập số phiếu.");
    return;
  }
  try {
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Đang tạo PDF...";
    }
    const tenFile =
      "Phieu_Xuat_Kho_" + soPhieu.replace(/[\\/:*?"<>|]/g, "_") + ".pdf";
    const tuyChonPDF = {
      margin: [8, 8, 8, 8],
      filename: tenFile,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollY: 0,
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };
    if (window.PDFChung && typeof window.PDFChung.xuat === "function") {
      await window.PDFChung.xuat({
        element: phieu,
        options: tuyChonPDF,
        mode: "auto",
      });
    } else {
      await window.html2pdf().set(tuyChonPDF).from(phieu).save();
    }
    console.log("Xuất PDF thành công.");
    if (oSoPhieu) {
      const soPhieuMoi = String(Number(soPhieu) + 1).padStart(5, "0");
      oSoPhieu.value = soPhieuMoi;
      try {
        localStorage.setItem("soPhieuXuatKho", soPhieuMoi);
      } catch (loi) {
        console.error("Không lưu được số phiếu:", loi);
        alert("Không lưu được số phiếu kế tiếp.");
      }
    }
    if (window.parent !== window)
      window.parent.postMessage(
        { type: "phieuXuatKhoDaXuat" },
        window.location.origin,
      );
  } catch (loi) {
    console.error("Lỗi xuất PDF:", loi);
    alert("Không thể xuất PDF: " + loi.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "XUẤT PDF";
    }
  }
}

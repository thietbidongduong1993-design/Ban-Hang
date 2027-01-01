// =====================================================
// CHỨNG NHẬN XUẤT XƯỞNG - xuatxuong.js
// Nhận dữ liệu từ index.html qua sessionStorage
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
  const phieu = document.getElementById("phieuXuatXuong");
  const tbody = document.getElementById("danhSachHang");

  if (!phieu || !tbody) return;

  // =====================================================
  // NGÀY THÁNG
  // =====================================================

  function ngayHienTai() {
    const d = new Date();

    return {
      ngay: String(d.getDate()).padStart(2, "0"),
      thang: String(d.getMonth() + 1).padStart(2, "0"),
      nam: d.getFullYear(),
    };
  }

  function dinhDangNgay(d) {
    return `Ngày(Date) ${d.ngay} Tháng(Month) ${d.thang} Năm(Year) ${d.nam}`;
  }

  function ganNgayMacDinh(id) {
    const o = document.getElementById(id);

    if (o && !o.value.trim()) {
      o.value = dinhDangNgay(ngayHienTai());
    }
  }

  ["ngayLap", "ngayXuatXuong", "ngayGiaoHang", "ngayCap"].forEach(
    ganNgayMacDinh,
  );

  const ngay = dinhDangNgay(ngayHienTai());

  ["ngayLap", "ngayXuatXuong", "ngayGiaoHang", "ngayCap"].forEach(
    function (id) {
      const el = document.getElementById(id);

      if (el && !el.value) {
        el.value = ngay;
      }
    },
  );

  // =====================================================
  // NẠP THÔNG TIN KHÁCH HÀNG
  // =====================================================

  const mapThongTin = {
    khachHang: "khachHangPhieuXuatXuong",
    diaChi: "diaChiPhieuXuatXuong",
    dienThoai: "dienThoaiPhieuXuatXuong",
  };

  Object.keys(mapThongTin).forEach(function (id) {
    const value = sessionStorage.getItem(mapThongTin[id]);
    const el = document.getElementById(id);

    if (el && value) {
      el.value = value;
    }
  });

  // =====================================================
  // GIÁ TRỊ MẶC ĐỊNH
  // =====================================================

  const soChungTu = document.getElementById("soChungTu");
  const soPhieuGiao = document.getElementById("soPhieuGiao");

  if (soChungTu && !soChungTu.value) {
    soChungTu.value = "1803";
  }

  if (soPhieuGiao && !soPhieuGiao.value) {
    soPhieuGiao.value = "DD-13346";
  }

  // =====================================================
  // ĐỌC SỐ THÀNH CHỮ
  // =====================================================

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

    const tram = Math.floor(n / 100);
    const chuc = Math.floor((n % 100) / 10);
    const donVi = n % 10;
    const kq = [];

    if (tram > 0) {
      kq.push(chuSo[tram] + " trăm");
    } else if (docDayDu) {
      kq.push("không trăm");
    }

    if (chuc === 0) {
      if (donVi > 0 && (tram > 0 || docDayDu)) {
        kq.push("lẻ");
      }
    } else if (chuc === 1) {
      kq.push("mười");
    } else {
      kq.push(chuSo[chuc] + " mươi");
    }

    if (donVi > 0) {
      let ten = chuSo[donVi];

      if (chuc >= 2 && donVi === 1) ten = "mốt";
      if (chuc >= 2 && donVi === 4) ten = "tư";
      if (chuc >= 1 && donVi === 5) ten = "lăm";

      kq.push(ten);
    }

    return kq.join(" ");
  }

  function docSoThanhChu(giaTri) {
    const chuoi = String(giaTri ?? "").trim();

    if (!chuoi) return "";

    const so = Number(chuoi.replace(/[,.]/g, ""));

    if (!Number.isSafeInteger(so) || so < 0) {
      return chuoi;
    }

    if (so === 0) return "không";

    const donViNhom = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ"];
    const cacNhom = [];

    let conLai = so;
    let viTri = 0;

    while (conLai > 0) {
      const nhom = conLai % 1000;

      if (nhom > 0) {
        cacNhom.push({
          giaTri: nhom,
          viTri: viTri,
        });
      }

      conLai = Math.floor(conLai / 1000);
      viTri++;
    }

    if (viTri > donViNhom.length) return chuoi;

    cacNhom.reverse();

    return cacNhom
      .map(
        (nhom, i) =>
          docBaSo(nhom.giaTri, i > 0) +
          (donViNhom[nhom.viTri] ? " " + donViNhom[nhom.viTri] : ""),
      )
      .join(" ");
  }

  // =====================================================
  // TẠO DÒNG HÀNG HÓA
  // =====================================================

  function taoDong(hang, index) {
    const tr = document.createElement("tr");
    const soLuong = String(hang.soLuong ?? "").trim();

    const values = [
      String(index + 1),
      String(hang.tenHang || "").trim(),
      String(hang.dvt || "").trim(),
      soLuong,
      soLuong,
      hang.tieuChuan || "QUATEST3",
    ];

    values.forEach(function (value, i) {
      const td = document.createElement("td");

      td.textContent = i === 4 ? value || "" : value;

      if (i === 1) {
        td.className = "ten-hang";
      }

      tr.appendChild(td);
    });

    return tr;
  }

  window.napHangHoaTuBangBaoGia = function (danhSachHang) {
    if (!Array.isArray(danhSachHang)) return;

    tbody.innerHTML = "";

    danhSachHang.forEach(function (hang) {
      if (String(hang.tenHang || "").trim()) {
        tbody.appendChild(taoDong(hang, tbody.rows.length));
      }
    });

    if (!tbody.rows.length) {
      const tr = document.createElement("tr");

      tr.innerHTML =
        '<td colspan="6" class="empty-row">Chưa có hàng hóa trong phiếu.</td>';

      tbody.appendChild(tr);
    }
  };

  // =====================================================
  // NHẬN DANH SÁCH HÀNG HÓA TỪ INDEX.HTML
  // =====================================================

  const duLieu = sessionStorage.getItem("duLieuPhieuXuatXuong");

  if (duLieu) {
    try {
      window.napHangHoaTuBangBaoGia(JSON.parse(duLieu));

      sessionStorage.removeItem("duLieuPhieuXuatXuong");
    } catch (err) {
      console.error("Không đọc được dữ liệu hàng hóa:", err);
    }
  }

  // =====================================================
  // XUẤT PDF - SỬ DỤNG PDFCHUNG.JS
  // =====================================================

  const btnPDF = document.getElementById("btnXuatPDF");

  if (btnPDF) {
    btnPDF.addEventListener("click", xuatPDF);
  }

  async function xuatPDF() {
    const laDienThoai = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    const lePDF = laDienThoai ? [3, 5, 5, 5] : [3, 0, 5, 0];

    if (!window.PDFChung || typeof window.PDFChung.xuat !== "function") {
      alert("Chưa tải được PDFChung.js. Vui lòng kiểm tra đường dẫn thư viện.");
      return;
    }

    const btn = document.getElementById("btnXuatPDF");
    const tenCu = btn ? btn.textContent : "XUẤT PDF";

    // Lấy logo công ty và khung con dấu
    const logo = phieu.querySelector(".company-logo");
    const logoArea = phieu.querySelector(".logo-area");
    const header = phieu.querySelector(".header");
    const companyInfo = phieu.querySelector(".company-vn");
    const taxRow = phieu.querySelector(".thong-tin-ma-so-thue");
    const phoneRow = phieu.querySelector(".thong-tin-dien-thoai");
    const companyName = companyInfo ? companyInfo.querySelector(":scope > strong") : null;
    const addressRow = companyInfo ? companyInfo.querySelector(".dia-chi-cong-ty") : null;
    const conDau = phieu.querySelector(".seal-area");

    // Lưu kiểu hiển thị ban đầu để chỉ thay đổi trong lúc xuất PDF
    const luuStyle = (el) => el ? el.getAttribute("style") : null;
    const logoCu = luuStyle(logo);
    const logoAreaCu = luuStyle(logoArea);
    const headerCu = luuStyle(header);
    const companyInfoCu = luuStyle(companyInfo);
    const taxRowCu = luuStyle(taxRow);
    const phoneRowCu = luuStyle(phoneRow);
    const companyNameCu = luuStyle(companyName);
    const addressRowCu = luuStyle(addressRow);
    const dauCu = luuStyle(conDau);

    try {
      if (btn) {
        btn.disabled = true;
        btn.textContent = "ĐANG TẠO PDF...";
      }

      // Thu gọn riêng phần đầu trang khi xuất PDF (không ảnh hưởng giao diện)
      if (header) {
        header.style.height = "25mm";
        header.style.minHeight = "25mm";
      }
      if (logoArea) {
        logoArea.style.left = "2mm";
        logoArea.style.top = "9mm";
        logoArea.style.width = "27mm";
        logoArea.style.height = "18mm";
      }
      if (logo) {
        logo.style.width = "27mm";
        logo.style.height = "18mm";
        logo.style.maxWidth = "27mm";
        logo.style.maxHeight = "18mm";
        logo.style.objectFit = "contain";
      }
      if (companyInfo) {
        companyInfo.style.left = "34mm";
        companyInfo.style.top = "9mm";
        companyInfo.style.width = "130mm";
        companyInfo.style.maxWidth = "130mm";
        companyInfo.style.right = "2mm";
        companyInfo.style.fontSize = "21px";
      }
      // Tăng riêng font phần đầu trang thêm 2px khi xuất PDF.
      if (companyName) companyName.style.fontSize = "21px";
      if (addressRow) addressRow.style.fontSize = "15px";

      // Hai thông tin này chỉ hiển thị thành một hàng trong bản PDF.
      [taxRow, phoneRow].forEach((row) => {
        if (!row) return;
        row.style.display = "inline-block";
        row.style.width = "auto";
        row.style.maxWidth = "none";
        row.style.margin = "1mm 5mm 0 0";
        row.style.whiteSpace = "nowrap";
        row.style.fontStyle = "normal";
        row.style.fontSize = "12px";
      });

      if (conDau) {
        conDau.style.width = "32mm";
        conDau.style.height = "32mm";
        conDau.style.top = "10mm";
        conDau.style.right = "15mm";
      }

      await window.PDFChung.xuat({
        element: phieu,
        options: {
          filename: "xuatxuong.pdf",
          margin: lePDF,
          image: {
            type: "jpeg",
            quality: 0.98,
          },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            scrollX: 0,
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
          pagebreak: {
            mode: ["css", "legacy"],
          },
        },
        mode: "auto",
      });

      if (window.parent !== window) {
        window.parent.postMessage(
          { type: "chungNhanXuatXuongDaXuat" },
          window.location.origin,
        );
      }
    } catch (err) {
      console.error("Lỗi xuất PDF:", err);
      alert("Không thể xuất PDF: " + err.message);
    } finally {
      // Khôi phục giao diện ban đầu sau khi xuất PDF
      const khoiPhucStyle = (el, styleCu) => {
        if (!el) return;
        if (styleCu === null) el.removeAttribute("style");
        else el.setAttribute("style", styleCu);
      };
      khoiPhucStyle(logo, logoCu);
      khoiPhucStyle(logoArea, logoAreaCu);
      khoiPhucStyle(header, headerCu);
      khoiPhucStyle(companyInfo, companyInfoCu);
      khoiPhucStyle(taxRow, taxRowCu);
      khoiPhucStyle(phoneRow, phoneRowCu);
      khoiPhucStyle(companyName, companyNameCu);
      khoiPhucStyle(addressRow, addressRowCu);

      // Khôi phục kích thước khung con dấu ban đầu
      if (conDau) {
        if (dauCu === null) {
          conDau.removeAttribute("style");
        } else {
          conDau.setAttribute("style", dauCu);
        }
      }

      if (btn) {
        btn.disabled = false;
        btn.textContent = tenCu;
      }
    }
  }
});

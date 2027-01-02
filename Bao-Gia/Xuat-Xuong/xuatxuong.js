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
    return `Ngày ${d.ngay} Tháng ${d.thang} Năm ${d.nam}`;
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
    // Tỷ lệ cột chỉ áp dụng trong lúc tạo PDF.
    const cotBang = Array.from(phieu.querySelectorAll(".product-table colgroup col"));
    const cotCu = cotBang.map((cot) => cot.getAttribute("style"));
    const tyLeCotPDF = ["6%", "39%", "12%", "11%", "11%", "21%"];

    // Hai dòng khách hàng/địa chỉ cần tự xuống dòng trong PDF.
    const customerInput = phieu.querySelector("#khachHang");
    const addressInput = phieu.querySelector("#diaChi");
    const customerRow = customerInput ? customerInput.closest(".info-row") : null;
    const addressCustomerRow = addressInput ? addressInput.closest(".info-row") : null;
    const factoryTimeInput = phieu.querySelector("#ngayXuatXuong");
    const factoryTimeRow = factoryTimeInput ? factoryTimeInput.closest(".detail-row") : null;
    const productLogoRow = Array.from(phieu.querySelectorAll(".details .detail-row")).find((row) => row.textContent.includes("Lô gỗ sản phẩm")) || null;
    const detailPdfElements = [
      factoryTimeRow,
      factoryTimeRow?.querySelector(":scope > span"),
      factoryTimeInput,
      productLogoRow,
      productLogoRow?.querySelector(":scope > span:first-child"),
      productLogoRow?.querySelector(":scope > .detail-value"),
    ].filter(Boolean);
    const detailStyles = detailPdfElements.map((el) => ({ el, style: el.getAttribute("style") }));
    const inputReplacements = [];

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
    // Lưu style toàn bộ phần tử để tăng font đồng loạt +2px chỉ trong PDF.
    let fontStylesPDF = [];

    try {
      if (btn) {
        btn.disabled = true;
        btn.textContent = "ĐANG TẠO PDF...";
      }

      // Chỉnh độ rộng 6 cột theo tỷ lệ yêu cầu khi xuất PDF.
      cotBang.forEach((cot, index) => {
        if (tyLeCotPDF[index]) cot.style.width = tyLeCotPDF[index];
      });

      // Thu gọn riêng phần đầu trang khi xuất PDF (không ảnh hưởng giao diện)
      if (header) {
        // Tăng chiều cao vùng đầu trang để chứa logo lớn hơn khi xuất PDF.
        header.style.height = "24mm";
        header.style.minHeight = "24mm";
      }
      if (logoArea) {
        logoArea.style.left = "2mm";
        logoArea.style.top = "2mm";
        logoArea.style.width = "33mm";
        logoArea.style.height = "25mm";
      }
      if (logo) {
        logo.style.width = "33mm";
        logo.style.height = "25mm";
        logo.style.maxWidth = "33mm";
        logo.style.maxHeight = "25mm";
        logo.style.objectFit = "contain";
      }
      if (companyInfo) {
        // Dời tên công ty lên 4mm và chừa khoảng trống bên phải logo mới.
        companyInfo.style.left = "40mm";
        companyInfo.style.top = "3mm";
        companyInfo.style.width = "96mm";
        companyInfo.style.maxWidth = "96mm";
        companyInfo.style.right = "2mm";
        companyInfo.style.fontSize = "21px";
      }
      // Tăng riêng font phần đầu trang thêm 2px khi xuất PDF.
      if (companyName) companyName.style.fontSize = "21px";
      if (addressRow) addressRow.style.fontSize = "15px";

      // Nhãn và nội dung khách hàng/địa chỉ cùng hàng; nội dung dài được xuống dòng.
      [customerRow, addressCustomerRow].forEach((row) => {
        if (!row) return;
        row.style.display = "flex";
        row.style.flexWrap = "nowrap";
        row.style.alignItems = "flex-start";
        row.style.gap = "2mm";
        row.style.minHeight = "0";
        row.style.padding = "2mm 0";
      });

      [customerInput, addressInput].forEach((input) => {
        if (!input || !input.parentNode) return;
        const value = document.createElement("span");
        value.className = "pdf-wrap-value";
        value.textContent = input.value;
        value.style.cssText = "display:block; flex:1 1 0%; min-width:0; width:0; white-space:normal; overflow-wrap:anywhere; word-break:normal; line-height:1.25; font: inherit;";
        inputReplacements.push({ input, value });
        input.parentNode.replaceChild(value, input);
      });

      // Thời gian xuất xưởng: nhãn và ngày tháng năm luôn nằm cùng một hàng trong PDF.
      if (factoryTimeRow && factoryTimeInput) {
        factoryTimeRow.style.display = "flex";
        factoryTimeRow.style.flexWrap = "nowrap";
        factoryTimeRow.style.alignItems = "center";
        factoryTimeRow.style.gap = "1.5mm";
        factoryTimeRow.style.minHeight = "0";
        factoryTimeRow.style.padding = "1mm 0";
        const label = factoryTimeRow.querySelector(":scope > span");
        if (label) label.style.whiteSpace = "nowrap";
        factoryTimeInput.style.flex = "1 1 auto";
        factoryTimeInput.style.width = "0";
        factoryTimeInput.style.minWidth = "0";
        factoryTimeInput.style.whiteSpace = "nowrap";
        factoryTimeInput.style.fontSize = "11.5px";
      }

      // Lô gỗ sản phẩm và nội dung hóa đơn điện tử cùng một hàng trong PDF.
      if (productLogoRow) {
        productLogoRow.style.display = "flex";
        productLogoRow.style.flexWrap = "nowrap";
        productLogoRow.style.alignItems = "center";
        productLogoRow.style.gap = "1.5mm";
        productLogoRow.style.minHeight = "0";
        productLogoRow.style.padding = "1mm 0";
        const label = productLogoRow.querySelector(":scope > span:first-child");
        const value = productLogoRow.querySelector(":scope > .detail-value");
        if (label) {
          label.style.whiteSpace = "nowrap";
          label.style.fontSize = "10.5px";
        }
        if (value) {
          value.style.flex = "1 1 auto";
          value.style.minWidth = "0";
          value.style.whiteSpace = "nowrap";
          value.style.fontSize = "10.5px";
        }
      }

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

      // Tăng toàn bộ cỡ chữ trong phiếu thêm đúng 2px khi tạo PDF.
      // Lấy cả phần tử con có font-size khai báo riêng để tăng đồng đều.
      fontStylesPDF = Array.from(phieu.querySelectorAll("*" )).map((el) => ({
        el,
        style: el.getAttribute("style"),
        fontSize: window.getComputedStyle(el).fontSize,
      }));
      fontStylesPDF.forEach(({ el, fontSize }) => {
        const size = parseFloat(fontSize);
        if (Number.isFinite(size)) el.style.setProperty("font-size", `${size + 2}px`, "important");
      });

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
      // Khôi phục font và giao diện ban đầu sau khi xuất PDF.
      fontStylesPDF.forEach(({ el, style }) => {
        if (style === null) el.removeAttribute("style");
        else el.setAttribute("style", style);
      });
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
      cotBang.forEach((cot, index) => {
        if (cotCu[index] === null) cot.removeAttribute("style");
        else cot.setAttribute("style", cotCu[index]);
      });
      // Khôi phục input gốc sau khi tạo PDF để giao diện không bị thay đổi.
      inputReplacements.forEach(({ input, value }) => {
        if (value.parentNode) value.parentNode.replaceChild(input, value);
      });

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

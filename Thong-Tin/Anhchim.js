/* =========================================================
   ANH CHIM - CHU CHIM TEN CONG TY DUNG CHUNG
   - Doc ten cong ty tu ham layThongTinCongTy() trong thongtin.js
   - Khong tao database moi
   - Mac dinh hien thi tren .hoa-don va .phieu
   - Co the goi window.capNhatAnhChim() de cap nhat lai
   ========================================================= */
(function () {
  "use strict";

  const STYLE_ID = "styleAnhChimCongTy";
  const WATERMARK_CLASS = "anh-chim-watermark";
  const TARGET_SELECTOR = ".hoa-don, .phieu, [data-watermark]";

  // Cac cum tu phap ly/nganh nghe duoc bo o DAU ten cong ty.
  // Co the bo sung danh sach nay neu cong ty dung cach viet khac.
  const CUM_TU_BO_DAU = [
    "trach nhiem huu han mot thanh vien",
    "trach nhiem huu han hai thanh vien tro len",
    "thuong mai dich vu",
    "dau tu xay dung",
    "xuat nhap khau",
    "cong nghe thong tin",
    "cong ty trach nhiem huu han",
    "cong ty co phan",
    "cong ty tnhh mot thanh vien",
    "cong ty tnhh hai thanh vien tro len",
    "cong ty tnhh",
    "cong ty cp",
    "cong ty",
    "doanh nghiep tu nhan",
    "cong ty hop danh",
    "xay dung",
    "thuong mai",
    "dich vu",
    "san xuat",
    "van tai",
    "co khi",
    "thiet bi",
    "ky thuat",
    "dau tu",
    "phat trien",
    "noi that",
    "bat dong san",
    "moi truong",
    "dien tu",
    "tu dong hoa",
  ];

  function boDauTiengViet(chuoi) {
    return String(chuoi || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function tachTenChim(tenCongTy) {
    let ten = String(tenCongTy || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!ten) return "";

    // So khop khong dau de xu ly duoc ca ten co dau va khong dau.
    let tenKhongDau = boDauTiengViet(ten);
    const cumTuDaSapXep = [...CUM_TU_BO_DAU].sort(
      (a, b) => b.length - a.length,
    );

    let daCat = true;
    while (daCat && ten) {
      daCat = false;
      for (const cumTu of cumTuDaSapXep) {
        const mau = new RegExp(
          "^" + cumTu.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\s+|$)",
        );
        const khop = tenKhongDau.match(mau);
        if (khop) {
          ten = ten.slice(khop[0].length).trim();
          tenKhongDau = boDauTiengViet(ten);
          daCat = true;
          break;
        }
      }
    }

    // Neu khong tach duoc, dung ten cong ty day du thay vi de trong.
    return (ten || tenCongTy)
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleUpperCase("vi-VN");
  }

  function taoCSS() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .hoa-don, .phieu, [data-watermark] {
        position: relative;
        isolation: isolate;
      }

      .${WATERMARK_CLASS} {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-18deg);
        color: rgba(49, 91, 170, 0.12);
        font-family: Georgia, "Times New Roman", serif;
        font-size: clamp(34px, 8vw, 76px);
        font-weight: 700;
        letter-spacing: 0.035em;
        line-height: 1;
        white-space: nowrap;
        max-width: 94%;
        overflow: hidden;
        text-overflow: clip;
        text-align: center;
        pointer-events: none;
        user-select: none;
        z-index: 0;
      }

      .hoa-don > *:not(.${WATERMARK_CLASS}),
      .phieu > *:not(.${WATERMARK_CLASS}),
      [data-watermark] > *:not(.${WATERMARK_CLASS}) {
        position: relative;
        z-index: 1;
      }

      @media print {
        .${WATERMARK_CLASS} {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function layHoacTaoLopChuChim(vung) {
    let watermark = vung.querySelector(":" + "scope > ." + WATERMARK_CLASS);
    if (!watermark) {
      watermark = document.createElement("div");
      watermark.className = WATERMARK_CLASS;
      watermark.setAttribute("aria-hidden", "true");
      vung.insertBefore(watermark, vung.firstChild);
    }
    return watermark;
  }

  function hienThiChuChim(tenCongTy) {
    const tenChim = tachTenChim(tenCongTy);
    if (!tenChim) return;

    taoCSS();
    document.querySelectorAll(TARGET_SELECTOR).forEach((vung) => {
      const watermark = layHoacTaoLopChuChim(vung);
      watermark.textContent = tenChim;
    });
  }

  async function capNhatAnhChim() {
    try {
      if (typeof window.layThongTinCongTy === "function") {
        const duLieu = await window.layThongTinCongTy();
        if (duLieu && duLieu.tenCongTy) {
          hienThiChuChim(duLieu.tenCongTy);
          return duLieu.tenCongTy;
        }
      }

      // Du phong: neu ten cong ty da duoc thongtin.js dua vao HTML.
      const tenTrenTrang = document.querySelector(
        '[data-company-field="name"]',
      );
      if (tenTrenTrang && tenTrenTrang.textContent.trim()) {
        hienThiChuChim(tenTrenTrang.textContent.trim());
        return tenTrenTrang.textContent.trim();
      }

      console.warn(
        "Anhchim.js: Chua doc duoc ten cong ty. Hay kiem tra thongtin.js va du lieu IndexedDB.",
      );
      return "";
    } catch (error) {
      console.error("Anhchim.js: Loi khi tao chu chim:", error);
      return "";
    }
  }

  // Cho cac trang goi lai sau khi cap nhat thong tin cong ty.
  window.capNhatAnhChim = capNhatAnhChim;

  function khoiDong() {
    capNhatAnhChim();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiDong, { once: true });
  } else {
    khoiDong();
  }
})();

/* =====================================================
   Coşkun Galeri - Ortak JavaScript Dosyası
   Etkileşimler:
   1) Mobil açılır menü (tüm sayfalar)
   2) Fetch API ile data.json yükleme ve hata yönetimi
   3) Araç segment filtreleme + Local Storage son filtre kaydı
   4) Teklif / bütçe hesaplayıcı + Local Storage seçim kaydı
   5) Test sürüşü / showroom randevu formu doğrulama
   ===================================================== */

const STORAGE_SEPET_KEY = "coskun_galeri_secim_v1";
const STORAGE_FILTRE_KEY = "coskun_galeri_filtre_v1";

document.addEventListener("DOMContentLoaded", function () {

    /* 1. MOBİL AÇILIR MENÜ */
    const mobilMenuBtn = document.getElementById("mobil-menu-btn");
    const anaNav = document.getElementById("ana-nav");

    if (mobilMenuBtn && anaNav) {
        mobilMenuBtn.addEventListener("click", function () {
            const acikMi = anaNav.classList.toggle("acik");
            mobilMenuBtn.setAttribute("aria-expanded", acikMi ? "true" : "false");
        });

        anaNav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                anaNav.classList.remove("acik");
                mobilMenuBtn.setAttribute("aria-expanded", "false");
            });
        });
    }

    /* YARDIMCI FONKSİYONLAR: LOCAL STORAGE & PARA FORMATI */
    function formatPara(sayi) {
        return Number(sayi || 0).toLocaleString("tr-TR") + " ₺";
    }

    function kayitliSecimleriOku() {
        try {
            const ham = localStorage.getItem(STORAGE_SEPET_KEY);
            const veri = ham ? JSON.parse(ham) : {};
            return veri && typeof veri === "object" ? veri : {};
        } catch (err) {
            return {};
        }
    }

    function secimleriKaydet(secimObjesi) {
        try {
            localStorage.setItem(STORAGE_SEPET_KEY, JSON.stringify(secimObjesi));
        } catch (err) {
            // Depolama erişilemezse uygulamanın çalışmasını engelleme
        }
    }

    function kayitliFiltreyiOku() {
        try {
            return localStorage.getItem(STORAGE_FILTRE_KEY) || "tumu";
        } catch (err) {
            return "tumu";
        }
    }

    function filtreyiKaydet(kategori) {
        try {
            localStorage.setItem(STORAGE_FILTRE_KEY, kategori);
        } catch (err) {
            // Sessizce geç
        }
    }

    /* 2 & 3 & 4. ARAÇ PORTFÖYÜ (FETCH + FİLTRE + HESAPLAYICI + LOCAL STORAGE) */
    const tabloGovdesi = document.getElementById("arac-tablo-govdesi");
    const jsonDurumMesaji = document.getElementById("json-durum-mesaji");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const secilenListe = document.getElementById("secilen-urunler-listesi");
    const toplamTutarEl = document.getElementById("toplam-tutar");
    const sifirlaBtn = document.getElementById("hesap-sifirla-btn");

    let aktifKategori = kayitliFiltreyiOku();

    function kategoriFiltresiniUygula(kategori) {
        aktifKategori = kategori || "tumu";
        filtreyiKaydet(aktifKategori);

        filterButtons.forEach(function (btn) {
            const btnKat = btn.getAttribute("data-kategori");
            btn.classList.toggle("active", btnKat === aktifKategori);
        });

        const satirlar = document.querySelectorAll("#menu-tablosu tbody tr");
        satirlar.forEach(function (satir) {
            const satirKategorisi = satir.getAttribute("data-kategori");
            if (aktifKategori === "tumu" || aktifKategori === satirKategorisi) {
                satir.style.display = "";
            } else {
                satir.style.display = "none";
            }
        });
    }

    function hesabiGuncelle() {
        if (!secilenListe || !toplamTutarEl) return;

        const adetInputlari = document.querySelectorAll(".urun-adet");
        let toplam = 0;
        secilenListe.innerHTML = "";
        let urunVarMi = false;
        const guncelSecimler = {};

        adetInputlari.forEach(function (input) {
            let adet = parseInt(input.value, 10);
            if (isNaN(adet) || adet < 0) {
                adet = 0;
                input.value = 0;
            }

            const aracId = input.getAttribute("data-id") || input.getAttribute("data-urun");
            if (adet > 0) {
                guncelSecimler[aracId] = adet;
                urunVarMi = true;

                const satir = input.closest("tr");
                const birimFiyat = parseFloat(satir ? satir.getAttribute("data-fiyat") : 0) || 0;
                const urunAdi = input.getAttribute("data-urun") || "";
                const araToplam = adet * birimFiyat;

                toplam += araToplam;

                const li = document.createElement("li");
                const urunSpan = document.createElement("span");
                const fiyatStrong = document.createElement("strong");

                urunSpan.textContent = adet + "x " + urunAdi;
                fiyatStrong.textContent = formatPara(araToplam);

                li.appendChild(urunSpan);
                li.appendChild(fiyatStrong);
                secilenListe.appendChild(li);
            }
        });

        secimleriKaydet(guncelSecimler);

        if (!urunVarMi) {
            secilenListe.innerHTML = '<li class="bos-mesaj">Henüz araç seçilmedi.</li>';
        }

        toplamTutarEl.textContent = formatPara(toplam);
    }

    function aracTablosunuOlustur(araclar) {
        if (!tabloGovdesi) return;

        const kayitliSecimler = kayitliSecimleriOku();
        tabloGovdesi.innerHTML = "";

        araclar.forEach(function (arac) {
            const tr = document.createElement("tr");
            tr.setAttribute("data-kategori", arac.category);
            tr.setAttribute("data-fiyat", arac.price);

            const tamAd = `${arac.year} ${arac.brand} ${arac.model}`;
            const kayitliAdet = parseInt(kayitliSecimler[arac.id] ?? kayitliSecimler[tamAd] ?? 0, 10) || 0;

            const tdAd = document.createElement("td");
            const strongAd = document.createElement("strong");
            strongAd.textContent = tamAd;
            tdAd.appendChild(strongAd);

            const tdSegment = document.createElement("td");
            tdSegment.textContent = arac.segmentLabel || arac.category;

            const tdOzellik = document.createElement("td");
            tdOzellik.textContent = arac.specs;

            const tdFiyat = document.createElement("td");
            tdFiyat.textContent = formatPara(arac.price);

            const tdAdet = document.createElement("td");
            const inputAdet = document.createElement("input");
            inputAdet.type = "number";
            inputAdet.className = "urun-adet";
            inputAdet.min = "0";
            inputAdet.max = "5";
            inputAdet.value = String(kayitliAdet);
            inputAdet.setAttribute("data-id", arac.id);
            inputAdet.setAttribute("data-urun", tamAd);
            inputAdet.setAttribute("aria-label", `${tamAd} adedi`);

            inputAdet.addEventListener("input", function () {
                if (this.value !== "" && Number(this.value) < 0) {
                    this.value = 0;
                }
                hesabiGuncelle();
            });

            tdAdet.appendChild(inputAdet);
            tr.append(tdAd, tdSegment, tdOzellik, tdFiyat, tdAdet);
            tabloGovdesi.appendChild(tr);
        });

        kategoriFiltresiniUygula(aktifKategori);
        hesabiGuncelle();
    }

    async function araclariYukle() {
        if (!tabloGovdesi) return;

        try {
            const response = await fetch("data.json");
            if (!response.ok) {
                throw new Error("HTTP durum kodu: " + response.status);
            }
            const veri = await response.json();
            if (!Array.isArray(veri) || veri.length === 0) {
                throw new Error("Araç listesi boş veya geçersiz.");
            }

            if (jsonDurumMesaji) {
                jsonDurumMesaji.className = "mesaj-kutusu";
                jsonDurumMesaji.textContent = "";
            }

            aracTablosunuOlustur(veri);
        } catch (err) {
            if (jsonDurumMesaji) {
                jsonDurumMesaji.className = "mesaj-kutusu hata";
                jsonDurumMesaji.textContent =
                    "Araç verileri (data.json) yüklenirken bir hata oluştu. Projeyi Live Server üzerinden çalıştırdığınızdan emin olun.";
            }
        }
    }

    if (filterButtons.length > 0) {
        filterButtons.forEach(function (buton) {
            buton.addEventListener("click", function () {
                const secilenKategori = this.getAttribute("data-kategori") || "tumu";
                kategoriFiltresiniUygula(secilenKategori);
            });
        });
    }

    if (sifirlaBtn) {
        sifirlaBtn.addEventListener("click", function () {
            document.querySelectorAll(".urun-adet").forEach(function (input) {
                input.value = 0;
            });
            secimleriKaydet({});
            hesabiGuncelle();
        });
    }

    araclariYukle();

    /* 5. RANDEVU FORMU DOĞRULAMA */
    const rezervasyonFormu = document.getElementById("rezervasyon-formu");
    const sonucMesaji = document.getElementById("form-sonuc-mesaji");
    const tarihInput = document.getElementById("tarih");

    if (tarihInput) {
        const bugun = new Date().toISOString().split("T")[0];
        tarihInput.setAttribute("min", bugun);
    }

    if (rezervasyonFormu && sonucMesaji) {
        rezervasyonFormu.addEventListener("submit", function (event) {
            event.preventDefault();

            const adSoyad = document.getElementById("ad-soyad").value.trim();
            const telefon = document.getElementById("telefon").value.trim();
            const eposta = document.getElementById("eposta").value.trim();
            const tarih = document.getElementById("tarih").value;
            const saat = document.getElementById("saat").value;
            const kisiSayisi = parseInt(document.getElementById("kisi-sayisi").value, 10);
            const alanSelect = document.getElementById("alan");
            const alanMetni = alanSelect.options[alanSelect.selectedIndex].text;
            const onay = document.getElementById("onay").checked;

            const hatalar = [];

            if (adSoyad.length < 3 || !adSoyad.includes(" ")) {
                hatalar.push("Lütfen adınızı ve soyadınızı birlikte giriniz (en az 3 karakter).");
            }

            const temizTelefon = telefon.replace(/\D/g, "");
            if (temizTelefon.length < 10 || temizTelefon.length > 12) {
                hatalar.push("Lütfen en az 10 haneli geçerli bir telefon numarası giriniz.");
            }

            const epostaDeseni = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!epostaDeseni.test(eposta)) {
                hatalar.push("Lütfen geçerli bir e-posta adresi giriniz (örn: ad@site.com).");
            }

            if (!tarih) {
                hatalar.push("Lütfen randevu tarihi seçiniz.");
            } else {
                const secilenTarih = new Date(tarih + "T00:00:00");
                const bugunTarih = new Date();
                bugunTarih.setHours(0, 0, 0, 0);
                if (secilenTarih < bugunTarih) {
                    hatalar.push("Randevu tarihi geçmiş bir gün olamaz.");
                }
            }

            if (!saat) {
                hatalar.push("Lütfen randevu saati seçiniz.");
            }

            if (isNaN(kisiSayisi) || kisiSayisi < 1 || kisiSayisi > 6) {
                hatalar.push("Katılımcı sayısı 1 ile 6 arasında olmalıdır.");
            }

            if (!onay) {
                hatalar.push("Devam etmek için randevu bilgilerinizin işlenmesine onay vermelisiniz.");
            }

            if (hatalar.length > 0) {
                sonucMesaji.className = "mesaj-kutusu hata";
                sonucMesaji.innerHTML = "<strong>Lütfen aşağıdaki eksikleri düzeltin:</strong><br>• " + hatalar.join("<br>• ");
                sonucMesaji.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
                sonucMesaji.className = "mesaj-kutusu basari";
                sonucMesaji.innerHTML =
                    "<strong>Randevunuz Başarıyla Oluşturuldu!</strong><br>" +
                    "Sayın <strong>" + adSoyad + "</strong>, <strong>" + tarih + "</strong> tarihinde saat <strong>" + saat + "</strong> için " +
                    "<strong>" + kisiSayisi + " kişilik</strong> (" + alanMetni + ") showroom randevunuz kaydedilmiştir. " +
                    "Detaylar <em>" + eposta + "</em> adresine gönderildi.";
                rezervasyonFormu.reset();
                sonucMesaji.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }
});

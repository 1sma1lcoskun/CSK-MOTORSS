/* =====================================================
   Coşkun Galeri - Ortak JavaScript Dosyası
   Etkileşimler:
   1) Mobil açılır menü (tüm sayfalar)
   2) Araç segment filtreleme (araclar.html)
   3) Teklif / bütçe hesaplayıcı (araclar.html)
   4) Test sürüşü / showroom randevu formu doğrulama (iletisim.html)
   ===================================================== */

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

    /* 2. ARAÇ SEGMENT FİLTRELEME */
    const filterButtons = document.querySelectorAll(".filter-btn");
    const menuSatirlari = document.querySelectorAll("#menu-tablosu tbody tr");

    if (filterButtons.length > 0 && menuSatirlari.length > 0) {
        filterButtons.forEach(function (buton) {
            buton.addEventListener("click", function () {
                filterButtons.forEach(function (btn) {
                    btn.classList.remove("active");
                });
                this.classList.add("active");

                const secilenKategori = this.getAttribute("data-kategori");

                menuSatirlari.forEach(function (satir) {
                    const satirKategorisi = satir.getAttribute("data-kategori");
                    if (secilenKategori === "tumu" || secilenKategori === satirKategorisi) {
                        satir.style.display = "";
                    } else {
                        satir.style.display = "none";
                    }
                });
            });
        });
    }

    /* 3. TEKLİF & BÜTÇE HESAPLAYICI */
    const adetInputlari = document.querySelectorAll(".urun-adet");
    const secilenListe = document.getElementById("secilen-urunler-listesi");
    const toplamTutarEl = document.getElementById("toplam-tutar");
    const sifirlaBtn = document.getElementById("hesap-sifirla-btn");

    function formatPara(sayi) {
        return sayi.toLocaleString("tr-TR") + " ₺";
    }

    function hesabiGuncelle() {
        if (!secilenListe || !toplamTutarEl) return;

        let toplam = 0;
        secilenListe.innerHTML = "";
        let urunVarMi = false;

        adetInputlari.forEach(function (input) {
            const adet = parseInt(input.value, 10);

            if (adet > 0) {
                urunVarMi = true;
                const satir = input.closest("tr");
                const birimFiyat = parseFloat(satir.getAttribute("data-fiyat"));
                const urunAdi = input.getAttribute("data-urun");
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

        if (!urunVarMi) {
            secilenListe.innerHTML = '<li class="bos-mesaj">Henüz araç seçilmedi.</li>';
        }

        toplamTutarEl.textContent = formatPara(toplam);
    }

    if (adetInputlari.length > 0) {
        adetInputlari.forEach(function (input) {
            input.addEventListener("input", function () {
                if (this.value !== "" && Number(this.value) < 0) this.value = 0;
                hesabiGuncelle();
            });
        });
    }

    if (sifirlaBtn) {
        sifirlaBtn.addEventListener("click", function () {
            adetInputlari.forEach(function (input) {
                input.value = 0;
            });
            hesabiGuncelle();
        });
    }

    /* 4. RANDEVU FORMU DOĞRULAMA */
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

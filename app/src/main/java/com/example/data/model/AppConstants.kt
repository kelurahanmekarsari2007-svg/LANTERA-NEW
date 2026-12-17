package com.example.data.model

object AppConstants {
    const val APP_BRAND_SHORT = "LANTERA MEKARSARI"
    const val APP_BRAND_FULL = "Layanan Administrasi Terpadu Kelurahan Mekarsari"
    const val PRIMARY_ADMIN_EMAIL = "kelurahan.mekarsari2007@gmail.com"
    const val WHATSAPP_ADMIN_NUMBER = "6281220084648"
    const val WHATSAPP_ADMIN_DISPLAY = "0812-2008-4648"

    const val DEFAULT_OFFICE_NAME = "Kantor Kelurahan Mekarsari"
    const val DEFAULT_OFFICE_ADDRESS = "Jalan Tentara Pelajar No. 12 Banjar, 46321"
    const val DEFAULT_OFFICE_PHONE = "(0265) 744323"
    const val DEFAULT_OFFICE_EMAIL = "kelurahan.mekarsari2007@gmail.com"
    const val DEFAULT_OFFICE_WEBSITE = "www.kelurahanmekarsari.banjarkota.go.id"
    const val DEFAULT_SERVICE_HOURS = "Senin - Kamis: 07.30 - 15.30 WIB\nJum'at: 07.30 - 16.00 WIB"
    const val ADDRESS_SUFFIX = "Kelurahan Mekarsari Kecamatan Banjar Kota Banjar"
    const val ADDRESS_SUFFIX_SHORT = "Kel. Mekarsari Kec. Banjar Kota Banjar"

    const val FORM_KEY_SIGNER_ID = "penandatangan_id"
    val INTERNAL_FORM_KEYS = setOf("alamat_detail", FORM_KEY_SIGNER_ID)

    val SIGNERS: List<OfficialSigner> = listOf(
        OfficialSigner(
            id = "lurah",
            label = "Lurah Mekarsari",
            anLine = "a.n. Camat Banjar",
            roleLines = listOf("Lurah Mekarsari"),
            name = "ASEP INTAN YULIANA, S.STP., M.A.P",
            nip = "199207292015071003",
        ),
        OfficialSigner(
            id = "seklur",
            label = "Sekretaris Kelurahan",
            anLine = "a.n. Lurah Mekarsari",
            roleLines = listOf("U.b", "Seklur"),
            name = "MASTUTI",
            nip = "197107121994122005",
        ),
        OfficialSigner(
            id = "kasi_pemerintahan",
            label = "Kasi Pemerintahan",
            anLine = "a.n. Lurah Mekarsari",
            roleLines = listOf("U.b", "Kasi Pemerintahan"),
            name = "NANDANG SUTIA, S.IP",
            nip = "198302242008011003",
        ),
        OfficialSigner(
            id = "kasi_ekbang",
            label = "Kasi Ekbang",
            anLine = "a.n. Lurah Mekarsari",
            roleLines = listOf("U.b", "Kasi Ekbang"),
            name = "BUDIAMAN PRACITA, A.Md",
            nip = "198210092009021007",
        ),
        OfficialSigner(
            id = "kasi_kesmas",
            label = "Kasi Kesmas",
            anLine = "a.n. Lurah Mekarsari",
            roleLines = listOf("U.b", "Kasi Kesmas"),
            name = "BENNY GANI PERMANA, S.Pd",
            nip = "197711272003121008",
        ),
    )

    fun signerByIdOrNull(id: String?): OfficialSigner? =
        id?.takeIf { it.isNotBlank() }?.let { key -> SIGNERS.firstOrNull { it.id == key } }

    fun resolveSigner(signerId: String?, settings: OfficeSettings): OfficialSigner {
        signerByIdOrNull(signerId)?.let { return it }
        val settingsNipDigits = settings.signerNip.filter { it.isDigit() }
        if (settingsNipDigits.isNotBlank()) {
            SIGNERS.firstOrNull { it.nip == settingsNipDigits }?.let { return it }
        }
        return SIGNERS.first()
    }

    val GENDER_OPTIONS = listOf("Laki-laki", "Perempuan")

    val RELIGION_OPTIONS = listOf(
        "Islam",
        "Kristen Protestan",
        "Katolik",
        "Hindu",
        "Buddha",
        "Konghucu",
    )

    val MARITAL_STATUS_OPTIONS = listOf("Kawin", "Belum Kawin")

    val WIDOW_STATUS_OPTIONS = listOf("Janda", "Duda", "Janda (Cerai Hidup)", "Janda (Cerai Mati)", "Duda (Cerai Hidup)", "Duda (Cerai Mati)")

    val DOMICILE_SUBTYPES = listOf("Penduduk", "Perusahaan", "Lembaga", "Yayasan", "Sekolah")

    val LINGKUNGAN_LIST = listOf(
        "Cimenyan I",
        "Cimenyan II",
        "Sukarame",
        "Sumanding Wetan",
        "Sumanding Kulon",
    )

    val RW_BY_LINGKUNGAN: Map<String, List<String>> = mapOf(
        "Cimenyan I" to listOf("001", "002", "003", "004", "005"),
        "Cimenyan II" to listOf("006", "007", "008", "009", "010"),
        "Sukarame" to listOf("011", "012", "013", "014", "025"),
        "Sumanding Wetan" to listOf("015", "016", "017", "022", "023", "024"),
        "Sumanding Kulon" to listOf("018", "019", "020", "021"),
    )

    val RT_OPTIONS: List<String> = (1..15).map { it.toString().padStart(3, '0') }

    val MONTHS_ID = listOf(
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    )

    val COMPLAINT_CATEGORIES = listOf(
        "Pelayanan Administrasi",
        "Infrastruktur & Jalan",
        "Kebersihan & Lingkungan",
        "Keamanan & Ketertiban",
        "Bantuan Sosial",
        "Lainnya",
    )

    val LEGAL_REFERENCES = listOf(
        "UU No. 23 Tahun 2006 jo. UU No. 24 Tahun 2013 tentang Administrasi Kependudukan (ketentuan pidana atas pemalsuan/manipulasi data kependudukan).",
        "UU No. 25 Tahun 2009 tentang Pelayanan Publik.",
        "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (persetujuan pemrosesan data pribadi untuk kepentingan layanan administrasi kelurahan).",
        "Pasal 263 KUHP jo. UU No. 1 Tahun 2023 tentang KUHP Nasional mengenai pemalsuan surat dan pemberian keterangan palsu.",
        "Permendagri No. 4 Tahun 2010 tentang Pedoman Pelayanan Administrasi Terpadu.",
    )

    val EMERGENCY_CONTACTS = listOf(
        EmergencyContact(
            id = "sekretariat",
            name = "Sekretariat Kelurahan Mekarsari",
            role = "Pelayanan & Informasi Umum",
            displayPhone = "(0265) 744323",
            dialNumber = "0265744323",
            whatsappNumber = null,
            urgent = false,
        ),
        EmergencyContact(
            id = "bhabinkamtibmas",
            name = "Bhabinkamtibmas",
            role = "Keamanan & Ketertiban Masyarakat",
            displayPhone = "0852-2356-4888",
            dialNumber = "085223564888",
            whatsappNumber = "6285223564888",
            urgent = false,
        ),
        EmergencyContact(
            id = "babinsa",
            name = "Babinsa",
            role = "Pembinaan Teritorial Kelurahan",
            displayPhone = "0857-2943-1553",
            dialNumber = "085729431553",
            whatsappNumber = "6285729431553",
            urgent = false,
        ),
        EmergencyContact(
            id = "bina_kelurahan",
            name = "Bina Kelurahan",
            role = "Koordinasi Wilayah & Pembinaan",
            displayPhone = "0882-0000-76153",
            dialNumber = "0882000076153",
            whatsappNumber = "62882000076153",
            urgent = false,
        ),
        EmergencyContact(
            id = "puskesmas",
            name = "Puskesmas Banjar 3",
            role = "Layanan Kesehatan & Medis",
            displayPhone = "(0265) 7549037",
            dialNumber = "02657549037",
            whatsappNumber = null,
            urgent = true,
        ),
        EmergencyContact(
            id = "damkar",
            name = "DAMKAR Kota Banjar",
            role = "Pemadam Kebakaran & Penyelamatan",
            displayPhone = "0812-9218-9579",
            dialNumber = "081292189579",
            whatsappNumber = "6281292189579",
            urgent = true,
        ),
        EmergencyContact(
            id = "polri",
            name = "POLRI (Darurat)",
            role = "Layanan Call Center Kepolisian 24 Jam",
            displayPhone = "110",
            dialNumber = "110",
            whatsappNumber = null,
            urgent = true,
        ),
    )

    val SERVICES = listOf(
        ServiceDefinition(
            code = "F.07",
            title = "Surat Keterangan Pengajuan KIS PBI",
            shortTitle = "Pengajuan KIS PBI",
            category = ServiceCategory.SOSIAL,
            letterPrefix = "B/460",
            letterTitle = "SURAT KETERANGAN PENGAJUAN KIS PBI",
            description = "Pengantar keterangan untuk pengajuan Kartu Indonesia Sehat Penerima Bantuan Iuran.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.08",
            title = "Surat Keterangan Tidak Diketahui Keberadaannya (GHOIB)",
            shortTitle = "Keterangan Ghoib",
            category = ServiceCategory.KEPENDUDUKAN,
            letterPrefix = "B/474",
            letterTitle = "SURAT KETERANGAN GHOIB",
            description = "Keterangan bahwa seseorang/anggota keluarga tidak diketahui keberadaannya.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.09",
            title = "Surat Keterangan Kematian",
            shortTitle = "Keterangan Kematian",
            category = ServiceCategory.KEPENDUDUKAN,
            letterPrefix = "B/474.3",
            letterTitle = "KETERANGAN KEMATIAN",
            description = "Keterangan resmi kematian warga (format rangkap 3 sesuai template kelurahan).",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.SURAT_RS, AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.11",
            title = "Surat Keterangan Domisili Penduduk",
            shortTitle = "Domisili Penduduk",
            category = ServiceCategory.DOMISILI,
            letterPrefix = "B/470",
            letterTitle = "SURAT KETERANGAN DOMISILI",
            description = "Keterangan tempat tinggal/domisili penduduk di wilayah Kelurahan Mekarsari.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
            supportsDomicileSwitch = true,
        ),
        ServiceDefinition(
            code = "F.13",
            title = "Surat Keterangan Domisili Lembaga, Yayasan, dan Perusahaan",
            shortTitle = "Domisili Lembaga/Sekolah",
            category = ServiceCategory.DOMISILI,
            letterPrefix = "B/470",
            letterTitle = "SURAT KETERANGAN DOMISILI",
            description = "Domisili untuk Lembaga, Yayasan, Sekolah, atau Perusahaan (template otomatis menyesuaikan).",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK, AttachmentSlot.KEGIATAN_USAHA),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
            supportsDomicileSwitch = true,
        ),
        ServiceDefinition(
            code = "F.19",
            title = "Surat Keterangan Belum Menikah",
            shortTitle = "Belum Menikah",
            category = ServiceCategory.KEPENDUDUKAN,
            letterPrefix = "B/138",
            letterTitle = "SURAT KETERANGAN BELUM MENIKAH",
            description = "Keterangan status belum menikah untuk keperluan pekerjaan, beasiswa, atau administrasi.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.20",
            title = "Surat Keterangan Janda/Duda",
            shortTitle = "Status Janda/Duda",
            category = ServiceCategory.KEPENDUDUKAN,
            letterPrefix = "B/145",
            letterTitle = "SURAT KETERANGAN",
            description = "Keterangan resmi status perkawinan janda atau duda sesuai pengantar RT/RW.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.22",
            title = "Surat Keterangan Tidak Mampu (SKTM) Sekolah",
            shortTitle = "SKTM Sekolah",
            category = ServiceCategory.SOSIAL,
            letterPrefix = "B/460",
            letterTitle = "SURAT KETERANGAN TIDAK MAMPU",
            description = "Keterangan tidak mampu untuk orang tua/wali dan siswa keperluan pendidikan/beasiswa.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.23",
            title = "Surat Keterangan Penghasilan",
            shortTitle = "Keterangan Penghasilan",
            category = ServiceCategory.EKONOMI,
            letterPrefix = "B/045.2",
            letterTitle = "SURAT KETERANGAN PENGHASILAN",
            description = "Keterangan besaran penghasilan per bulan (angka dan terbilang otomatis).",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.24",
            title = "Surat Keterangan Usaha",
            shortTitle = "Keterangan Usaha (SKU)",
            category = ServiceCategory.EKONOMI,
            letterPrefix = "B/517",
            letterTitle = "SURAT KETERANGAN USAHA",
            description = "Keterangan kepemilikan/bidang usaha warga. Wajib melampirkan foto kegiatan usaha.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK, AttachmentSlot.KEGIATAN_USAHA),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.27",
            title = "Surat Keterangan Belum Memiliki Rumah",
            shortTitle = "Belum Memiliki Rumah",
            category = ServiceCategory.SOSIAL,
            letterPrefix = "B/045.2",
            letterTitle = "SURAT KETERANGAN BELUM MEMILIKI RUMAH",
            description = "Keterangan bahwa pemohon belum memiliki rumah untuk KPR subsidi atau administrasi.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
        ServiceDefinition(
            code = "F.28",
            title = "Surat Keterangan Domisili Usaha",
            shortTitle = "Domisili Usaha",
            category = ServiceCategory.EKONOMI,
            letterPrefix = "B/470",
            letterTitle = "SURAT KETERANGAN DOMISILI USAHA",
            description = "Bukti alamat/domisili usaha atau perusahaan di wilayah Kelurahan Mekarsari.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK, AttachmentSlot.KEGIATAN_USAHA),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
            supportsDomicileSwitch = true,
        ),
        ServiceDefinition(
            code = "F.38",
            title = "Surat Keterangan Belum Mempunyai Pekerjaan",
            shortTitle = "Belum Bekerja",
            category = ServiceCategory.KEPENDUDUKAN,
            letterPrefix = "B/517",
            letterTitle = "SURAT KETERANGAN BELUM BEKERJA",
            description = "Keterangan bahwa warga bersangkutan saat ini belum mempunyai pekerjaan.",
            estimatedTime = "",
            requiredAttachments = listOf(AttachmentSlot.PENGANTAR_RTRW, AttachmentSlot.KTP, AttachmentSlot.KK),
            optionalAttachments = listOf(AttachmentSlot.PENDUKUNG_1),
        ),
    )

    fun serviceByCode(code: String): ServiceDefinition =
        SERVICES.firstOrNull { it.code == code } ?: SERVICES.first()

    fun formatFullAddress(detail: String, rt: String, rw: String, lingkungan: String, short: Boolean = false): String {
        val parts = mutableListOf<String>()
        if (detail.isNotBlank()) parts.add(detail.trim())
        if (lingkungan.isNotBlank()) parts.add("Lingkungan $lingkungan")
        if (rt.isNotBlank() || rw.isNotBlank()) {
            val rtVal = rt.ifBlank { "000" }.padStart(3, '0')
            val rwVal = rw.ifBlank { "000" }.padStart(3, '0')
            parts.add("RT $rtVal / RW $rwVal")
        }
        val line1 = parts.joinToString(" ")
        val suffix = if (short) ADDRESS_SUFFIX_SHORT else ADDRESS_SUFFIX
        return if (line1.isBlank()) suffix else "$line1, $suffix"
    }

    fun formatStreetLine(detail: String, rt: String, rw: String, lingkungan: String): String {
        val parts = mutableListOf<String>()
        if (detail.isNotBlank()) parts.add(detail.trim())
        if (lingkungan.isNotBlank()) parts.add("Lingkungan $lingkungan")
        if (rt.isNotBlank() || rw.isNotBlank()) {
            val rtVal = rt.ifBlank { "000" }.padStart(3, '0')
            val rwVal = rw.ifBlank { "000" }.padStart(3, '0')
            parts.add("RT $rtVal / RW $rwVal")
        }
        return parts.joinToString(" ")
    }
}

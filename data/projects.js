/**
 * PORTFOLIO PROJECTS — single source of truth for every video on the site.
 *
 * To add a project: copy one object, give it a unique id, set the category
 * ("reels" | "motion-graphics" | "youtube" | "ads") and paste the original URL.
 *
 * Videos hosted on this site (platform: "local") — used for Promotional & Advertising:
 *   1. Export an MP4 (H.264 + AAC, under 25 MB; 720p is plenty) into assets/video/ads/
 *   2. Add a poster image (WebP/JPG) into assets/thumbs/ads/
 *   3. Copy one "ad-" line below and change id, title, video and thumbnail.
 *   Optional fields: client, description, aspect ("1:1" | "16:9" | "9:16"; default "16:9").
 *   A YouTube or Vimeo link also works in this category: use that platform and its url instead.
 * Embed URLs and thumbnails are derived automatically from the platform + URL,
 * but you can override them with `embedUrl` / `thumbnail`.
 *
 * Titles are neutral placeholders ("Reel 01"…) until real titles are supplied.
 * `title` / `description` can be a plain string or { en, fr, ar }.
 * Leave `description` empty rather than inventing one.
 */
export const projects = [
  // ── A. Reels Editing — Instagram ───────────────────────────────
  { id: "reel-01", category: "reels", title: { en: "Reel 01", fr: "Reel 01", ar: "ريل 01" }, platform: "instagram", url: "https://www.instagram.com/reel/DefG8HsNlaj/?cnvx=eHZ1enIwcWptcDl5", description: "" },
  { id: "reel-02", category: "reels", title: { en: "Reel 02", fr: "Reel 02", ar: "ريل 02" }, platform: "instagram", url: "https://www.instagram.com/reel/DffosnRo2dZ/?cnvx=MWI4eHdvNHZzeWRtdg==", description: "" },
  { id: "reel-03", category: "reels", title: { en: "Reel 03", fr: "Reel 03", ar: "ريل 03" }, platform: "instagram", url: "https://www.instagram.com/reel/DYu-DbAsvay/?knvt=MTc0Z3lxNHc3dTVmMA==", description: "" },
  { id: "reel-04", category: "reels", title: { en: "Reel 04", fr: "Reel 04", ar: "ريل 04" }, platform: "instagram", url: "https://www.instagram.com/reel/DScN3rvjFuH/?evlk=Z21laHd5ZGxubG5k", description: "" },
  { id: "reel-05", category: "reels", title: { en: "Reel 05", fr: "Reel 05", ar: "ريل 05" }, platform: "instagram", url: "https://www.instagram.com/reel/DJw43toxfN_/?knvt=MWExNHl3aHA2cG1lMw==", description: "" },
  { id: "reel-06", category: "reels", title: { en: "Reel 06", fr: "Reel 06", ar: "ريل 06" }, platform: "instagram", url: "https://www.instagram.com/reel/DLFNIIRsT-Q/?hvrq=YWFvYm5tNjU2c2g=", description: "" },
  { id: "reel-07", category: "reels", title: { en: "Reel 07", fr: "Reel 07", ar: "ريل 07" }, platform: "instagram", url: "https://www.instagram.com/reel/DEF3TPMsdVc/?hvrq=MmVhcW9tcjBiczM0", description: "" },

  // ── B. 2D Motion Graphics — Vimeo ─────────────────────────────
  { id: "mg-01", category: "motion-graphics", title: { en: "Ministry of Health — 2D Motion Graphics", fr: "Ministère de la Santé — Motion design 2D", ar: "وزارة الصحة — موشن جرافيك ثنائي الأبعاد" }, platform: "vimeo", url: "https://vimeo.com/1022218049", featured: true,
    description: {
      en: "One of 3 explanatory 2D motion graphics videos produced over two months for the Ministry of Health.",
      fr: "L’une des 3 vidéos explicatives en motion design 2D réalisées en deux mois pour le Ministère de la Santé.",
      ar: "واحد من 3 فيديوهات توضيحية بالموشن جرافيك ثنائي الأبعاد أُنتجت خلال شهرين لوزارة الصحة.",
    } },
  { id: "mg-02", category: "motion-graphics", title: { en: "Motion Graphics 02", fr: "Motion design 02", ar: "موشن جرافيك 02" }, platform: "vimeo", url: "https://vimeo.com/1014278582", description: "" },
  { id: "mg-03", category: "motion-graphics", title: { en: "Motion Graphics 03", fr: "Motion design 03", ar: "موشن جرافيك 03" }, platform: "vimeo",
    // Full URL preserved exactly as supplied; the clean URL is used for the player.
    url: "https://vimeo.com/955023360?turnstile=1.SLJw0v19OmnAJf1DYgB7gA9DO_P3EZqdhg1qEUS-47PCMk0qMSLscx7tynTeSod12GKARcoEgOhGCfPsvdX0bK90GbgvbbX4lIJ8HGb6HFNYl_1kylG4JPnG-yQKtbXJ9IYRrxBWIczvyig9d97DUVMeG7GZF2K6J1EkiYuGbBszuernKt-8kuq774SrHyYW9Nsp7CfibFIMkV0VeWZO--dNNbChohfBTGEH2im6lXGOEUXH67do4MuBYyZM3bTZqvTIZXgw3nzf7vVUzJ5LjcH-JSzhrlv9lfHsxVQ6muxn3jriQvjPMAKx0H4-zT-yQ-_Bu13_D0LIA5wPCPaK_5wzCNtLgzp4_4No0oDYDcqIKsX4HQGX9MhBgLRI79dIm7_Jj-lKddvkyQdboRW-V6tJ4OBmmIzD3j16KnfFQ3_n5DgQ198JK0_kAVaGLiLla9KJDJp3h6pWnvWrCqc6e_N0C6DOWJOpUG4omOEP3VdaIyuGGUzJlQ7Z9RSH5NCY2NYhesBLuAlphaKvHGpJZP5hUy9K2zwcnf17TvOChE2nqohWZGPLnWkxHRFAHFwOtjNEyqcwd3fVW-76N232KgyIthHdz50SMCm66HI7p5OB-EhjhraHYzl1wPyAdBPg.QjtgFh3NT9aGQBCZ7OMqZw.ee8d4379e6430d4f937a9c245fa7ca8f45935e21e5f45dc5082cda191ededeb5",
    cleanUrl: "https://vimeo.com/955023360", description: "" },
  { id: "mg-04", category: "motion-graphics", title: { en: "Motion Graphics 04", fr: "Motion design 04", ar: "موشن جرافيك 04" }, platform: "vimeo", url: "https://vimeo.com/1009488887", description: "" },
  { id: "mg-05", category: "motion-graphics", title: { en: "Motion Graphics 05", fr: "Motion design 05", ar: "موشن جرافيك 05" }, platform: "vimeo", url: "https://vimeo.com/1006964581", description: "" },
  { id: "mg-06", category: "motion-graphics", title: { en: "Motion Graphics 06", fr: "Motion design 06", ar: "موشن جرافيك 06" }, platform: "vimeo", url: "https://vimeo.com/938764922", description: "" },
  { id: "mg-07", category: "motion-graphics", title: { en: "Motion Graphics 07", fr: "Motion design 07", ar: "موشن جرافيك 07" }, platform: "vimeo", url: "https://vimeo.com/899821736", description: "" },

  // ── C. YouTube Editing ────────────────────────────────────────
  { id: "yt-01", category: "youtube", title: { en: "YouTube Edit 01", fr: "Montage YouTube 01", ar: "مونتاج يوتيوب 01" }, platform: "youtube", url: "https://youtu.be/nxrOjHLhJVA?si=NXemx9LLlC2tTezs", description: "" },
  { id: "yt-02", category: "youtube", title: { en: "YouTube Edit 02", fr: "Montage YouTube 02", ar: "مونتاج يوتيوب 02" }, platform: "youtube", url: "https://youtu.be/GmHbz82twac?si=LqBw7aAL4zpdy6H7", description: "" },
  { id: "yt-03", category: "youtube", title: { en: "YouTube Edit 03", fr: "Montage YouTube 03", ar: "مونتاج يوتيوب 03" }, platform: "youtube", url: "https://youtu.be/FIkUgovR8ug?si=yE8y8ssAON-RtmRE", description: "" },
  { id: "yt-04", category: "youtube", title: { en: "YouTube Edit 04", fr: "Montage YouTube 04", ar: "مونتاج يوتيوب 04" }, platform: "youtube", url: "https://youtu.be/ctjb6JWMz_c?si=eoncwCoaa9DtVnr-", description: "" },
  { id: "yt-05", category: "youtube", title: { en: "YouTube Edit 05", fr: "Montage YouTube 05", ar: "مونتاج يوتيوب 05" }, platform: "youtube", url: "https://youtu.be/UB1BHpJd_UQ?si=eD098aM2MR75rOif", description: "" },
  { id: "yt-06", category: "youtube", title: { en: "YouTube Edit 06", fr: "Montage YouTube 06", ar: "مونتاج يوتيوب 06" }, platform: "youtube", url: "https://youtu.be/BFCKA8Jzw9s?si=5px10QOFRMwxIm5T", description: "" },
  { id: "yt-07", category: "youtube", title: { en: "YouTube Edit 07", fr: "Montage YouTube 07", ar: "مونتاج يوتيوب 07" }, platform: "youtube", url: "https://youtu.be/ZJuqELJCjjA?si=8BRoxwpdlLd7bnNG", description: "" },
  { id: "yt-08", category: "youtube", title: { en: "YouTube Edit 08", fr: "Montage YouTube 08", ar: "مونتاج يوتيوب 08" }, platform: "youtube", url: "https://youtu.be/WPVd8qNdH2s?si=Okh1dcWKjyBxhe69", description: "" },

  // ── D. Promotional & Advertising Videos — hosted on this site ─────
  // Titles are neutral until real project names are supplied; the source file is noted on each line.
  { id: "ad-01", category: "ads", title: { en: "Ad 01", fr: "Publicité 01", ar: "إعلان 01" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-01.mp4", thumbnail: "assets/thumbs/ads/ad-01.webp", client: "", description: "" }, // source: basami 01 ad.mp4
  { id: "ad-02", category: "ads", title: { en: "Ad 02", fr: "Publicité 02", ar: "إعلان 02" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-02.mp4", thumbnail: "assets/thumbs/ads/ad-02.webp", client: "", description: "" }, // source: dimark ads fb (1).mp4
  { id: "ad-03", category: "ads", title: { en: "Ad 03", fr: "Publicité 03", ar: "إعلان 03" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-03.mp4", thumbnail: "assets/thumbs/ads/ad-03.webp", client: "", description: "" }, // source: ecole preve (1).mp4
  { id: "ad-04", category: "ads", title: { en: "Ad 04", fr: "Publicité 04", ar: "إعلان 04" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-04.mp4", thumbnail: "assets/thumbs/ads/ad-04.webp", client: "", description: "" }, // source: hila9a.mp4
  { id: "ad-05", category: "ads", title: { en: "Ad 05", fr: "Publicité 05", ar: "إعلان 05" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-05.mp4", thumbnail: "assets/thumbs/ads/ad-05.webp", client: "", description: "" }, // source: mrakech 02.mp4
  { id: "ad-06", category: "ads", title: { en: "Ad 06", fr: "Publicité 06", ar: "إعلان 06" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-06.mp4", thumbnail: "assets/thumbs/ads/ad-06.webp", client: "", description: "" }, // source: ofppt academy (1).mp4
  { id: "ad-07", category: "ads", title: { en: "Ad 07", fr: "Publicité 07", ar: "إعلان 07" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-07.mp4", thumbnail: "assets/thumbs/ads/ad-07.webp", client: "", description: "" }, // source: otat lhaj ecol (1).mp4
  { id: "ad-08", category: "ads", title: { en: "Ad 08", fr: "Publicité 08", ar: "إعلان 08" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-08.mp4", thumbnail: "assets/thumbs/ads/ad-08.webp", client: "", description: "" }, // source: re-edit sala el jadida (1).mp4
  { id: "ad-09", category: "ads", title: { en: "Ad 09", fr: "Publicité 09", ar: "إعلان 09" }, platform: "local", aspect: "1:1",
    url: "assets/video/ads/ad-09.mp4", thumbnail: "assets/thumbs/ads/ad-09.webp", client: "", description: "" }, // source: speak up ad final (1).mp4
];
